import { assertCardSpec, sanitizePlainText } from "@cards/core";
import type {
  CalendarCardSpec,
  CardAction,
  CardBadge,
  CardCallout,
  CardMetaItem,
  CardSpec,
  CardStatus,
  DossierCardSpec,
  GalleryCardSpec,
  HeroCardSpec,
  ListCardSpec,
  LocalizedText,
  MapCardSpec,
  StepCardSpec,
  TelemetryCardSpec,
} from "@cards/core";
import {
  append,
  createCleanupScope,
  el,
  mountSlotInto,
  removeNode,
  replaceNode,
  resolveDocument,
  resolveSlotMount,
  safeUrl,
  setAttrs,
  setSafeLinkHref,
  svgIcon,
  textOf,
} from "./dom.js";
import type { AttrMap, CleanupScope } from "./dom.js";
import type {
  CardActionEvent,
  MountCardOptions,
  MountedCardHandle,
} from "./types.js";

const MONTHS_EN =
  "JANUARY,FEBRUARY,MARCH,APRIL,MAY,JUNE,JULY,AUGUST,SEPTEMBER,OCTOBER,NOVEMBER,DECEMBER".split(
    ",",
  );
const MONTHS_ES =
  "ENERO,FEBRERO,MARZO,ABRIL,MAYO,JUNIO,JULIO,AGOSTO,SEPTIEMBRE,OCTUBRE,NOVIEMBRE,DICIEMBRE".split(
    ",",
  );
const WEEKDAYS_EN = "SUN,MON,TUE,WED,THU,FRI,SAT".split(",");
const WEEKDAYS_ES = "DOM,LUN,MAR,MIE,JUE,VIE,SAB".split(",");

interface RenderCtx {
  doc: Document;
  scope: CleanupScope;
  opts: MountCardOptions;
  cardId: string;
  disabled: boolean;
  h<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    cls?: string,
    text?: string,
    attrs?: AttrMap,
  ): HTMLElementTagNameMap[K];
  t(value: LocalizedText): string;
  emit(event: CardActionEvent): void;
}

const isSpanish = (locale?: string): boolean =>
  typeof locale === "string" && locale.trim().toLowerCase().startsWith("es");

const statusAttr = (variant?: string): AttrMap | undefined =>
  variant && variant !== "neutral" ? { "data-cards-status": variant } : undefined;

function renderBadge(ctx: RenderCtx, badge: CardBadge): HTMLSpanElement {
  return ctx.h("span", "cards-card__badge", ctx.t(badge.label), statusAttr(badge.variant));
}

function renderStatus(ctx: RenderCtx, status: CardStatus): HTMLSpanElement {
  const pill = ctx.h("span", "cards-card__status", undefined, statusAttr(status.variant));
  append(
    pill,
    ctx.h(
      "span",
      status.pulse ? "cards-status-dot cards-status-dot--pulse" : "cards-status-dot",
      undefined,
      { "aria-hidden": "true" },
    ),
    ctx.h("span", undefined, ctx.t(status.label)),
  );
  return pill;
}

function renderAction(ctx: RenderCtx, action: CardAction): HTMLElement {
  const cls =
    action.variant && action.variant !== "default"
      ? `cards-button cards-button--${action.variant}`
      : "cards-button";
  const label = ctx.t(action.label);
  const isDisabled = ctx.disabled || action.disabled === true;
  const href = safeUrl(action.href, "link");

  if (href && !isDisabled) {
    const link = ctx.h("a", cls, label);
    setSafeLinkHref(link, href);
    ctx.scope.on(link, "click", () => {
      ctx.emit({ type: "card-action", cardId: ctx.cardId, actionId: action.id });
    });
    return link;
  }

  const btn = ctx.h("button", cls, label, isDisabled ? { "aria-disabled": "true" } : undefined);
  btn.type = "button";
  btn.disabled = isDisabled;
  ctx.scope.on(btn, "click", () => {
    if (!isDisabled) {
      ctx.emit({ type: "card-action", cardId: ctx.cardId, actionId: action.id });
    }
  });
  return btn;
}

