import { preview } from "vite";
import { createHandler } from "../../../api/supplier-poc.js";
import { loadArtifacts } from "./artifacts.mjs";
import { createDelivery } from "./delivery.mjs";

const artifacts = await loadArtifacts();
const revisions = new Map(artifacts.records.map(({ profile, revision }) => [profile.slug, revision]));
const handle = createHandler({
  enabled: () => true,
  load: async () => createDelivery({
    ...artifacts,
    lookup: async (slug) => ({ slug, revision: revisions.get(slug), state: "active" }),
  }),
});
const server = await preview({
  preview: { host: "127.0.0.1", port: 4173, strictPort: true },
  plugins: [{
    name: "supplier-poc-local",
    configurePreviewServer({ middlewares }) {
      middlewares.use((request, response, next) => {
        const { pathname, searchParams } = new URL(request.url, "http://localhost");
        const match = /^\/proveedores-poc\/([a-z0-9-]+)$/.exec(pathname);
        if (!match && pathname !== "/api/supplier-poc") return next();
        request.query = match ? { slug: match[1] } : Object.fromEntries(searchParams);
        void handle(request, response);
      });
    },
  }],
});
server.printUrls();
console.log(`Example: http://127.0.0.1:4173/proveedores-poc/${artifacts.records[0].profile.slug}`);
