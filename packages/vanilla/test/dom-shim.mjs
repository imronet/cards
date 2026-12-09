function parseSimpleSelector(part) {
  let remaining = part.trim();
  let tag = null;
  const classes = [];
  const attrs = [];

  const tagMatch = remaining.match(/^[a-zA-Z][a-zA-Z0-9-]*/);
  if (tagMatch) {
    tag = tagMatch[0].toLowerCase();
    remaining = remaining.slice(tagMatch[0].length);
  }

  while (remaining.length > 0) {
    if (remaining.startsWith(".")) {
      const m = remaining.match(/^\.([a-zA-Z0-9_-]+)/);
      if (!m) break;
      classes.push(m[1]);
      remaining = remaining.slice(m[0].length);
    } else if (remaining.startsWith("[")) {
      const m = remaining.match(/^\[([a-zA-Z0-9_-]+)(?:=["']?([^"'\]]*)["']?)?\]/);
      if (!m) break;
      attrs.push({ name: m[1], value: m[2] });
      remaining = remaining.slice(m[0].length);
    } else {
      break;
    }
  }

  return { tag, classes, attrs };
}

function matchesSimple(el, parsed) {
  if (parsed.tag && el.tagName.toLowerCase() !== parsed.tag) {
    return false;
  }
  for (const cls of parsed.classes) {
    if (!el.classList.contains(cls)) {
      return false;
    }
  }
  for (const attr of parsed.attrs) {
    if (!el.hasAttribute(attr.name)) {
      return false;
    }
    if (attr.value !== undefined && el.getAttribute(attr.name) !== attr.value) {
      return false;
    }
  }
  return true;
}