function renderMetaStrip(ctx: RenderCtx, items: readonly CardMetaItem[]): HTMLElement {
  const strip = ctx.h("div", "cards-meta-strip");
  for (const item of items) {
    const valText = ctx.t(item.value);
    const href = safeUrl(item.href, "link");
    if (href) {
      const a = ctx.h("a", "cards-meta-strip__action", valText);
      setSafeLinkHref(a, href);
      if (item.actionId) {
        const actionId = item.actionId;
        ctx.scope.on(a, "click", () =>
          ctx.emit({ type: "card-action", cardId: ctx.cardId, actionId }),
        );
      }
      strip.appendChild(a);
    } else if (item.actionId) {
      const actionId = item.actionId;
      const btn = ctx.h("button", "cards-meta-strip__action", valText);
      btn.type = "button";
      btn.disabled = ctx.disabled;
      ctx.scope.on(btn, "click", () =>
        ctx.emit({ type: "card-action", cardId: ctx.cardId, actionId }),
      );
      strip.appendChild(btn);
    } else {
      const span = ctx.h("span", "cards-meta-strip__item");
      append(
        span,
        item.label !== undefined &&
          ctx.h("span", "cards-meta-strip__label", ctx.t(item.label)),
        ctx.h(
          "span",
          item.accent
            ? "cards-meta-strip__value cards-meta-strip__value--accent"
            : "cards-meta-strip__value",
          valText,
        ),
      );
      strip.appendChild(span);
    }
  }
  return strip;
}

function appendCallouts(
  ctx: RenderCtx,
  parent: HTMLElement,
  callouts?: readonly CardCallout[],
): void {
  if (!callouts || callouts.length === 0) {
    return;
  }
  for (const c of callouts) {
    const aside = ctx.h("aside", `cards-callout cards-callout--${c.variant}`);
    append(
      aside,
      c.title !== undefined && ctx.h("p", "cards-callout__kicker", ctx.t(c.title)),
      ctx.h("p", "cards-callout__body cards-prose", ctx.t(c.text)),
    );
    parent.appendChild(aside);
  }
}

function renderHeroBody(ctx: RenderCtx, spec: HeroCardSpec, body: HTMLElement): void {
  if (spec.badges && spec.badges.length > 0) {
    const meta = ctx.h("div", "cards-hero__meta");
    for (const b of spec.badges) {
      meta.appendChild(renderBadge(ctx, b));
    }
    body.appendChild(meta);
  }
  if (spec.actions && spec.actions.length > 0) {
    const actions = ctx.h("div", "cards-hero__actions");
    for (const a of spec.actions) {
      actions.appendChild(renderAction(ctx, a));
    }
    body.appendChild(actions);
  }
}

function renderTelemetryBody(
  ctx: RenderCtx,
  spec: TelemetryCardSpec,
  body: HTMLElement,
): void {
  if (spec.kpis && spec.kpis.length > 0) {
    const row = ctx.h("div", "cards-kpi-row");
    for (const item of spec.kpis) {
      const kpi = ctx.h("div", "cards-kpi");
      append(
        kpi,
        ctx.h("span", "cards-kpi__label", ctx.t(item.label)),
        ctx.h(
          "span",
          item.variant === "accent"
            ? "cards-kpi__value cards-kpi__value--accent"
            : "cards-kpi__value",
          ctx.t(item.value),
        ),
        item.delta !== undefined &&
          ctx.h("span", "cards-kpi__delta", ctx.t(item.delta), statusAttr(item.variant)),
      );
      row.appendChild(kpi);
    }
    body.appendChild(row);
  }

  for (const m of spec.meters ?? []) {
    const rawPct = m.total > 0 ? (m.used / m.total) * 100 : 0;
    const pct = Math.min(100, Math.max(0, Number.isFinite(rawPct) ? rawPct : 0));
    const pctRounded = Math.round(pct);
    const label = ctx.t(m.label);
    const unit = m.unit !== undefined ? ` ${ctx.t(m.unit)}` : "";

    const meter = ctx.h("div", "cards-meter", undefined, statusAttr(m.variant));
    meter.style.setProperty("--cards-meter-value", `${pct}%`);

    const header = ctx.h("div", "cards-meter__header");
    append(
      header,
      ctx.h("span", "cards-meter__label", label),
      ctx.h("span", "cards-meter__readout", `${m.used} / ${m.total}${unit} (${pctRounded}%)`),
    );

    const track = ctx.h("div", "cards-meter__track", undefined, {
      role: "progressbar",
      "aria-label": label,
      "aria-valuemin": "0",
      "aria-valuemax": "100",
      "aria-valuenow": String(pctRounded),
    });
    track.appendChild(ctx.h("div", "cards-meter__fill"));
    append(meter, header, track);
    body.appendChild(meter);
  }

  if (spec.nodes && spec.nodes.length > 0) {
    const grid = ctx.h("div", "cards-telemetry__grid");
    for (const n of spec.nodes) {
      const node = ctx.h("div", "cards-node", undefined, statusAttr(n.variant));
      const head = ctx.h("div", "cards-node__header");
      head.appendChild(ctx.h("span", "cards-node__label", ctx.t(n.label)));
      append(
        node,
        head,
        ctx.h("span", "cards-node__value", ctx.t(n.value)),
        n.meta !== undefined && ctx.h("span", "cards-node__meta", ctx.t(n.meta)),
      );
      grid.appendChild(node);
    }
    body.appendChild(grid);
  }
}

