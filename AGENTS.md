# AGENTS.md

Engineering contract for AI and human contributors working in `imronet/cards`.

## Core Principles

1. **Delete-on-Replace Discipline**: When replacing an implementation, token, or file, delete the obsolete code immediately. Do not leave dead fallbacks, commented-out blocks, or unused shims behind.
2. **Zero Runtime Bloat**: `@cards/core` must maintain zero runtime dependencies. `@cards/vanilla` must maintain zero runtime dependencies outside `workspace:*` (`@cards/core`, `@cards/css`).
3. **Container Queries First**: Design responsive card layouts around CSS Container Queries (`cqi`) rather than viewport media queries wherever possible.
4. **Explicit CSS Layer Order**: All library styles must live inside the declared cascade order: `cards.tokens`, `cards.base`, `cards.layout`, `cards.components`, `cards.utilities`.
5. **Safe DOM Construction**: Never pass untrusted or JSON-derived strings to `innerHTML`, `outerHTML`, or `insertAdjacentHTML`. Build DOM nodes explicitly with `createElement`, `textContent`, `setAttribute`, and `replaceChildren`.
6. **Accessibility and Motion**: Enforce WCAG AA contrast ratios across all surfaces and respect `prefers-reduced-motion` for transitions and animations.
7. **UTF-8 and No-Emoji Hygiene**: All tracked text files must be valid UTF-8 and strictly free of emoji characters (`Extended_Pictographic`) and replacement characters (`U+FFFD`).
8. **Mandatory Verification**: Always run `pnpm check` and confirm zero errors before committing or opening a Pull Request.
