import { inflateRawSync } from "node:zlib";

/**
 * The little of .xlsx the ODEPA bulletin needs: sheet names and cell values. No dependency, so the daily job on the
 * server runs with Node alone. A file that is not what we expect throws; the caller keeps the last good data.
 */
const MAX_FILE = 5 * 1024 * 1024;
const MAX_ENTRY = 16 * 1024 * 1024;

function entries(buffer) {
  if (buffer.length > MAX_FILE) throw new Error(`xlsx: file of ${buffer.length} bytes is over the limit`);
  let end = buffer.length - 22;
  const floor = Math.max(0, buffer.length - 22 - 65_535);
  while (end >= floor && buffer.readUInt32LE(end) !== 0x06054b50) end -= 1;
  if (end < floor || end < 0) throw new Error("xlsx: not a zip file");
  const files = new Map();
  let offset = buffer.readUInt32LE(end + 16);
  for (let left = buffer.readUInt16LE(end + 10); left > 0; left -= 1) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) throw new Error("xlsx: broken directory");
    const nameLength = buffer.readUInt16LE(offset + 28);
    files.set(buffer.toString("utf8", offset + 46, offset + 46 + nameLength), {
      method: buffer.readUInt16LE(offset + 10),
      size: buffer.readUInt32LE(offset + 20),
      header: buffer.readUInt32LE(offset + 42),
    });
    offset += 46 + nameLength + buffer.readUInt16LE(offset + 30) + buffer.readUInt16LE(offset + 32);
  }
  return (name) => {
    const file = files.get(name);
    if (!file) return null;
    const start = file.header + 30 + buffer.readUInt16LE(file.header + 26) + buffer.readUInt16LE(file.header + 28);
    const data = buffer.subarray(start, start + file.size);
    if (file.method === 0) return data.toString("utf8");
    if (file.method !== 8) throw new Error(`xlsx: unsupported compression in ${name}`);
    return inflateRawSync(data, { maxOutputLength: MAX_ENTRY }).toString("utf8");
  };
}

const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
const decode = (text) =>
  text.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (whole, hex, dec, name) =>
    hex ? String.fromCodePoint(Number.parseInt(hex, 16)) : dec ? String.fromCodePoint(Number(dec)) : (NAMED[name] ?? whole));
const texts = (xml) => decode([...xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((match) => match[1]).join(""));
const attribute = (tag, name) => tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1];

/** @returns {{ name: string, rows: () => Generator<{ row: number, cells: Record<string, string | number> }> }[]} */
export function readWorkbook(buffer) {
  const read = entries(buffer);
  const workbook = read("xl/workbook.xml");
  const relations = read("xl/_rels/workbook.xml.rels");
  if (!workbook || !relations) throw new Error("xlsx: workbook missing");
  const shared = [...(read("xl/sharedStrings.xml") ?? "").matchAll(/<si>([\s\S]*?)<\/si>/g)].map((match) => texts(match[1]));
  const targets = new Map([...relations.matchAll(/<Relationship\s([^>]*)>/g)].map(([, tag]) => [attribute(tag, "Id"), attribute(tag, "Target")]));
  return [...workbook.matchAll(/<sheet\s([^>]*)>/g)].map(([, tag]) => ({
    name: decode(attribute(tag, "name") ?? ""),
    *rows() {
      const target = targets.get(attribute(tag, "r:id"));
      const xml = target && read(`xl/${target.replace(/^\/?(?:xl\/)?/, "")}`);
      if (!xml) throw new Error(`xlsx: sheet missing: ${attribute(tag, "name")}`);
      for (const [, rowTag, body] of xml.matchAll(/<row\s([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
        const cells = {};
        for (const [, cellTag, inner] of (body ?? "").matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
          if (!inner) continue;
          const type = attribute(cellTag, "t");
          const raw = inner.match(/<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/)?.[1];
          const value = type === "inlineStr" ? texts(inner) : type === "s" ? shared[Number(raw)] : type === "str" ? decode(raw ?? "") : type === "e" ? undefined : raw && Number(raw);
          if (value === undefined || value === "" || Number.isNaN(value)) continue;
          cells[attribute(cellTag, "r").replace(/\d+/g, "")] = value;
        }
        yield { row: Number(attribute(rowTag, "r")), cells };
      }
    },
  }));
}

/** Excel serial day → ISO date. */
export const serialDate = (serial) => new Date(Math.round((serial - 25_569) * 86_400_000)).toISOString().slice(0, 10);