function renderDossierBody(
  ctx: RenderCtx,
  spec: DossierCardSpec,
  body: HTMLElement,
): void {
  const grid = ctx.h("dl", "cards-dossier__grid");
  for (const f of spec.fields) {
    const cell = ctx.h("div", "cards-dossier__cell");
    append(
      cell,
      ctx.h("dt", "cards-dossier__key", ctx.t(f.key)),
      ctx.h(
        "dd",
        "cards-dossier__value",
        ctx.t(f.value),
        f.mono === false ? { "data-cards-mono": "false" } : undefined,
      ),
    );
    grid.appendChild(cell);
  }
  body.appendChild(grid);

  if (spec.bio !== undefined) {
    body.appendChild(ctx.h("p", "cards-dossier__bio cards-prose", ctx.t(spec.bio)));
  }

  if (spec.chips && spec.chips.length > 0) {
    const list = ctx.h("ul", "cards-chip-list");
    for (const chip of spec.chips) {
      list.appendChild(ctx.h("li", "cards-chip", ctx.t(chip)));
    }
    body.appendChild(list);
  }
}

function renderListBody(ctx: RenderCtx, spec: ListCardSpec, body: HTMLElement): void {
  const ul = ctx.h("ul", "cards-list__items", undefined, {
    "data-cards-scroll": spec.scrollable !== false ? "internal" : undefined,
    "data-cards-max-visible":
      spec.maxVisible !== undefined ? String(spec.maxVisible) : undefined,
  });

  for (const item of spec.items) {
    const li = ctx.h("li", "cards-list__row cards-list__row--interactive", undefined, {
      "data-cards-item-id": item.id,
      role: "button",
      "aria-current": item.active ? "true" : undefined,
      "data-selected": item.active ? "true" : undefined,
    });
    li.tabIndex = ctx.disabled ? -1 : 0;

    const main = ctx.h("div", "cards-list__main");
    append(
      main,
      ctx.h("p", "cards-list__title", ctx.t(item.title)),
      item.subtitle !== undefined && ctx.h("p", "cards-list__meta", ctx.t(item.subtitle)),
    );

    let trail: HTMLDivElement | undefined;
    if (item.badge !== undefined || item.meta !== undefined) {
      trail = ctx.h("div", "cards-list__trail");
      append(
        trail,
        item.badge !== undefined && renderBadge(ctx, item.badge),
        item.meta !== undefined && ctx.h("span", "cards-list__time", ctx.t(item.meta)),
      );
    }

    append(
      li,
      item.index !== undefined &&
        ctx.h("span", "cards-list__lead", sanitizePlainText(item.index)),
      main,
      trail,
    );

    const select = () => {
      if (ctx.disabled) {
        return;
      }
      ctx.emit(
        item.actionId !== undefined
          ? { type: "list-select", cardId: ctx.cardId, itemId: item.id, actionId: item.actionId }
          : { type: "list-select", cardId: ctx.cardId, itemId: item.id },
      );
    };

    ctx.scope.on(li, "click", select);
    ctx.scope.on(li, "keydown", (ev: KeyboardEvent) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        select();
      }
    });

    ul.appendChild(li);
  }
  body.appendChild(ul);
}

function renderStepBody(ctx: RenderCtx, spec: StepCardSpec, body: HTMLElement): void {
  for (const sec of spec.sections ?? []) {
    const nested = ctx.h("div", "cards-step__nested");
    append(
      nested,
      ctx.h("p", "cards-label", ctx.t(sec.title)),
      sec.body !== undefined &&
        ctx.h("p", "cards-card__subtitle cards-prose", ctx.t(sec.body)),
      sec.metaStrip && sec.metaStrip.length > 0 && renderMetaStrip(ctx, sec.metaStrip),
    );
    appendCallouts(ctx, nested, sec.callouts);
    body.appendChild(nested);
  }

  if (spec.fields && spec.fields.length > 0) {
    const wrap = ctx.h("div", "cards-step__fields");
    for (const f of spec.fields) {
      const fieldEl = ctx.h("div", "cards-field");
      const inputId = `${ctx.cardId}-field-${f.id}`;
      const input = ctx.h("input", "cards-input");
      input.id = inputId;
      input.type = f.kind ?? "text";
      if (f.value !== undefined) {
        input.value = sanitizePlainText(f.value);
      }
      if (f.placeholder !== undefined) {
        input.placeholder = ctx.t(f.placeholder);
      }
      input.disabled = ctx.disabled;
      ctx.scope.on(input, "input", () =>
        ctx.emit({ type: "field-input", cardId: ctx.cardId, fieldId: f.id, value: input.value }),
      );
      append(fieldEl, ctx.h("label", "cards-label", ctx.t(f.label), { for: inputId }), input);
      wrap.appendChild(fieldEl);
    }
    body.appendChild(wrap);
  }

  for (const group of spec.choices ?? []) {
    const wrap = ctx.h("div", "cards-field");
    const groupLabel = ctx.t(group.label);
    const grid = ctx.h("div", "cards-choice-grid", undefined, {
      role: "group",
      "aria-label": groupLabel,
    });

    const buttons: HTMLButtonElement[] = [];
    for (const opt of group.options) {
      const selected = String(opt.selected === true);
      const btn = ctx.h("button", "cards-choice", undefined, {
        "aria-pressed": selected,
        "data-selected": selected,
        "data-value": opt.value,
      });
      btn.type = "button";
      btn.disabled = ctx.disabled;
      append(
        btn,
        ctx.h("span", "cards-choice__title", ctx.t(opt.title)),
        opt.description !== undefined &&
          ctx.h("span", "cards-choice__meta", ctx.t(opt.description)),
      );
      ctx.scope.on(btn, "click", () => {
        for (const other of buttons) {
          const active = String(other === btn);
          setAttrs(other, { "aria-pressed": active, "data-selected": active });
        }
        ctx.emit({
          type: "choice-change",
          cardId: ctx.cardId,
          groupId: group.id,
          value: opt.value,
        });
      });
      buttons.push(btn);
      grid.appendChild(btn);
    }
    append(wrap, ctx.h("span", "cards-label", groupLabel), grid);
    body.appendChild(wrap);
  }
}

