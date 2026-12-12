import type { CardSpec, DeckSpec } from "@cards/core";
import type { PlaygroundSchemaKind } from "./validator-bridge.js";

export interface SnippetOptions {
  locale?: string;
}

function escapeScriptClose(json: string): string {
  return json.replace(/<\/script/gi, "<\\/script");
}

function indentBlock(text: string, spaces: number): string {
  const pad = " ".repeat(spaces);
  return text
    .split("\n")
    .map((line) => `${pad}${line}`)
    .join("\n");
}

export function generateVanillaSnippet(
  parsedSpec: CardSpec | DeckSpec,
  kind: PlaygroundSchemaKind,
  options?: SnippetOptions,
): string {
  const locale = options?.locale ?? "en";
  const deck = kind === "deck" ? parsedSpec as DeckSpec : null;
  const cards = deck?.layout === "workspace-65-35"
    ? [...deck.zones.primary, ...deck.zones.secondary]
    : deck?.cards ?? [parsedSpec as CardSpec];
  const extended = cards.some(({ type }) => type === "table" || type === "media" || type === "stream");
  const mountFn = kind === "deck" ? "mountDeck" : extended ? "mountExtendedCard" : "mountCard";
  const coreImports = mountFn === "mountExtendedCard" ? "createOverlayController" : `createOverlayController, ${mountFn}`;
  const specVar = kind === "deck" ? "deckSpec" : "cardSpec";
  const formattedJson = escapeScriptClose(JSON.stringify(parsedSpec, null, 2));
  const theme =
    kind === "deck" && "theme" in parsedSpec && parsedSpec.theme
      ? parsedSpec.theme
      : "dark";
  const accent =
    kind === "deck" && "accent" in parsedSpec && parsedSpec.accent
      ? parsedSpec.accent
      : "signal";
  const canvas =
    kind === "deck" && "canvas" in parsedSpec && parsedSpec.canvas
      ? parsedSpec.canvas
      : "fluid";

  return [
    "<!doctype html>",
    `<html lang="${locale}" data-cards-theme="${theme}" data-cards-accent="${accent}" data-cards-canvas="${canvas}">`,
    "  <head>",
    '    <meta charset="UTF-8" />',
    '    <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    `    <title>C.A.R.D.S. — ${parsedSpec.id}</title>`,
    "  </head>",
    "  <body>",
    '    <div id="cards-root" class="cards-canvas"></div>',
    '    <script type="module">',
    '      import "@cards/css";',
    `      import { ${coreImports} } from "@cards/vanilla";`,
    ...(extended ? ['      import { mountExtendedCard } from "@cards/vanilla/extended";'] : []),
    "",
    `      const ${specVar} = ${indentBlock(formattedJson, 6).trimStart()};`,
    "",
    '      const root = document.getElementById("cards-root");',
    "      const overlay = createOverlayController({ backgroundRoot: root });",
    "",
    `      const handle = ${mountFn}(root, ${specVar}, {`,
    `        locale: "${locale}",`,
    '        fallbackLocale: "en",',
    ...(extended && kind === "deck" ? ["        mountCard: mountExtendedCard,"] : []),
    "        onAction(event) {",
    "          overlay.handleAction(event, handle.element);",
    "        },",
    "      });",
    "    </script>",
    "  </body>",
    "</html>",
    "",
  ].join("\n");
}
