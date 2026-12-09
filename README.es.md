# C.A.R.D.S.

**Context-Aware Responsive Design System**

Version: `0.2.1-alpha.1` | Idioma: Espanol | [English (README.md)](./README.md)

C.A.R.D.S. es un sistema de diseno CSS-first, guiado por JSON Schema y Vanilla-first, construido para interfaces de tarjetas adaptativas que responden al contexto del contenedor en lugar de depender solo de breakpoints de viewport.

## Resumen de Arquitectura

- **CSS-First**: Cascada explicita con `@layer` (`cards.tokens`, `cards.base`, `cards.layout`, `cards.components`, `cards.utilities`), tokens `--cards-*` de Mythic Signal 02 con temas Dark/Light (`data-cards-theme`) y paquetes de acento WCAG AA (`data-cards-accent="signal|transit|monochrome"`), y Container Queries (`cqi`) como mecanismo principal de layout.
- **Contratos JSON Schema**: Contratos estrictos y tipados para datos y disposicion de tarjetas, disenados para validacion determinista y portabilidad entre entornos.
- **Vanilla-First**: Nucleo y primitivas DOM sin dependencias de frameworks ni sobrecarga de runtime.

## Estructura del Monorepo

| Workspace | Paquete | Proposito |
| --- | --- | --- |
| `packages/css` | `@cards/css` | Tokens de diseno, capas de cascada y primitivas CSS responsivas |
| `packages/core` | `@cards/core` | Contratos TypeScript, metadatos y validacion sin dependencias |
| `packages/vanilla` | `@cards/vanilla` | Adaptador DOM Vanilla ligero sobre `@cards/core` y `@cards/css` |
| `apps/docs` | `@cards/docs` | Aplicacion estatica de documentacion y playground en `cards.ronet.site` |

## Inicio Rapido Local

Requisitos: Node.js 22+ y pnpm 10+.

```bash
pnpm install
pnpm check
```

Ejecutar el servidor local de documentacion:

```bash
pnpm --filter @cards/docs dev
```

## Hoja de Ruta

- **M0 — Fundacion**: Monorepo, pipeline de CI, sincronizacion SemVer, despliegue en Pages y documentacion OSS.
- **M1 — Tokens y Capas**: Arquitectura de tokens Mythic Signal 02, escalas de superficie y primitivas tipograficas.
- **M2 — Core Schema**: Especificacion JSON Schema de tarjetas, validadores de runtime y tipos TypeScript estrictos.
- **M3 — Layouts por Contenedor**: Layouts con Container Queries (`cqi`), modos de densidad y slots responsivos.
- **M4 — Runtime Vanilla**: Primitivas seguras de renderizado DOM, contratos de accesibilidad y soporte `prefers-reduced-motion`.
- **M5 — Documentacion y Playground**: Documentacion interactiva, inspector de esquemas en vivo y lanzamiento publico.

## Licencia

MIT. Ver [LICENSE](./LICENSE).