function renderGalleryBody(
  ctx: RenderCtx,
  spec: GalleryCardSpec,
  body: HTMLElement,
): void {
  const grid = ctx.h(
    "div",
    spec.layout === "strip"
      ? "cards-gallery__grid cards-gallery__grid--strip"
      : "cards-gallery__grid",
  );

  spec.items.forEach((item, index) => {
    const fig = ctx.h("figure", "cards-gallery__item");
    const alt = ctx.t(item.alt);
    const trigger = ctx.h("button", "cards-gallery__trigger", undefined, {
      "aria-label": item.title !== undefined ? ctx.t(item.title) : alt,
    });
    trigger.type = "button";
    trigger.disabled = ctx.disabled;

    const src = safeUrl(item.src, "media");
    if (src) {
      trigger.appendChild(
        ctx.h("img", "cards-gallery__media", undefined, { src, alt, loading: "lazy" }),
      );
    }

    if (item.title !== undefined || item.caption !== undefined || item.meta !== undefined) {
      const cap = ctx.h("figcaption", "cards-gallery__caption");
      const titleSrc = item.title ?? item.caption;
      const metaSrc =
        item.meta ?? (item.title !== undefined ? item.caption : undefined);
      append(
        cap,
        titleSrc !== undefined && ctx.h("span", "cards-gallery__title", ctx.t(titleSrc)),
        metaSrc !== undefined && ctx.h("span", "cards-gallery__meta", ctx.t(metaSrc)),
      );
      trigger.appendChild(cap);
    }

    ctx.scope.on(trigger, "click", () =>
      ctx.emit({ type: "gallery-open", cardId: ctx.cardId, itemId: item.id, index, trigger }),
    );
    fig.appendChild(trigger);
    grid.appendChild(fig);
  });

  body.appendChild(grid);
}

const formatCoords = (lat: number, lng: number): string =>
  `${Math.abs(lat).toFixed(4)} ${lat >= 0 ? "N" : "S"}, ${Math.abs(lng).toFixed(4)} ${lng >= 0 ? "E" : "W"}`;

