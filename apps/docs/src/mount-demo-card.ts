import { getStreamLabels } from "@cards/core";
import type { CardSpec } from "@cards/core";
import type { MountCardOptions, MountDeckOptions } from "@cards/vanilla";
import {
  attachMapCooperativeZoom,
  mountExtendedCard,
  mountMediaCard,
  mountStreamCard,
  mountTableCard,
} from "@cards/vanilla/extended";

export type DemoCardMounter = NonNullable<MountDeckOptions["mountCard"]>;

export function mountDemoCard(target: HTMLElement, spec: CardSpec, options: MountCardOptions) {
  if (spec.type === "map" && spec.slots?.["map-canvas"] === "demo-map") {
    return mountExtendedCard(target, spec, {
      ...options,
      slots: {
        ...options.slots,
        "demo-map": (slotHost) => {
          const diagram = document.createElement("img");
          diagram.className = "docs-map-diagram";
          diagram.src = "/plates/route-diagram.svg";
          diagram.alt = options.locale === "es" ? "Diagrama de la ruta simulada" : "Simulated route diagram";
          let scale = 1;
          slotHost.append(diagram);
          const zoom = attachMapCooperativeZoom(slotHost, {
            locale: options.locale ?? options.fallbackLocale,
            onWheelZoom: (event) => {
              const step = event.deltaY < 0 ? 0.15 : -0.15;
              scale = Math.min(2.5, Math.max(1, Number((scale + step).toFixed(2))));
              diagram.style.setProperty("--docs-map-zoom", String(scale));
            },
          });
          return () => {
            zoom.destroy();
            diagram.remove();
          };
        },
      },
    });
  }

  if (spec.type === "table") {
    const status = document.createElement("p");
    status.className = "cards-prose docs-ledger-status";
    status.setAttribute("role", "status");
    const handle = mountTableCard(target, spec, {
      ...options,
      onBulkAction: (actionId, ids) => {
        const count = ids.length;
        if (actionId === "review") {
          status.textContent = options.locale === "es"
            ? count === 1 ? "1 asiento revisado" : `${count} asientos revisados`
            : count === 1 ? "1 entry reviewed" : `${count} entries reviewed`;
        }
        options.onAction?.({ type: "card-action", cardId: spec.id, actionId });
      },
    });
    handle.element.querySelector(".cards-table__frame")?.after(status);
    return handle;
  }

  if (spec.type === "media") {
    const playing = new Set(spec.items.filter((item) => item.playbackState === "playing").map((item) => item.id));
    const handle = mountMediaCard(target, spec, {
      ...options,
      onPlayToggle: (item) => {
        if (playing.delete(item.id)) {
          handle.setPlaybackState(item.id, "idle");
        } else {
          playing.add(item.id);
          handle.setPlaybackState(item.id, "playing");
        }
      },
    });
    return handle;
  }

  if (spec.type === "stream") {
    const labels = getStreamLabels(options.locale ?? options.fallbackLocale);
    const handle = mountStreamCard(target, spec, {
      ...options,
      onSubmit: (value) => {
        const feed = handle.element.querySelector<HTMLElement>(".cards-stream__feed");
        if (!feed) return;

        const turn = document.createElement("article");
        turn.className = "cards-stream__turn";
        turn.dataset.cardsRole = "user";
        const heading = document.createElement("header");
        heading.className = "cards-stream__turn-header";
        const role = document.createElement("span");
        role.className = "cards-stream__role";
        role.textContent = labels.user;
        const content = document.createElement("p");
        content.className = "cards-stream__body";
        content.textContent = value;
        heading.append(role);
        turn.append(heading, content);
        feed.append(turn);
        feed.scrollTop = feed.scrollHeight;
      },
    });
    return handle;
  }

  return mountExtendedCard(target, spec, options);
}
