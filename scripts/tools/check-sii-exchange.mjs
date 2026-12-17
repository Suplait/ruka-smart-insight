import { createLookup } from "../../services/sii-exchange/lookup.mjs";
import { lookupInstitutional } from "../../services/sii-exchange/sii.mjs";
import { validRut } from "../../services/sii-exchange/rut.mjs";

const rut = validRut(process.env.SII_DIRECTORY_PROBE_RUT);
if (!rut) {
  console.error("Indica un RUT autorizado y con casilla conocida en SII_DIRECTORY_PROBE_RUT.");
  process.exitCode = 1;
} else {
  let calls = 0;
  const lookup = createLookup({
    upstream: (value) => {
      calls++;
      return lookupInstitutional(value);
    },
  });

  const first = await lookup("preflight", rut);
  if (first.status !== 200 || !first.body.email || !first.body.dteActive) {
    console.error("El SII no devolvió una casilla DTE habilitada y válida. Revisa el certificado, la reserva de sesión y el RUT de prueba.");
    process.exitCode = 1;
  } else {
    const beforeCache = calls;
    const start = performance.now();
    const repeat = await lookup("preflight-repeat", rut);
    const elapsed = performance.now() - start;
    if (repeat.status !== 200 || repeat.body.checkedAt !== first.body.checkedAt || calls !== beforeCache || elapsed >= 50) {
      console.error("La segunda consulta no cumplió el contrato de caché.");
      process.exitCode = 1;
    } else {
      console.log(`Sesión del SII y casilla DTE validadas. Caché local: ${elapsed.toFixed(2)} ms, sin llamada adicional.`);
    }
  }
}
