import csv, hashlib, io, json, os, re, sys, tempfile, unicodedata
from collections import Counter, defaultdict
from pathlib import Path
from zipfile import ZipFile

os.umask(0o077)
candidates, sources = map(Path, sys.argv[1:3])
manifest = json.loads((sources/"sources-manifest.json").read_text())
expected = {entry["url"]: entry for entry in manifest}
for archive in ("PUB_NOMBRES_PJ", "PUB_NOM_ACTECOS", "PUB_EMPRESAS_PJ_2025"):
    filename = f"{archive}.zip"
    metadata = expected[f"https://www.sii.cl/estadisticas/nominas/{filename}"]
    with (sources/filename).open("rb") as source:
        if hashlib.file_digest(source, "sha256").hexdigest() != metadata["sha256"]:
            raise ValueError(f"Source digest changed: {filename}")
out = Path(tempfile.mkdtemp(prefix="ruka-candidates-enriched-"))
counts = Counter()
keys = set()
quarantine = []
def rut(value):
    value = re.sub(r'\s+', '', value.upper())
    if not re.fullmatch(r'(?:[0-9]{1,9}|[0-9]{1,3}(?:\.[0-9]{3}){1,2})-?[0-9K]', value):
        return None, "invalid_rut_format"
    raw = value.replace(".", "").replace("-", "")
    body = raw[:-1].lstrip("0")
    if not body:
        return None, "invalid_rut_format"
    digit = 11 - sum(int(n) * (2 + i % 6) for i, n in enumerate(reversed(body))) % 11
    dv = {11: "0", 10: "K"}.get(digit, str(digit))
    if dv != raw[-1]:
        return None, "invalid_check_digit"
    return body + dv, None

with candidates.open(encoding="utf-8-sig", newline="") as stream:
    rows = csv.reader(stream, strict=True)
    if next(rows, None) != ["rut"]:
        raise ValueError("Expected a one-column CSV headed rut")
    for row in rows:
        if len(row) != 1:
            raise ValueError("Candidate row violates the RUT-only contract")
        counts["candidate_rows"] += 1
        key, error = rut(row[0])
        if error:
            counts[error] += 1
            quarantine.append({"inputRut": row[0], "reason": error})
        elif key in keys:
            counts["duplicate_normalized_rut"] += 1
        else:
            keys.add(key)
counts["unique_valid_rut"] = len(keys)
assert counts["candidate_rows"] == len(keys) + sum(counts[k] for k in ["invalid_rut_format","invalid_check_digit","duplicate_normalized_rut"])
identities, activities, annual = defaultdict(set), defaultdict(set), defaultdict(set)
source_counts = Counter()
def read(archive, member, columns, consumer, candidate_only=True):
    with ZipFile(sources / f"{archive}.zip") as z, z.open(member) as raw, io.TextIOWrapper(raw, encoding="utf-8-sig", newline="") as stream:
        rows = csv.reader(stream, delimiter="\t", quoting=csv.QUOTE_NONE)
        header = [part.strip() for part in next(rows)]
        if len(set(header)) != len(header) or not set(columns) <= set(header):
            raise ValueError(f"Unexpected schema: {member}")
        indices = [header.index(c) for c in columns]
        for row in rows:
            if not row:
                continue
            if len(row) != len(header):
                raise ValueError(f"Unexpected width: {member}:{rows.line_num}")
            if candidate_only:
                body, dv = (row[i].strip() for i in indices[:2])
                key = body.lstrip("0") + dv.upper()
                if key not in keys:
                    continue
                if rut(body + "-" + dv)[0] != key:
                    raise ValueError(f"Invalid candidate key in {member}:{rows.line_num}")
                source_counts[member] += 1
                consumer(key, *(row[i].strip() for i in indices[2:]))
            else:
                consumer(*(row[i].strip() for i in indices))
classification = {}
def add_class(code, subtype, kind):
    if code in classification and classification[code] != (subtype, kind):
        raise ValueError("Conflicting SII subtype dictionary")
    classification[code] = (subtype, kind)