function renderMapBody(ctx: RenderCtx, spec: MapCardSpec, body: HTMLElement): void {
  const formatPlace = (place: LocalizedText, sector?: LocalizedText) =>
    sector !== undefined ? `${ctx.t(place)} // ${ctx.t(sector)}` : ctx.t(place);

  const mapHeader = ctx.h("div", "cards-map__header");
  const meta = ctx.h("div", "cards-map__meta");
  const placeEl = ctx.h("p", "cards-map__place", formatPlace(spec.place, spec.sector));
  const coordsEl = ctx.h("p", "cards-map__coords", formatCoords(spec.lat, spec.lng));
  append(meta, placeEl, coordsEl);
  mapHeader.appendChild(meta);

  let extLink: HTMLAnchorElement | null = null;
  const syncExternal = (rawUrl?: string) => {
    const safeHref = safeUrl(rawUrl, "link");
    if (!safeHref) {
      return;
    }
    if (!extLink) {
      extLink = ctx.h("a", "cards-map__external");
      append(extLink, ctx.h("span", undefined, "Open Map"), svgIcon(ctx.doc, "external"));
      mapHeader.appendChild(extLink);
    }
    setSafeLinkHref(extLink, safeHref);
  };
  syncExternal(spec.externalUrl);

  const frame = ctx.h("div", "cards-map__frame");
  const mapSlotMount = resolveSlotMount(
    ctx.opts.slots,
    ctx.cardId,
    "map-canvas",
    spec.slots?.["map-canvas"],
  );
  let embedIframe: HTMLIFrameElement | null = null;

  if (mapSlotMount !== undefined) {
    const slotHost = ctx.h("div", "cards-map__slot", undefined, {
      "data-cards-slot": "map-canvas",
    });
    mountSlotInto(ctx.scope, slotHost, mapSlotMount);
    frame.appendChild(slotHost);
  } else {
    const safeEmbed = safeUrl(spec.embedUrl, "embed");
    if (safeEmbed) {
      embedIframe = ctx.h("iframe", "cards-map__embed", undefined, {
        src: safeEmbed,
        loading: "lazy",
        referrerpolicy: "no-referrer",
        title: ctx.t(spec.place),
        "data-cards-map-filter": spec.adaptiveFilter !== false ? "adaptive" : undefined,
      });
      frame.appendChild(embedIframe);
    } else {
      frame.appendChild(
        ctx.h("div", "cards-map__slot", undefined, { "data-cards-slot": "map-canvas" }),
      );
    }
  }

  append(body, mapHeader, frame);

  if (spec.waypoints && spec.waypoints.length > 0) {
    const list = ctx.h("ul", "cards-map__waypoints");
    const buttons: HTMLButtonElement[] = [];

    spec.waypoints.forEach((wp, idx) => {
      const li = ctx.h("li");
      const init = String(idx === 0);
      const btn = ctx.h("button", "cards-map__waypoint", undefined, {
        "aria-pressed": init,
        "data-selected": init,
        "data-waypoint-id": wp.id,
      });
      btn.type = "button";
      btn.disabled = ctx.disabled;
      append(
        btn,
        ctx.h("span", "cards-map__waypoint-index", String(idx + 1).padStart(2, "0")),
        ctx.h("span", undefined, ctx.t(wp.label)),
      );

      ctx.scope.on(btn, "click", () => {
        for (const other of buttons) {
          const active = String(other === btn);
          setAttrs(other, { "aria-pressed": active, "data-selected": active });
        }
        placeEl.textContent = formatPlace(wp.label, wp.sector ?? spec.sector);
        coordsEl.textContent = formatCoords(wp.lat, wp.lng);
        if (wp.externalUrl !== undefined) {
          syncExternal(wp.externalUrl);
        }
        if (embedIframe && wp.embedUrl !== undefined) {
          const nextEmbed = safeUrl(wp.embedUrl, "embed");
          if (nextEmbed) {
            embedIframe.setAttribute("src", nextEmbed);
          }
        }
        ctx.emit({
          type: "waypoint-select",
          cardId: ctx.cardId,
          waypointId: wp.id,
          lat: wp.lat,
          lng: wp.lng,
        });
      });

      buttons.push(btn);
      li.appendChild(btn);
      list.appendChild(li);
    });
    body.appendChild(list);
  }
}

function renderCalendarBody(
  ctx: RenderCtx,
  spec: CalendarCardSpec,
  body: HTMLElement,
): void {
  const es = isSpanish(ctx.opts.locale);
  const monthLabel = `${(es ? MONTHS_ES : MONTHS_EN)[spec.month - 1] ?? spec.month} ${spec.year}`;

  const calHeader = ctx.h("div", "cards-calendar__header");
  calHeader.appendChild(ctx.h("p", "cards-calendar__month", monthLabel));

  const baseDays = es ? WEEKDAYS_ES : WEEKDAYS_EN;
  const weekdays =
    spec.weekStartsOn === "sunday" ? baseDays : [...baseDays.slice(1), baseDays[0] ?? "SUN"];

  const weekdaysRow = ctx.h("div", "cards-calendar__weekdays", undefined, {
    "aria-hidden": "true",
  });
  for (const wd of weekdays) {
    weekdaysRow.appendChild(ctx.h("span", "cards-calendar__weekday", wd));
  }

  const grid = ctx.h("div", "cards-calendar__grid", undefined, {
    role: "group",
    "aria-label": monthLabel,
  });
  const buttons: HTMLButtonElement[] = [];

  for (const day of spec.days) {
    const outside = day.status === "outside";
    const btn = ctx.h("button", "cards-calendar__day", undefined, {
      "data-cards-date": day.date,
      "aria-label": day.label !== undefined ? `${day.date} ${ctx.t(day.label)}` : day.date,
      "data-cards-day": day.status !== "default" ? day.status : undefined,
      "aria-pressed": outside ? undefined : String(day.status === "selected"),
      "aria-current": day.status === "today" ? "date" : undefined,
    });
    btn.type = "button";
    btn.disabled = outside || ctx.disabled;
    btn.appendChild(ctx.h("span", undefined, day.date.slice(8, 10)));

    if (day.marker) {
      const dots = ctx.h("span", "cards-calendar__dots", undefined, { "aria-hidden": "true" });
      dots.appendChild(ctx.h("span", "cards-calendar__dot"));
      btn.appendChild(dots);
    }

    if (!outside) {
      buttons.push(btn);
      ctx.scope.on(btn, "click", () => {
        for (const other of buttons) {
          other.setAttribute("aria-pressed", String(other === btn));
        }
        ctx.emit(
          day.actionId !== undefined
            ? { type: "calendar-select", cardId: ctx.cardId, date: day.date, actionId: day.actionId }
            : { type: "calendar-select", cardId: ctx.cardId, date: day.date },
        );
      });
    }

    grid.appendChild(btn);
  }

  append(body, calHeader, weekdaysRow, grid);

  if (spec.legend && spec.legend.length > 0) {
    const legend = ctx.h("div", "cards-calendar__legend");
    for (const item of spec.legend) {
      const entry = ctx.h("span", "cards-calendar__legend-item");
      append(
        entry,
        ctx.h(
          "span",
          item.variant === "marker"
            ? "cards-calendar__dot"
            : `cards-calendar__swatch cards-calendar__swatch--${item.variant}`,
          undefined,
          { "aria-hidden": "true" },
        ),
        ctx.h("span", undefined, ctx.t(item.label)),
      );
      legend.appendChild(entry);
    }
    body.appendChild(legend);
  }
}