class MockClassList {
  constructor(el) {
    this._el = el;
  }
  _tokens() {
    return this._el.className
      .split(/\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  contains(token) {
    return this._tokens().includes(token);
  }
  add(...tokens) {
    const set = new Set(this._tokens());
    for (const t of tokens) {
      if (t) set.add(t);
    }
    this._el.className = Array.from(set).join(" ");
  }
  remove(...tokens) {
    const removeSet = new Set(tokens);
    this._el.className = this._tokens()
      .filter((t) => !removeSet.has(t))
      .join(" ");
  }
  toggle(token, force) {
    const has = this.contains(token);
    const next = force !== undefined ? Boolean(force) : !has;
    if (next) this.add(token);
    else this.remove(token);
    return next;
  }
}

class MockStyle {
  constructor() {
    this._props = new Map();
  }
  setProperty(name, value) {
    this._props.set(name, String(value));
  }
  getPropertyValue(name) {
    return this._props.get(name) ?? "";
  }
}

export class MockElement {
  constructor(tagName, ownerDocument, namespaceURI = "http://www.w3.org/1999/xhtml") {
    this.tagName =
      namespaceURI === "http://www.w3.org/1999/xhtml"
        ? tagName.toUpperCase()
        : tagName;
    this.namespaceURI = namespaceURI;
    this.ownerDocument = ownerDocument;
    this.attributes = new Map();
    this.children = [];
    this.parentNode = null;
    this.style = new MockStyle();
    this.classList = new MockClassList(this);
    this._textContent = "";
    this._listeners = new Map();
    this.inert = false;
    this.disabled = false;
    this.tabIndex = 0;
    this.value = "";
    this.placeholder = "";
    this.type = "";
    this.id = "";
    this.clientHeight = 0;
    this.offsetHeight = 0;
    this._lastScrollIntoView = null;
  }

  focus() {
    if (this.ownerDocument) {
      this.ownerDocument.activeElement = this;
    }
  }

  contains(node) {
    let cur = node;
    while (cur) {
      if (cur === this) {
        return true;
      }
      cur = cur.parentNode;
    }
    return false;
  }

  scrollIntoView(opts) {
    this._lastScrollIntoView = opts ?? true;
  }

  getBoundingClientRect() {
    const h = this.offsetHeight || this.clientHeight || 0;
    return { top: 0, left: 0, right: 0, bottom: h, width: 0, height: h };
  }

  cloneNode(deep = false) {
    const copy = new MockElement(this.tagName, this.ownerDocument, this.namespaceURI);
    for (const [k, v] of this.attributes) {
      copy.setAttribute(k, v);
    }
    copy.inert = this.inert;
    copy.disabled = this.disabled;
    copy.tabIndex = this.tabIndex;
    copy.value = this.value;
    copy.placeholder = this.placeholder;
    copy.type = this.type;
    if (this.children.length === 0) {
      copy._textContent = this._textContent;
    } else if (deep) {
      for (const child of this.children) {
        copy.appendChild(child.cloneNode(true));
      }
    }
    return copy;
  }

  get className() {
    return this.attributes.get("class") ?? "";
  }

  set className(val) {
    const str = String(val);
    if (str.length === 0) {
      this.attributes.delete("class");
    } else {
      this.attributes.set("class", str);
    }
  }

  get textContent() {
    if (this.children.length === 0) {
      return this._textContent;
    }
    return this.children.map((c) => c.textContent).join("");
  }

  set textContent(val) {
    this.children = [];
    this._textContent = val == null ? "" : String(val);
  }

  setAttribute(name, value) {
    const str = String(value);
    if (name === "class") {
      this.className = str;
      return;
    }
    if (name === "id") {
      this.id = str;
    }
    this.attributes.set(name, str);
  }

  getAttribute(name) {
    if (name === "class") {
      return this.attributes.get("class") ?? null;
    }
    return this.attributes.has(name) ? this.attributes.get(name) : null;
  }

  hasAttribute(name) {
    return this.attributes.has(name);
  }

  removeAttribute(name) {
    this.attributes.delete(name);
  }

  appendChild(node) {
    if (node.parentNode && node.parentNode !== this) {
      node.parentNode.removeChild(node);
    }
    node.parentNode = this;
    this.children.push(node);
    return node;
  }

  removeChild(node) {
    const idx = this.children.indexOf(node);
    if (idx >= 0) {
      this.children.splice(idx, 1);
      node.parentNode = null;
    }
    return node;
  }

  replaceChild(next, current) {
    const idx = this.children.indexOf(current);
    if (idx === -1) {
      throw new Error("Node to replace is not a child of this parent.");
    }
    if (next.parentNode) {
      next.parentNode.removeChild(next);
    }
    current.parentNode = null;
    next.parentNode = this;
    this.children[idx] = next;
    return current;
  }

  replaceChildren(...nodes) {
    for (const child of this.children) {
      child.parentNode = null;
    }
    this.children = [];
    for (const node of nodes) {
      this.appendChild(node);
    }
  }

  addEventListener(type, listener) {
    let set = this._listeners.get(type);
    if (!set) {
      set = new Set();
      this._listeners.set(type, set);
    }
    set.add(listener);
  }

  removeEventListener(type, listener) {
    const set = this._listeners.get(type);
    if (set) {
      set.delete(listener);
      if (set.size === 0) {
        this._listeners.delete(type);
      }
    }
  }

  dispatchEvent(event) {
    const ev =
      typeof event === "string"
        ? { type: event, target: this, preventDefault() {} }
        : { preventDefault() {}, target: this, ...event };
    const set = this._listeners.get(ev.type);
    if (set) {
      for (const fn of [...set]) {
        fn(ev);
      }
    }
    return true;
  }

  click() {
    if (this.disabled) {
      return;
    }
    this.dispatchEvent({ type: "click", target: this });
  }

  listenerCount() {
    let total = 0;
    for (const set of this._listeners.values()) {
      total += set.size;
    }
    return total;
  }

  totalListenerCount() {
    let total = this.listenerCount();
    for (const child of this.children) {
      total += child.totalListenerCount();
    }
    return total;
  }

  querySelectorAll(selector) {
    const parts = selector
      .trim()
      .split(/\s+/)
      .map(parseSimpleSelector);
    const results = [];

    const walk = (node, ancestors) => {
      for (const child of node.children) {
        if (matchesChain(child, ancestors, parts)) {
          results.push(child);
        }
        walk(child, [...ancestors, child]);
      }
    };

    const matchesChain = (node, ancestors, chain) => {
      const last = chain[chain.length - 1];
      if (!last || !matchesSimple(node, last)) {
        return false;
      }
      if (chain.length === 1) {
        return true;
      }
      let chainIdx = chain.length - 2;
      for (let i = ancestors.length - 1; i >= 0 && chainIdx >= 0; i -= 1) {
        if (matchesSimple(ancestors[i], chain[chainIdx])) {
          chainIdx -= 1;
        }
      }
      return chainIdx < 0;
    };

    walk(this, [this]);
    return results;
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] ?? null;
  }
}

export function createMockDocument() {
  const listeners = new Map();
  const doc = {
    activeElement: null,
    createElement(tagName) {
      return new MockElement(tagName, doc);
    },
    createElementNS(namespaceURI, tagName) {
      return new MockElement(tagName, doc, namespaceURI);
    },
    addEventListener(type, listener) {
      let set = listeners.get(type);
      if (!set) {
        set = new Set();
        listeners.set(type, set);
      }
      set.add(listener);
    },
    removeEventListener(type, listener) {
      const set = listeners.get(type);
      if (set) {
        set.delete(listener);
        if (set.size === 0) {
          listeners.delete(type);
        }
      }
    },
    dispatchEvent(event) {
      const ev =
        typeof event === "string"
          ? { type: event, target: doc, preventDefault() {} }
          : { preventDefault() {}, target: doc, ...event };
      const set = listeners.get(ev.type);
      if (set) {
        for (const fn of [...set]) {
          fn(ev);
        }
      }
      return true;
    },
    listenerCount() {
      let total = 0;
      for (const set of listeners.values()) {
        total += set.size;
      }
      return total;
    },
  };
  doc.documentElement = new MockElement("html", doc);
  doc.body = new MockElement("body", doc);
  doc.documentElement.appendChild(doc.body);
  return doc;
}