read("PUB_NOMBRES_PJ", "CODIGO_TIPO_SUBTIPO_.txt", ["COD_SUBTIPO", "SUBTIPO", "TIPO"], add_class, False)
read("PUB_NOMBRES_PJ", "PUB_NOMBRES_PJ.txt", ["RUT","DV","RAZON_SOCIAL","COD_SUBTIPO","FECHA_TG_VIG"], lambda key,*data: identities[key].add(tuple(data)))
read("PUB_NOM_ACTECOS", "PUB_NOM_ACTECOS.txt", ["RUT","DV","CODIGO ACTIVIDAD","DESC. ACTIVIDAD ECONOMICA"], lambda key,*data: activities[key].add(tuple(data)))
read("PUB_EMPRESAS_PJ_2025", "PUB_EMPRESAS_PJ_2025.txt", ["RUT","DV","Año comercial","Razón social","Región","Comuna","Provincia","Rubro económico","Subrubro económico","Actividad económica"], lambda key,*data: annual[key].add(tuple(data)))

def name_key(value):
    return " ".join(unicodedata.normalize("NFC", value).casefold().split())
def write(stream, obj):
    stream.write(json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n")
with (out/"candidates.jsonl").open("w") as candidates_out, (out/"enriched.jsonl").open("w") as enriched, (out/"quarantine.jsonl").open("w") as rejected:
    for invalid in quarantine:
        write(rejected, invalid)
    for key in sorted(keys):
        write(candidates_out, {"rut": key[:-1]+"-"+key[-1]})
        identity = identities[key]
        acts = activities[key]
        records = annual[key]
        reason = None
        if not identity:
            reason = "missing_sii_identity"
        elif len(identity) != 1:
            reason = "conflicting_sii_identity"
        else:
            name, code, ended = next(iter(identity))
            subtype, kind = classification.get(code, ("", ""))
            if ended:
                reason = "tax_activity_ended_or_ambiguous"
            elif not name or (kind != "PERSONA JURIDICA COMERCIAL" and not (kind == "ORG. SIN FINES DE LUCRO" and subtype.casefold() == "cooperativa")):
                reason = "unsupported_or_unknown_legal_class"
            else:
                counts["resolved_supported_identity"] += 1
        if not reason:
            if not acts or any(not re.fullmatch(r"\d{6}", code) or not desc for code, desc in acts):
                reason = "missing_or_invalid_activity"
            elif len({code for code, _ in acts}) != len(acts):
                reason = "conflicting_activity"
            elif not records:
                reason = "missing_annual_2025"
            elif len(records) != 1:
                reason = "conflicting_annual_2025"
            else:
                year, annual_name, region, commune, province, sector, subsector, main_activity = next(iter(records))
                if year != "2025" or not all((region, commune, province, sector, subsector, main_activity)) or region in {"0","-"} or commune in {"0","-"}:
                    reason = "incomplete_annual_2025"
                elif name_key(name) != name_key(annual_name):
                    reason = "annual_name_mismatch"
        base = {"rut": key[:-1]+"-"+key[-1]}
        if reason:
            counts[reason] += 1
            write(rejected, {**base, "reason": reason})
            continue
        counts["eligible_for_editorial_review"] += 1
        write(enriched, {**base,"legalName":name,"legalType":kind,"legalSubtype":subtype,
                         "activities":[{"code":code,"description":desc} for code,desc in sorted(acts)],
                         "region":region,"commune":commune,"annualYear":2025,"sourceCut":"2026-11",
                         "province":province,"sector":sector,"subsector":subsector,"mainActivity":main_activity})
(out/"sources-manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
report = {"inputSha256":hashlib.sha256(candidates.read_bytes()).hexdigest(),"counts":dict(counts),"matchedSourceRows":dict(source_counts)}
(out/"candidate-quality.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n")
print(out)
print(json.dumps(report,ensure_ascii=False))
