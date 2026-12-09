import type { CatalogLocale } from "./catalog-copy.js";

export interface PlaygroundCopy {
  kicker: string;
  title: string;
  subtitle: string;
  presetsLabel: string;
  presetsAria: string;
  applyPresetTheme: string;
  applyPresetThemeApplied: string;
  editorPaneTitle: string;
  editorAria: string;
  schemaDeckBadge: string;
  schemaCardBadge: string;
  schemaUnknownBadge: string;
  schemaLinkLabel: string;
  btnFormat: string;
  btnReset: string;
  btnCopyJson: string;
  btnCopySnippet: string;
  feedbackFormatted: string;
  feedbackFormatInvalid: string;
  feedbackReset: string;
  feedbackCopiedJson: string;
  feedbackCopiedSnippet: string;
  feedbackCopyFailed: string;
  consoleHeading: string;
  statusValidDeck: string;
  statusValidCard: string;
  statusInvalidSyntax: string;
  statusInvalidSchema: string;
  consoleNominalDetail: string;
  errorCountOne: string;
  errorCountMany: string;
  previewPaneKicker: string;
  previewPaneTitle: string;
  previewLiveBadge: string;
  previewPreservedBanner: string;
  previewEmptyState: string;
  previewActionStatus: string;
  footerLiveReady: string;
  footerLiveInvalid: string;
}

export const PLAYGROUND_COPY: Record<CatalogLocale, PlaygroundCopy> = {
  en: {
    kicker: "LIVE JSON PLAYGROUND // REAL-TIME @CARDS/CORE VALIDATION",
    title: "Split-Screen Schema Playground",
    subtitle:
      "Edit DeckSpec or standalone CardSpec JSON on the left, inspect exact validation paths in real time, and preview live @cards/vanilla output on the right.",
    presetsLabel: "Presets",
    presetsAria: "Select a curated JSON preset",
    applyPresetTheme: "Apply preset style ({theme} / {accent})",
    applyPresetThemeApplied: "Preset style applied",
    editorPaneTitle: "JSON Specification Editor",
    editorAria: "JSON specification editor for C.A.R.D.S. CardSpec or DeckSpec",
    schemaDeckBadge: "DECK SPEC // v1",
    schemaCardBadge: "CARD SPEC // v1",
    schemaUnknownBadge: "SPEC // PARSE ERROR",
    schemaLinkLabel: "Schema",
    btnFormat: "Format",
    btnReset: "Reset",
    btnCopyJson: "Copy JSON",
    btnCopySnippet: "Copy Snippet",
    feedbackFormatted: "Formatted",
    feedbackFormatInvalid: "Fix JSON syntax first",
    feedbackReset: "Preset restored",
    feedbackCopiedJson: "JSON copied",
    feedbackCopiedSnippet: "Snippet copied",
    feedbackCopyFailed: "Clipboard unavailable",
    consoleHeading: "VALIDATION CONSOLE",
    statusValidDeck: "VALID DECK SPEC · 0 ERRORS · {cards} CARDS · {zones} ZONES",
    statusValidCard: "VALID CARD SPEC · 0 ERRORS · 1 CARD",
    statusInvalidSyntax: "SYNTAX ERROR · {count}",
    statusInvalidSchema: "SCHEMA INVALID ({kind}) · {count}",
    consoleNominalDetail:
      "Schema contract verified by @cards/core. Live @cards/vanilla preview synchronized.",
    errorCountOne: "1 ERROR",
    errorCountMany: "{count} ERRORS",
    previewPaneKicker: "LIVE RENDERER // @CARDS/VANILLA",
    previewPaneTitle: "Live Preview",
    previewLiveBadge: "LIVE SYNC",
    previewPreservedBanner: "Last valid preview preserved while editing invalid JSON",
    previewEmptyState: "Enter a valid CardSpec or DeckSpec JSON object to render a live preview.",
    previewActionStatus: "PREVIEW EVENT // {type} ({detail})",
    footerLiveReady: "PLAYGROUND // VALID {kind} SPEC ({id})",
    footerLiveInvalid: "PLAYGROUND // {count} VALIDATION ISSUE(S)",
  },
  es: {
    kicker: "PLAYGROUND JSON EN VIVO // VALIDACIÓN @CARDS/CORE EN TIEMPO REAL",
    title: "Playground de Esquema en Pantalla Dividida",
    subtitle:
      "Edita JSON de DeckSpec o CardSpec individual a la izquierda, inspecciona rutas exactas de error en tiempo real y visualiza la salida viva de @cards/vanilla a la derecha.",
    presetsLabel: "Plantillas",
    presetsAria: "Seleccionar una plantilla JSON curada",
    applyPresetTheme: "Aplicar estilo ({theme} / {accent})",
    applyPresetThemeApplied: "Estilo de plantilla aplicado",
    editorPaneTitle: "Editor de Especificación JSON",
    editorAria: "Editor JSON de especificaciones CardSpec o DeckSpec de C.A.R.D.S.",
    schemaDeckBadge: "DECK SPEC // v1",
    schemaCardBadge: "CARD SPEC // v1",
    schemaUnknownBadge: "ESPEC // ERROR DE SINTAXIS",
    schemaLinkLabel: "Esquema",
    btnFormat: "Formatear",
    btnReset: "Restablecer",
    btnCopyJson: "Copiar JSON",
    btnCopySnippet: "Copiar Snippet",
    feedbackFormatted: "Formateado",
    feedbackFormatInvalid: "Corrige la sintaxis JSON primero",
    feedbackReset: "Plantilla restaurada",
    feedbackCopiedJson: "JSON copiado",
    feedbackCopiedSnippet: "Snippet copiado",
    feedbackCopyFailed: "Portapapeles no disponible",
    consoleHeading: "CONSOLA DE VALIDACIÓN",
    statusValidDeck: "DECK SPEC VÁLIDO · 0 ERRORES · {cards} TARJETAS · {zones} ZONAS",
    statusValidCard: "CARD SPEC VÁLIDO · 0 ERRORES · 1 TARJETA",
    statusInvalidSyntax: "ERROR DE SINTAXIS · {count}",
    statusInvalidSchema: "ESQUEMA INVÁLIDO ({kind}) · {count}",
    consoleNominalDetail:
      "Contrato de esquema verificado por @cards/core. Vista previa de @cards/vanilla sincronizada.",
    errorCountOne: "1 ERROR",
    errorCountMany: "{count} ERRORES",
    previewPaneKicker: "RENDERIZADOR EN VIVO // @CARDS/VANILLA",
    previewPaneTitle: "Vista Previa en Vivo",
    previewLiveBadge: "SINCRONIZADO",
    previewPreservedBanner: "Se conserva la última vista válida mientras editas JSON inválido",
    previewEmptyState: "Ingresa un objeto JSON CardSpec o DeckSpec válido para ver la vista previa.",
    previewActionStatus: "EVENTO PREVIEW // {type} ({detail})",
    footerLiveReady: "PLAYGROUND // {kind} SPEC VÁLIDO ({id})",
    footerLiveInvalid: "PLAYGROUND // {count} ERROR(ES) DE VALIDACIÓN",
  },
};

export function getPlaygroundCopy(locale: CatalogLocale): PlaygroundCopy {
  return PLAYGROUND_COPY[locale];
}
