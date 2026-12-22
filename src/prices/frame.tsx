import figtreeLatin from "@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2?url";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { V3PageShell } from "@/components/v3/marketing/V3PageShell";
import { createOrganizationSchema, createWebsiteSchema } from "@/utils/structuredData";

/**
 * The frame of /precios-mayoristas: the same header, footer and fixed bar of the site, rendered once by the build.
 * scripts/prices/template.mjs turns it into the template that the daily update fills on the server.
 */
export const PRICES_BODY = "[[precios-cuerpo]]";

export function renderPricesFrame() {
  return {
    html: renderToString(
      <StaticRouter location="/precios-mayoristas">
        <V3PageShell seo={null} objective="prices">
          {PRICES_BODY}
        </V3PageShell>
      </StaticRouter>,
    ),
    font: figtreeLatin,
    site: [createOrganizationSchema(), createWebsiteSchema()],
  };
}