function renderCardElement(
  doc: Document,
  spec: CardSpec,
  opts: MountCardOptions,
  scope: CleanupScope,
): HTMLElement {
  const state = spec.state ?? "ready";
  const disabled = state === "disabled";
  const ctx: RenderCtx = {
    doc,
    scope,
    opts,
    cardId: spec.id,
    disabled,
    h: (tag, cls, text, attrs) => el(doc, tag, cls, text, attrs),
    t: (val) => textOf(val, opts.locale, opts.fallbackLocale),
    emit: (ev) => opts.onAction?.(ev),
  };

  const classes = ["cards-surface", "cards-card", `cards-${spec.type}`];
  if (spec.tone === "subtle" || spec.tone === "elevated" || spec.tone === "inset") {
    classes.push(`cards-card--${spec.tone}`);
  }
  if (spec.type === "gallery") {
    if (spec.layout === "strip") {
      classes.push("cards-gallery--strip");
    }
    if (spec.aspectRatio === "1:1") {
      classes.push("cards-gallery--square");
    } else if (spec.aspectRatio === "4:5") {
      classes.push("cards-gallery--portrait");
    }
  }
  if (disabled) {
    classes.push("is-disabled");
  }

  const initialCollapsed = spec.collapsible === true && spec.defaultCollapsed === true;
  const root = ctx.h("article", classes.join(" "), undefined, {
    "data-cards-card-id": spec.id,
    "data-cards-type": spec.type,
    "data-cards-priority": spec.priority ?? "normal",
    "data-cards-tile": spec.tile,
    "data-cards-density": spec.density,
    "data-cards-tone": spec.tone,
    "aria-disabled": disabled ? "true" : undefined,
    "data-cards-collapsed": initialCollapsed ? "true" : undefined,
  });

  const collapsible = ctx.h("div", "cards-card__collapsible");
  if (initialCollapsed) {
    collapsible.inert = true;
  }
  const inner = ctx.h("div", "cards-card__collapsible-inner");
  const body = ctx.h("div", "cards-card__body");

  // Header
  const header = ctx.h(
    "header",
    spec.type === "step" ? "cards-card__header cards-step__header" : "cards-card__header",
  );
  const titleText = ctx.t(spec.header.title);
  const heading = ctx.h("div", "cards-card__heading");

  if (spec.header.kicker !== undefined) {
    heading.appendChild(ctx.h("p", "cards-card__kicker", ctx.t(spec.header.kicker)));
  }

  if (spec.type === "step") {
    const stepRow = ctx.h("div", "cards-step__heading");
    append(
      stepRow,
      ctx.h("span", "cards-step__index", sanitizePlainText(spec.stepNumber)),
      ctx.h("h2", "cards-card__title", titleText),
      spec.tag !== undefined && renderBadge(ctx, spec.tag),
    );
    heading.appendChild(stepRow);
  } else {
    heading.appendChild(
      ctx.h(
        "h2",
        spec.type === "hero" ? "cards-card__title cards-hero__title" : "cards-card__title",
        titleText,
      ),
    );
  }

  if (spec.header.subtitle !== undefined) {
    heading.appendChild(
      ctx.h(
        "p",
        spec.type === "hero" ? "cards-card__subtitle cards-prose" : "cards-card__subtitle",
        ctx.t(spec.header.subtitle),
      ),
    );
  }

  if (spec.type === "hero" && spec.emblem !== undefined) {
    const heroTop = ctx.h("div", "cards-hero__top");
    if (spec.emblem.kind === "text") {
      heroTop.appendChild(
        ctx.h("div", "cards-hero__emblem", sanitizePlainText(spec.emblem.value), {
          "aria-hidden": "true",
        }),
      );
    } else {
      const emb = ctx.h("div", "cards-hero__emblem cards-hero__emblem--media");
      const src = safeUrl(spec.emblem.src, "media");
      if (src) {
        emb.appendChild(
          ctx.h("img", undefined, undefined, {
            src,
            alt: ctx.t(spec.emblem.alt),
            loading: "lazy",
          }),
        );
      }
      heroTop.appendChild(emb);
    }
    heading.className = "cards-card__heading cards-hero__content";
    heroTop.appendChild(heading);
    header.appendChild(heroTop);
  } else {
    header.appendChild(heading);
  }

  if (spec.collapsedSummary !== undefined) {
    header.appendChild(ctx.h("span", "cards-card__summary", ctx.t(spec.collapsedSummary)));
  }

  const headerSlot = resolveSlotMount(
    opts.slots,
    spec.id,
    "header-actions",
    spec.slots?.["header-actions"],
  );
  const hasActions =
    headerSlot !== undefined || spec.collapsible === true || spec.expandable === true;
  if (spec.header.status !== undefined || spec.header.badge !== undefined || hasActions) {
    const tools = ctx.h("div", "cards-card__header-tools");
    append(
      tools,
      spec.header.status !== undefined && renderStatus(ctx, spec.header.status),
      spec.header.badge !== undefined && renderBadge(ctx, spec.header.badge),
    );

    if (hasActions) {
      const actions = ctx.h("div", "cards-card__actions");
      if (headerSlot !== undefined) {
        const host = ctx.h("span", undefined, undefined, {
          "data-cards-slot": "header-actions",
        });
        mountSlotInto(scope, host, headerSlot);
        actions.appendChild(host);
      }

      if (spec.collapsible === true) {
        const collapseBtn = ctx.h("button", "cards-card__collapse");
        collapseBtn.type = "button";
        collapseBtn.appendChild(svgIcon(doc, "chevron"));
        const syncCollapse = (collapsed: boolean) => {
          const lbl = `${collapsed ? "Expand" : "Collapse"} ${titleText}`;
          setAttrs(collapseBtn, {
            "aria-expanded": String(!collapsed),
            "aria-label": lbl,
            title: lbl,
          });
        };
        syncCollapse(initialCollapsed);
        scope.on(collapseBtn, "click", () => {
          const nextCollapsed = root.getAttribute("data-cards-collapsed") !== "true";
          if (nextCollapsed) {
            root.setAttribute("data-cards-collapsed", "true");
          } else {
            root.removeAttribute("data-cards-collapsed");
          }
          collapsible.inert = nextCollapsed;
          syncCollapse(nextCollapsed);
          ctx.emit({ type: "collapse-toggle", cardId: spec.id, collapsed: nextCollapsed });
        });
        actions.appendChild(collapseBtn);
      }

      if (spec.expandable === true) {
        const lbl = `Expand ${titleText}`;
        const expandBtn = ctx.h("button", "cards-card__expand", undefined, {
          "aria-label": lbl,
          title: lbl,
        });
        expandBtn.type = "button";
        expandBtn.appendChild(svgIcon(doc, "plus"));
        scope.on(expandBtn, "click", () =>
          ctx.emit({ type: "expand-request", cardId: spec.id, trigger: expandBtn }),
        );
        actions.appendChild(expandBtn);
      }
      tools.appendChild(actions);
    }
    header.appendChild(tools);
  }

  // Body
  if (state === "loading") {
    const skel = ctx.h("div", "cards-skeleton", undefined, {
      role: "status",
      "aria-label": "Loading",
    });
    append(
      skel,
      ctx.h("div", "cards-skeleton__line cards-skeleton__line--title"),
      ctx.h("div", "cards-skeleton__line"),
      ctx.h("div", "cards-skeleton__line cards-skeleton__line--short"),
      ctx.h("div", "cards-skeleton__block"),
    );
    body.appendChild(skel);
  } else if (state === "empty") {
    const empty = ctx.h("div", "cards-empty");
    append(
      empty,
      spec.emptyState?.code !== undefined &&
        ctx.h("p", "cards-empty__code", sanitizePlainText(spec.emptyState.code)),
      ctx.h(
        "p",
        "cards-empty__message",
        spec.emptyState !== undefined ? ctx.t(spec.emptyState.message) : "No data available.",
      ),
    );
    if (spec.emptyState?.actionLabel !== undefined) {
      const emptyActions = ctx.h("div", "cards-empty__actions");
      const btn = ctx.h(
        "button",
        "cards-button cards-button--sm",
        ctx.t(spec.emptyState.actionLabel),
      );
      btn.type = "button";
      const actionId = spec.emptyState.actionId ?? "empty-action";
      scope.on(btn, "click", () =>
        ctx.emit({ type: "card-action", cardId: spec.id, actionId }),
      );
      emptyActions.appendChild(btn);
      empty.appendChild(emptyActions);
    }
    body.appendChild(empty);
  } else {
    if (spec.metaStrip && spec.metaStrip.length > 0) {
      body.appendChild(renderMetaStrip(ctx, spec.metaStrip));
    }

    switch (spec.type) {
      case "hero":
        renderHeroBody(ctx, spec, body);
        break;
      case "telemetry":
        renderTelemetryBody(ctx, spec, body);
        break;
      case "dossier":
        renderDossierBody(ctx, spec, body);
        break;
      case "list":
        renderListBody(ctx, spec, body);
        break;
      case "step":
        renderStepBody(ctx, spec, body);
        break;
      case "gallery":
        renderGalleryBody(ctx, spec, body);
        break;
      case "map":
        renderMapBody(ctx, spec, body);
        break;
      case "calendar":
        renderCalendarBody(ctx, spec, body);
        break;
    }

    appendCallouts(ctx, body, spec.callouts);

    if (spec.note !== undefined) {
      const note = ctx.h("div", "cards-note");
      append(
        note,
        spec.note.kicker !== undefined &&
          ctx.h("span", "cards-note__tag", ctx.t(spec.note.kicker)),
        ctx.h("p", "cards-note__text", ctx.t(spec.note.text)),
      );
      body.appendChild(note);
    }

    const bodySlot = resolveSlotMount(
      opts.slots,
      spec.id,
      "body-inject",
      spec.slots?.["body-inject"],
    );
    if (bodySlot !== undefined) {
      const host = ctx.h("div", undefined, undefined, { "data-cards-slot": "body-inject" });
      mountSlotInto(scope, host, bodySlot);
      body.appendChild(host);
    }
  }

  inner.appendChild(body);

  const footerSlot = resolveSlotMount(opts.slots, spec.id, "footer", spec.slots?.footer);
  if (spec.footer !== undefined || footerSlot !== undefined) {
    const footer = ctx.h("footer", "cards-card__footer");
    append(
      footer,
      spec.footer?.left !== undefined && ctx.h("span", undefined, ctx.t(spec.footer.left)),
      spec.footer?.right !== undefined && ctx.h("span", undefined, ctx.t(spec.footer.right)),
    );
    if (spec.footer?.actions && spec.footer.actions.length > 0) {
      const actions = ctx.h("div", "cards-card__actions");
      for (const a of spec.footer.actions) {
        actions.appendChild(renderAction(ctx, a));
      }
      footer.appendChild(actions);
    }
    if (footerSlot !== undefined) {
      const host = ctx.h("div", undefined, undefined, { "data-cards-slot": "footer" });
      mountSlotInto(scope, host, footerSlot);
      footer.appendChild(host);
    }
    inner.appendChild(footer);
  }

  collapsible.appendChild(inner);
  append(root, header, collapsible);
  return root;
}

export function mountCard(
  target: HTMLElement,
  spec: CardSpec,
  opts: MountCardOptions = {},
): MountedCardHandle {
  let currentOpts: MountCardOptions = { ...opts };
  if (currentOpts.validate !== false) {
    assertCardSpec(spec);
  }

  const doc = resolveDocument(target, currentOpts.document);
  let scope = createCleanupScope();
  let currentEl = renderCardElement(doc, spec, currentOpts, scope);
  target.appendChild(currentEl);

  return {
    get element() {
      return currentEl;
    },
    update(nextSpec: CardSpec, nextOpts?: Partial<MountCardOptions>) {
      const merged: MountCardOptions = nextOpts
        ? { ...currentOpts, ...nextOpts }
        : currentOpts;
      if (merged.validate !== false) {
        assertCardSpec(nextSpec);
      }
      const nextDoc = resolveDocument(target, merged.document);
      scope.dispose();
      const nextScope = createCleanupScope();
      const nextEl = renderCardElement(nextDoc, nextSpec, merged, nextScope);
      replaceNode(target, currentEl, nextEl);
      currentOpts = merged;
      scope = nextScope;
      currentEl = nextEl;
    },
    destroy() {
      scope.dispose();
      removeNode(currentEl);
    },
  };
}
