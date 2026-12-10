import React from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { Helmet } from "react-helmet";
import { SupplierProfileView } from "../../../src/components/suppliers/SupplierProfileView";
import type { SupplierProfile } from "../../../src/types/supplier";

export function renderProfile(profile: SupplierProfile, template: string) {
  const html = renderToString(
    <StaticRouter location={`/proveedores-poc/${profile.slug}`}>
      <SupplierProfileView profile={profile} />
    </StaticRouter>,
  );
  const helmet = Helmet.renderStatic();
  const head = [
    helmet.title, helmet.meta, helmet.link, helmet.script, helmet.style, helmet.noscript,
  ].map((element) => element.toString()).join("\n");
  return template
    .replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, () => head)
    .replace(/<!-- APP:START -->[\s\S]*?<!-- APP:END -->/, () => `<div id="root">${html}</div>`);
}
