export function formatRut(value) {
  const compact = value.toUpperCase().replace(/[.\s-]/g, "");
  if (!/^\d{1,8}[\dK]?$/.test(compact)) return "";
  if (compact.length === 1) return compact;
  const body = compact.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${body}-${compact.at(-1)}`;
}

export function validRut(value) {
  if (typeof value !== "string" || value.length > 64) return null;
  const formatted = formatRut(value);
  const [body, digit] = formatted.replaceAll(".", "").split("-");
  if (!digit || !/^[1-9]\d{0,7}$/.test(body)) return null;
  const sum = [...body].reverse().reduce((total, n, i) => total + Number(n) * (2 + i % 6), 0);
  return "0123456789K"[(11 - sum % 11) % 11] === digit ? formatted : null;
}
