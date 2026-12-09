import { attachListFilter, attachScrollSpy } from "@cards/vanilla";
import type {
  CardsPreferences,
  ListFilterHandle,
  ScrollSpyHandle,
} from "@cards/vanilla";
import { formatTemplate, type CatalogLocale } from "../i18n/catalog-copy.js";
import {
  getManualUiCopy,
  MANUAL_CHAPTERS,
  type ManualBlock,
  type ManualChapter,
} from "./manual-content.js";

const FEEDBACK_RESET_MS = 1800;

export interface ManualViewOptions {
  locale: CatalogLocale;
  onOpenInPlayground?: (json: string) => void;
  onStatusMessage?: (message: string) => void;
}

export interface ManualViewHandle {
  readonly element: HTMLElement;
  setLocale(nextLocale: CatalogLocale): void;
  syncPrefs(nextPrefs: CardsPreferences): void;
  destroy(): void;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  try {
    const temp = document.createElement("textarea");
    temp.value = text;
    temp.setAttribute("readonly", "");
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    temp.style.pointerEvents = "none";
    document.body.appendChild(temp);
    temp.select();
    const copied = document.execCommand("copy");
    temp.remove();
    return copied;
  } catch {
    return false;
  }
}

export function mountManualView(
  target: HTMLElement,
  options: ManualViewOptions,
): ManualViewHandle {
  let locale: CatalogLocale = options.locale;
  let destroyed = false;
  let scrollSpyHandle: ScrollSpyHandle | null = null;
  let listFilterHandle: ListFilterHandle | null = null;
  const cleanups: Array<() => void> = [];
  const timers = new Set<number>();

  const root = document.createElement("section");
  root.className = "docs-manual";

  const workspace = document.createElement("div");
  workspace.className = "cards-workspace docs-manual__workspace";

  const primaryZone = document.createElement("div");
  primaryZone.className = "cards-workspace__primary cards-stack docs-manual__primary";

  const secondaryZone = document.createElement("aside");
  secondaryZone.className = "cards-workspace__secondary cards-stack docs-manual__rail";

  workspace.appendChild(primaryZone);
  workspace.appendChild(secondaryZone);
  root.appendChild(workspace);

  const clearDynamicState = (): void => {
    scrollSpyHandle?.destroy();
    scrollSpyHandle = null;
    listFilterHandle?.destroy();
    listFilterHandle = null;
    for (const cleanup of cleanups) {
      cleanup();
    }
    cleanups.length = 0;
    for (const timer of timers) {
      window.clearTimeout(timer);
    }
    timers.clear();
  };

  const renderBlock = (block: ManualBlock): HTMLElement => {
    const copy = getManualUiCopy(locale);

    switch (block.type) {
      case "paragraph": {
        const p = document.createElement("p");
        p.className = "cards-prose docs-manual__prose";
        p.textContent = block.text[locale];
        return p;
      }

      case "list": {
        const ul = document.createElement("ul");
        ul.className = "docs-manual__list";
        for (const item of block.items) {
          const li = document.createElement("li");
          li.textContent = item[locale];
          ul.appendChild(li);
        }
        return ul;
      }

      case "table": {
        const wrap = document.createElement("div");
        wrap.className = "docs-manual__table-wrap";

        const table = document.createElement("table");
        table.className = "docs-manual__table";

        const thead = document.createElement("thead");
        const headRow = document.createElement("tr");
        for (const h of block.headers) {
          const th = document.createElement("th");
          th.scope = "col";
          th.textContent = h[locale];
          headRow.appendChild(th);
        }
        thead.appendChild(headRow);
        table.appendChild(thead);

        const tbody = document.createElement("tbody");
        for (const row of block.rows) {
          const tr = document.createElement("tr");
          for (const cell of row) {
            const td = document.createElement("td");
            td.textContent = cell[locale];
            tr.appendChild(td);
          }
          tbody.appendChild(tr);
        }
        table.appendChild(tbody);
        wrap.appendChild(table);
        return wrap;
      }

      case "callout": {
        const box = document.createElement("div");
        box.className = `cards-callout cards-callout--${block.variant}`;

        const titleEl = document.createElement("p");
        titleEl.className = "cards-callout__title";
        titleEl.textContent = block.title[locale];

        const bodyEl = document.createElement("p");
        bodyEl.className = "cards-prose";
        bodyEl.textContent = block.body[locale];

        box.appendChild(titleEl);
        box.appendChild(bodyEl);
        return box;
      }

      case "code": {
        const figure = document.createElement("div");
        figure.className = "docs-manual__code-block";

        const bar = document.createElement("div");
        bar.className = "docs-manual__code-bar";

        const labelWrap = document.createElement("div");
        labelWrap.className = "docs-manual__code-meta";

        const langBadge = document.createElement("span");
        langBadge.className = "cards-card__badge";
        langBadge.textContent = block.language.toUpperCase();

        const labelEl = document.createElement("span");
        labelEl.className = "docs-manual__code-label";
        labelEl.textContent = block.label[locale];

        labelWrap.appendChild(langBadge);
        labelWrap.appendChild(labelEl);

        const actions = document.createElement("div");
        actions.className = "docs-button-row";

        if (block.playgroundSpec && options.onOpenInPlayground) {
          const openBtn = document.createElement("button");
          openBtn.type = "button";
          openBtn.className = "cards-button cards-button--sm cards-button--accent";
          openBtn.textContent = copy.openInPlayground;
          const onOpen = () => {
            options.onStatusMessage?.(copy.statusOpenedPlayground);
            options.onOpenInPlayground?.(block.code);
          };
          openBtn.addEventListener("click", onOpen);
          cleanups.push(() => openBtn.removeEventListener("click", onOpen));
          actions.appendChild(openBtn);
        }

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "cards-button cards-button--sm";
        copyBtn.textContent = copy.copyCode;
        const onCopy = () => {
          void copyTextToClipboard(block.code).then((ok) => {
            if (destroyed) {
              return;
            }
            copyBtn.textContent = ok ? copy.copiedCode : copy.copyFailed;
            const timerId = window.setTimeout(() => {
              timers.delete(timerId);
              if (!destroyed) {
                copyBtn.textContent = getManualUiCopy(locale).copyCode;
              }
            }, FEEDBACK_RESET_MS);
            timers.add(timerId);
          });
        };
        copyBtn.addEventListener("click", onCopy);
        cleanups.push(() => copyBtn.removeEventListener("click", onCopy));
        actions.appendChild(copyBtn);

        bar.appendChild(labelWrap);
        bar.appendChild(actions);

        const pre = document.createElement("pre");
        pre.className = "docs-manual__pre";
        pre.tabIndex = 0;
        pre.setAttribute("aria-label", block.label[locale]);
        const codeEl = document.createElement("code");
        codeEl.textContent = block.code;
        pre.appendChild(codeEl);

        figure.appendChild(bar);
        figure.appendChild(pre);
        return figure;
      }
    }
  };

  const renderChapterCard = (chapter: ManualChapter): HTMLElement => {
    const card = document.createElement("article");
    card.className = "cards-card cards-surface docs-manual__chapter";
    card.id = chapter.id;
    card.setAttribute("data-cards-card-id", chapter.id);

    const header = document.createElement("header");
    header.className = "cards-card__header";

    const headerMain = document.createElement("div");
    headerMain.className = "cards-card__header-main";

    const kicker = document.createElement("span");
    kicker.className = "cards-card__kicker";
    kicker.textContent = chapter.kicker[locale];

    const title = document.createElement("h2");
    title.className = "cards-card__title";
    title.textContent = `${chapter.number}. ${chapter.title[locale]}`;

    const summary = document.createElement("p");
    summary.className = "cards-card__summary";
    summary.textContent = chapter.summary[locale];

    headerMain.appendChild(kicker);
    headerMain.appendChild(title);
    headerMain.appendChild(summary);
    header.appendChild(headerMain);

    const body = document.createElement("div");
    body.className = "cards-card__body docs-manual__chapter-body";

    for (const block of chapter.blocks) {
      body.appendChild(renderBlock(block));
    }

    card.appendChild(header);
    card.appendChild(body);
    return card;
  };

  const render = (): void => {
    clearDynamicState();

    const copy = getManualUiCopy(locale);

    // --- Primary Editorial Zone (65%) ---
    const introCard = document.createElement("header");
    introCard.className = "cards-card cards-surface docs-manual__intro";

    const introHeader = document.createElement("div");
    introHeader.className = "cards-card__header";

    const introMain = document.createElement("div");
    introMain.className = "cards-card__header-main";

    const introKicker = document.createElement("span");
    introKicker.className = "cards-card__kicker";
    introKicker.textContent = copy.kicker;

    const introTitle = document.createElement("h1");
    introTitle.className = "cards-card__title docs-manual__h1";
    introTitle.textContent = copy.title;

    const introSubtitle = document.createElement("p");
    introSubtitle.className = "cards-card__summary";
    introSubtitle.textContent = copy.subtitle;

    introMain.appendChild(introKicker);
    introMain.appendChild(introTitle);
    introMain.appendChild(introSubtitle);

    const introBadge = document.createElement("span");
    introBadge.className = "cards-card__badge";
    introBadge.setAttribute("data-cards-status", "accent");
    introBadge.textContent = copy.editorialBadge;

    introHeader.appendChild(introMain);
    introHeader.appendChild(introBadge);
    introCard.appendChild(introHeader);

    const primaryNodes: HTMLElement[] = [introCard];
    for (const chapter of MANUAL_CHAPTERS) {
      primaryNodes.push(renderChapterCard(chapter));
    }
    primaryZone.replaceChildren(...primaryNodes);

    // --- Secondary Sticky Rail (35%) ---
    const indexCard = document.createElement("section");
    indexCard.className = "cards-card cards-surface cards-list docs-manual__index";
    indexCard.setAttribute("aria-label", copy.indexTitle);

    const indexHeader = document.createElement("header");
    indexHeader.className = "cards-card__header";

    const indexMain = document.createElement("div");
    indexMain.className = "cards-card__header-main";

    const indexTitle = document.createElement("h2");
    indexTitle.className = "cards-card__title";
    indexTitle.textContent = copy.indexTitle;

    const indexSub = document.createElement("p");
    indexSub.className = "cards-card__summary";
    indexSub.textContent = copy.indexSubtitle;

    indexMain.appendChild(indexTitle);
    indexMain.appendChild(indexSub);

    const countBadge = document.createElement("span");
    countBadge.className = "cards-card__badge";
    countBadge.textContent = formatTemplate(copy.filterCountAll, {
      total: MANUAL_CHAPTERS.length,
    });

    indexHeader.appendChild(indexMain);
    indexHeader.appendChild(countBadge);

    const indexBody = document.createElement("div");
    indexBody.className = "cards-card__body";

    const filterWrap = document.createElement("div");
    filterWrap.className = "cards-list__filter";

    const filterInput = document.createElement("input");
    filterInput.type = "search";
    filterInput.className = "cards-input";
    filterInput.placeholder = copy.filterPlaceholder;
    filterInput.setAttribute("aria-label", copy.filterAria);
    filterWrap.appendChild(filterInput);

    const listEl = document.createElement("ul");
    listEl.className = "cards-list__items";

    for (const chapter of MANUAL_CHAPTERS) {
      const li = document.createElement("li");
      li.className = "cards-list__row";
      li.setAttribute("data-cards-item-id", chapter.id);
      li.setAttribute("data-cards-filter-text", `${chapter.number} ${chapter.title.en} ${chapter.title.es} ${chapter.keywords}`);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cards-list__action docs-manual__index-btn";

      const numSpan = document.createElement("span");
      numSpan.className = "docs-manual__index-num";
      numSpan.textContent = chapter.number;

      const labelSpan = document.createElement("span");
      labelSpan.className = "cards-list__label";
      labelSpan.textContent = chapter.title[locale];

      btn.appendChild(numSpan);
      btn.appendChild(labelSpan);

      const onJump = () => {
        const targetCard = primaryZone.querySelector(
          `[data-cards-card-id="${chapter.id}"]`,
        ) as HTMLElement | null;
        if (targetCard) {
          const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          targetCard.scrollIntoView({
            behavior: reduced ? "auto" : "smooth",
            block: "start",
          });
        }
        scrollSpyHandle?.setActive(chapter.id);
        options.onStatusMessage?.(
          formatTemplate(copy.statusChapter, { value: chapter.number }),
        );
      };
      btn.addEventListener("click", onJump);
      cleanups.push(() => btn.removeEventListener("click", onJump));

      li.appendChild(btn);
      listEl.appendChild(li);
    }

    indexBody.appendChild(filterWrap);
    indexBody.appendChild(listEl);
    indexCard.appendChild(indexHeader);
    indexCard.appendChild(indexBody);

    // Compact Quick-Links Card
    const linksCard = document.createElement("section");
    linksCard.className = "cards-card cards-surface docs-manual__quick-links";

    const linksHeader = document.createElement("header");
    linksHeader.className = "cards-card__header";

    const linksMain = document.createElement("div");
    linksMain.className = "cards-card__header-main";

    const linksTitle = document.createElement("h2");
    linksTitle.className = "cards-card__title";
    linksTitle.textContent = copy.quickLinksTitle;

    const linksSub = document.createElement("p");
    linksSub.className = "cards-card__summary";
    linksSub.textContent = copy.quickLinksSubtitle;

    linksMain.appendChild(linksTitle);
    linksMain.appendChild(linksSub);
    linksHeader.appendChild(linksMain);

    const linksBody = document.createElement("div");
    linksBody.className = "cards-card__body docs-manual__quick-links-body";

    const makeLink = (href: string, text: string, external: boolean): HTMLAnchorElement => {
      const a = document.createElement("a");
      a.className = "cards-button cards-button--sm docs-manual__quick-link";
      a.href = href;
      a.textContent = text;
      if (external) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      return a;
    };

    linksBody.appendChild(makeLink("/schemas/v1/card.schema.json", copy.quickLinkCardSchema, true));
    linksBody.appendChild(makeLink("/schemas/v1/deck.schema.json", copy.quickLinkDeckSchema, true));
    linksBody.appendChild(makeLink("#playground", copy.quickLinkPlayground, false));

    linksCard.appendChild(linksHeader);
    linksCard.appendChild(linksBody);

    secondaryZone.replaceChildren(indexCard, linksCard);

    // Wire attachListFilter() and attachScrollSpy()
    listFilterHandle = attachListFilter(indexCard, filterInput, {
      emptyText: copy.filterEmpty,
      onFilter: (visible, total) => {
        countBadge.textContent =
          visible === total
            ? formatTemplate(copy.filterCountAll, { total })
            : formatTemplate(copy.filterCountFiltered, { visible, total });
      },
    });

    scrollSpyHandle = attachScrollSpy({
      navRoot: indexCard,
      contentRoot: primaryZone,
      itemSelector: ".cards-list__row[data-cards-item-id]",
      targetAttr: "data-cards-item-id",
      onActiveChange: (targetId) => {
        const chapter = MANUAL_CHAPTERS.find((c) => c.id === targetId);
        if (chapter) {
          options.onStatusMessage?.(
            formatTemplate(getManualUiCopy(locale).statusChapter, {
              value: chapter.number,
            }),
          );
        }
      },
    });

    options.onStatusMessage?.(copy.statusReady);
  };

  target.appendChild(root);
  render();

  return {
    get element() {
      return root;
    },
    setLocale(nextLocale: CatalogLocale) {
      if (destroyed || nextLocale === locale) {
        return;
      }
      locale = nextLocale;
      render();
    },
    syncPrefs(_nextPrefs: CardsPreferences) {
      // Manual respects theme, accent, and density via documentElement tokens automatically.
    },
    destroy() {
      destroyed = true;
      clearDynamicState();
      root.remove();
    },
  };
}
