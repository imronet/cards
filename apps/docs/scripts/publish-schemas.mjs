import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const CORE_SCHEMAS_DIR = resolve(__dirname, "../../../packages/core/schemas/v1");

export const PUBLISHED_SCHEMAS = [
  {
    name: "card.schema.json",
    publicPath: "/schemas/v1/card.schema.json",
    outputFileName: "schemas/v1/card.schema.json",
    sourcePath: resolve(CORE_SCHEMAS_DIR, "card.schema.json"),
  },
  {
    name: "deck.schema.json",
    publicPath: "/schemas/v1/deck.schema.json",
    outputFileName: "schemas/v1/deck.schema.json",
    sourcePath: resolve(CORE_SCHEMAS_DIR, "deck.schema.json"),
  },
];

export function publishCardsSchemasPlugin() {
  return {
    name: "cards-publish-schemas",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const cleanUrl = (req.url ?? "").split("?")[0];
        const match = PUBLISHED_SCHEMAS.find((entry) => entry.publicPath === cleanUrl);
        if (!match) {
          next();
          return;
        }
        const raw = readFileSync(match.sourcePath, "utf8");
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/schema+json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        res.end(raw);
      });
    },
    generateBundle() {
      for (const entry of PUBLISHED_SCHEMAS) {
        const source = readFileSync(entry.sourcePath, "utf8");
        this.emitFile({
          type: "asset",
          fileName: entry.outputFileName,
          source,
        });
      }
    },
  };
}
