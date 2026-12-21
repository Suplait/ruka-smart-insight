import { execFileSync } from "node:child_process";

const base = process.env.ORGANIC_GROWTH_BASE_REF || "origin/main";
const commands = [
  ["diff", "--name-only", `${base}...HEAD`],
  ["diff", "--name-only"],
  ["diff", "--cached", "--name-only"],
];
const untracked = execFileSync("git", ["ls-files", "--others", "--exclude-standard"], { encoding: "utf8" })
  .split("\n").map((item) => item.trim()).filter(Boolean);
const files = [...new Set([...commands.flatMap((args) =>
  execFileSync("git", args, { encoding: "utf8" }).split("\n").map((item) => item.trim()).filter(Boolean),
), ...untracked])];

const allowed = [
  /^src\/organic-growth\//,
  /^src\/pages\/(AboutUs|Integraciones|PanelControl|CuentasPorPagar|RegistroDeCompras|ConciliacionAutomatica|Stock)\.tsx$/,
  /^src\/components\/seo\/(AboutSeo|PurchaseRegistrationTour|ProductGuidedTour)\.tsx$/,
  /^src\/content\/(productPages|productResources)\.ts$/,
  /^src\/content\/blog\/posts\/[a-z0-9]+(?:-[a-z0-9]+)*\.json$/,
  /^public\/(sitemap\.xml|robots\.txt|llms\.txt)$/,
  /^public\/organic-growth\//,
  /^public\/blog\/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:png|jpe?g|webp)$/,
];

if (process.env.ORGANIC_GROWTH_BOOTSTRAP === "true") {
  allowed.push(
    /^\.github\/workflows\/organic-growth-(execution|reporting)\.yml$/,
    /^\.gitignore$/,
    /^docs\/organic-growth\//,
    /^package(-lock)?\.json$/,
    /^scripts\/organic-growth\//,
    /^supabase\/config\.toml$/,
    /^supabase\/functions\/organic-growth-api\/index\.ts$/,
    /^supabase\/migrations\/\d+_(create_organic_growth_engine|separate_organic_growth_leases|recover_expired_organic_growth_leases)\.sql$/,
  );
}

const forbidden = [
  /^src\/pages\/(V3|Register|OnboardingSuccess|OneContact)\.tsx$/,
  /^src\/content\/v3\//,
  /^src\/content\/siteNavigation\.ts$/,
  /^src\/components\/v3\//,
  /^src\/components\/seo\/V3Seo\.tsx$/,
  /^src\/components\/(Navbar|Footer|Pricing)\.tsx$/,
  /^src\/components\/(onboarding|onboarding-v2|restaurant|calendly)\//,
  /^src\/components\/product\/ProductRegistrationForm\.tsx$/,
  /^src\/services\//,
  /^src\/utils\/(dataLayer|utmTracker)\.ts$/,
  /^supabase\/functions\/(notify-slack|notify-one-slack|update-lead)\//,
];

const violations = files.filter((file) => forbidden.some((pattern) => pattern.test(file)) || !allowed.some((pattern) => pattern.test(file)));
if (violations.length) {
  console.error("Organic Growth safety guard blocked protected or out-of-scope files:");
  violations.forEach((file) => console.error(`- ${file}`));
  process.exit(1);
}

console.log(`Organic Growth safety guard passed for ${files.length} changed file(s).`);
