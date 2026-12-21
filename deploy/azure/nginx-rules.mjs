import { readFileSync } from "node:fs";

const config = JSON.parse(readFileSync(new URL("../../vercel.json", import.meta.url)));
const quote = JSON.stringify;
const pattern = (source) => "^" + source.split("/").slice(1).map((segment) => {
  if (/^:\w+\*$/.test(segment)) return "(?:/(.*))?";
  if (/^:\w+\*?\.md$/.test(segment)) return "/(.+)\\.md";
  if (/^:\w+$/.test(segment)) return "/([^/]+)";
  if (segment === "(.*)") return "/(.*)";
  return "/" + segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}).join("") + "$";

const headers = Map.groupBy(
  config.headers.flatMap(({ source, headers }) => headers.map((header) => ({ source, ...header }))),
  ({ key }) => key,
);
for (const [key, rules] of headers) {
  // API handlers own their response headers, including the webinar alias.
  const entries = rules.map(({ source, value }) => `    ~${pattern(source).replace(/\$$/, source.includes(":") || source.includes(".") ? "$" : "/?$")} ${quote(value)};`);
  if (key === "Content-Type") continue;
  if (key === "X-Robots-Tag") {
    entries.unshift('    ~^/(?:webinar/?$|api/|proveedores-poc/) "";');
  }
  console.log(`map $original_path $ruka_${key.toLowerCase().replaceAll("-", "_")} {
    default "";
${entries.join("\n")}
}`);
}

if (config.redirects.some(({ permanent, statusCode }) => !permanent && statusCode !== 301)) throw new Error("Update redirect status mapping");
const redirects = config.redirects.map(({ source, destination }) => {
  const regex = pattern(source);
  const target = destination.replace(/\/:\w+\*$/, "$1");
  const [path, fragment] = target.split("#");
  return `    ~${target === destination ? regex : regex.replace("(?:/(.*))?", "(/.*)?")} ${quote(`${path}$is_args$args${fragment ? `#${fragment}` : ""}`)};`;
});
console.log(`map $original_path $ruka_redirect {
    default "";
${redirects.join("\n")}
}`);

const staticRules = config.rewrites.filter(({ destination }) => !destination.startsWith("/api/"));
console.log(`map $original_path $ruka_static {
    default $original_path;
    ~^/readable/ $original_path;
${staticRules.map(({ source, destination }) => {
  const target = destination.replace(/:\w+\*?/g, "$1");
  return `    ~${pattern(source)} ${quote(target)};`;
}).join("\n")}
}`);
