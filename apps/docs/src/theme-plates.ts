const PLATE_TOKEN_NAMES = [
  "--cards-bg-inset",
  "--cards-bg-surface",
  "--cards-bg-surface-subtle",
  "--cards-border-subtle",
  "--cards-border-default",
  "--cards-border-strong",
  "--cards-accent-bg",
  "--cards-accent-solid",
  "--cards-accent-border",
  "--cards-accent-text",
  "--cards-text-primary",
  "--cards-text-muted",
  "--cards-text-secondary",
  "--cards-status-success",
  "--cards-status-warning",
] as const;

const PLATE_PATH_RE = /(?:^|\/)(plates\/[a-z0-9-]+\.svg)(?:[?#].*)?$/i;

function extractPlatePath(src: string | null): string | null {
  if (!src) {
    return null;
  }
  const match = src.match(PLATE_PATH_RE);
  return match ? `/${match[1]}` : null;
}

function readActiveTokenCss(): string {
  const styles = getComputedStyle(document.documentElement);
  const declarations: string[] = [];
  for (const name of PLATE_TOKEN_NAMES) {
    const val = styles.getPropertyValue(name).trim();
    if (val) {
      declarations.push(`${name}:${val}`);
    }
  }
  return `:root{${declarations.join(";")}}`;
}

function buildThemedSvgBlobUrl(rawSvg: string, tokenCss: string): string | null {
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawSvg, "image/svg+xml");
  const svgEl = doc.documentElement;
  if (!svgEl || svgEl.nodeName.toLowerCase() !== "svg") {
    return null;
  }

  const styleEl = doc.createElementNS("http://www.w3.org/2000/svg", "style");
  styleEl.textContent = tokenCss;
  svgEl.insertBefore(styleEl, svgEl.firstChild);

  const serialized = new XMLSerializer().serializeToString(svgEl);
  const blob = new Blob([serialized], { type: "image/svg+xml" });
  return URL.createObjectURL(blob);
}

export interface ThemePlatesHandle {
  refresh(): void;
  destroy(): void;
}

export function attachThemePlates(): ThemePlatesHandle {
  const svgCache = new Map<string, Promise<string | null>>();
  const activeUrls = new WeakMap<HTMLImageElement, string>();
  let destroyed = false;

  const fetchPlateSvg = (platePath: string): Promise<string | null> => {
    let pending = svgCache.get(platePath);
    if (!pending) {
      pending = fetch(platePath)
        .then((res) => (res.ok ? res.text() : null))
        .catch(() => null);
      svgCache.set(platePath, pending);
    }
    return pending;
  };

  const applyToImage = async (img: HTMLImageElement, tokenCss: string): Promise<void> => {
    const platePath =
      img.getAttribute("data-cards-plate-src") ??
      extractPlatePath(img.getAttribute("src"));
    if (!platePath) {
      return;
    }

    if (!img.hasAttribute("data-cards-plate-src")) {
      img.setAttribute("data-cards-plate-src", platePath);
    }

    const rawSvg = await fetchPlateSvg(platePath);
    if (destroyed || !rawSvg || !img.isConnected) {
      return;
    }

    const currentPlate = img.getAttribute("data-cards-plate-src");
    if (currentPlate !== platePath) {
      return;
    }

    const nextBlobUrl = buildThemedSvgBlobUrl(rawSvg, tokenCss);
    if (!nextBlobUrl) {
      return;
    }

    const prevUrl = activeUrls.get(img);
    if (prevUrl) {
      URL.revokeObjectURL(prevUrl);
    }
    activeUrls.set(img, nextBlobUrl);
    img.setAttribute("src", nextBlobUrl);
  };

  const refreshAll = (): void => {
    if (destroyed) {
      return;
    }
    const tokenCss = readActiveTokenCss();
    const images = document.querySelectorAll("img");
    for (const img of images) {
      if (
        img.hasAttribute("data-cards-plate-src") ||
        extractPlatePath(img.getAttribute("src"))
      ) {
        void applyToImage(img, tokenCss);
      }
    }
  };

  const themeObserver = new MutationObserver(() => {
    requestAnimationFrame(() => refreshAll());
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-cards-theme", "data-cards-accent"],
  });

  const domObserver = new MutationObserver((mutations) => {
    if (destroyed) {
      return;
    }
    const tokenCss = readActiveTokenCss();
    for (const mutation of mutations) {
      if (mutation.type === "attributes" && mutation.target instanceof HTMLImageElement) {
        const img = mutation.target;
        const src = img.getAttribute("src");
        if (src && !src.startsWith("blob:") && extractPlatePath(src)) {
          img.setAttribute("data-cards-plate-src", extractPlatePath(src)!);
          void applyToImage(img, tokenCss);
        }
        continue;
      }

      for (const node of mutation.addedNodes) {
        if (!(node instanceof Element)) {
          continue;
        }
        if (node instanceof HTMLImageElement) {
          if (node.hasAttribute("data-cards-plate-src") || extractPlatePath(node.getAttribute("src"))) {
            void applyToImage(node, tokenCss);
          }
        } else {
          for (const img of node.querySelectorAll("img")) {
            if (img.hasAttribute("data-cards-plate-src") || extractPlatePath(img.getAttribute("src"))) {
              void applyToImage(img, tokenCss);
            }
          }
        }
      }
    }
  });
  domObserver.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["src"],
  });

  refreshAll();

  return {
    refresh: refreshAll,
    destroy() {
      destroyed = true;
      themeObserver.disconnect();
      domObserver.disconnect();
      for (const img of document.querySelectorAll("img[data-cards-plate-src]")) {
        const url = activeUrls.get(img as HTMLImageElement);
        if (url) {
          URL.revokeObjectURL(url);
          activeUrls.delete(img as HTMLImageElement);
        }
      }
    },
  };
}
