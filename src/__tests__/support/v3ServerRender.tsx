import { renderToString } from "react-dom/server";
import { Helmet } from "react-helmet";
import { StaticRouter } from "react-router-dom/server";
import V3 from "@/pages/V3";
import contract from "@/content/v3/seoContract.json";

/** The landing as the prerender produces it: server markup plus the head Helmet collected. */
export function renderV3OnServer() {
  const body = renderToString(
    <StaticRouter location={contract.path}>
      <V3 />
    </StaticRouter>,
  );
  const helmet = Helmet.renderStatic();
  const head = [helmet.title, helmet.meta, helmet.link, helmet.script].map((part) => part.toString()).join("");
  return { body, head, document: `<!doctype html><html lang="es-CL"><head>${head}</head><body><div id="root">${body}</div></body></html>` };
}
