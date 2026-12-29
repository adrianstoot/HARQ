import type { Language } from '@/types/harq';
import { getLanguagePack, translatePhrase } from '@/data/translations';

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'SVG',
  'CANVAS',
  'CODE',
  'PRE',
  'TEXTAREA',
]);

const ATTRS = ['placeholder', 'title', 'aria-label'] as const;

const origTextMap = new WeakMap<Text, string>();
const lastWrittenText = new WeakMap<Text, string>();
const origAttrMap = new WeakMap<Element, Partial<Record<(typeof ATTRS)[number], string>>>();
const lastWrittenAttr = new WeakMap<Element, Partial<Record<(typeof ATTRS)[number], string>>>();

let activeLang: Language = 'es';
let observer: MutationObserver | null = null;
let rafId = 0;
let isApplying = false;

function shouldSkipElement(el: Element | null): boolean {
  let cur: Element | null = el;
  while (cur) {
    if (SKIP_TAGS.has(cur.tagName)) return true;
    if (cur.hasAttribute('data-no-i18n') || cur.getAttribute('translate') === 'no') return true;
    if (cur.classList.contains('hq-lang-list')) return true;
    cur = cur.parentElement;
  }
  return false;
}

function isIgnorableValue(s: string): boolean {
  const t = s.trim();
  if (t.length < 2) return true;
  // Pure numbers, coordinates, symbols, or punctuation
  if (/^[\d\s.,:%°+\-–—/×()#@[\]|•·←→‹›«»]+$/.test(t)) return true;
  // Brand acronyms, file formats, technical badges, and native language autonyms
  if (
    /^(HARQ|HARTE|UNI|UNESCO|DOCOMOMO|PRITZKER|GLB|OBJ|STL|USDZ|3D|2D|360°|ES|EN|FR|PT|DE|AR|ZH|ON|OFF|FPS|LOD|CAD|BIM|Español|English|Français|Português|Deutsch|العربية|中文)$/i.test(
      t,
    )
  ) {
    return true;
  }
  // Source strings in HARQ are written in Latin script (Spanish/English); skip non-Latin already-translated text
  return !/[A-Za-zÀ-ÿ]/.test(t);
}

function applyToTextNode(node: Text, lang: Language) {
  const parent = node.parentElement;
  if (!parent || shouldSkipElement(parent)) return;

  const current = node.nodeValue ?? '';
  const prevWritten = lastWrittenText.get(node);

  // Determine the pristine source string currently owned by React:
  // - If we never wrote this node, or React replaced it since our last write, `current` is the fresh source.
  // - If `current === prevWritten`, the node still holds our previous translation, so `origTextMap` has the source.
  let source: string;
  if (prevWritten !== undefined && current === prevWritten) {
    source = origTextMap.get(node) ?? current;
  } else {
    source = current;
    if (prevWritten !== undefined) {
      lastWrittenText.delete(node);
      origTextMap.delete(node);
    }
  }

  if (lang === 'es') {
    if (prevWritten !== undefined && current === prevWritten && current !== source) {
      node.nodeValue = source;
    }
    lastWrittenText.delete(node);
    origTextMap.delete(node);
    return;
  }

  if (isIgnorableValue(source)) {
    if (prevWritten !== undefined && current === prevWritten && current !== source) {
      node.nodeValue = source;
      lastWrittenText.delete(node);
      origTextMap.delete(node);
    }
    return;
  }

  const translated = translatePhrase(source, lang);
  if (translated !== source) {
    origTextMap.set(node, source);
    if (node.nodeValue !== translated) {
      node.nodeValue = translated;
    }
    lastWrittenText.set(node, translated);
  } else if (prevWritten !== undefined && current === prevWritten && current !== source) {
    // Switching e.g. FR -> EN where the React-owned source string is already English
    node.nodeValue = source;
    lastWrittenText.delete(node);
    origTextMap.delete(node);
  }
}

function applyToAttributes(el: Element, lang: Language) {
  if (shouldSkipElement(el)) return;
  let origs = origAttrMap.get(el);
  let lastW = lastWrittenAttr.get(el);

  for (const attr of ATTRS) {
    const curVal = el.getAttribute(attr);
    if (curVal === null) continue;

    const prevW = lastW?.[attr];
    let source: string;
    if (prevW !== undefined && curVal === prevW) {
      source = origs?.[attr] ?? curVal;
    } else {
      source = curVal;
      if (lastW && attr in lastW) delete lastW[attr];
      if (origs && attr in origs) delete origs[attr];
    }

    if (lang === 'es') {
      if (prevW !== undefined && curVal === prevW && curVal !== source) {
        el.setAttribute(attr, source);
      }
      if (lastW) delete lastW[attr];
      if (origs) delete origs[attr];
      continue;
    }

    if (isIgnorableValue(source)) continue;
    const translated = translatePhrase(source, lang);
    if (translated !== source) {
      if (!origs) { origs = {}; origAttrMap.set(el, origs); }
      origs[attr] = source;
      if (curVal !== translated) el.setAttribute(attr, translated);
      if (!lastW) { lastW = {}; lastWrittenAttr.set(el, lastW); }
      lastW[attr] = translated;
    } else if (prevW !== undefined && curVal === prevW && curVal !== source) {
      el.setAttribute(attr, source);
      if (lastW) delete lastW[attr];
      if (origs) delete origs[attr];
    }
  }
}

function walkSubtree(root: Node, lang: Language) {
  if (root.nodeType === Node.TEXT_NODE) {
    applyToTextNode(root as Text, lang);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  const el = root as Element;
  if (shouldSkipElement(el)) return;

  applyToAttributes(el, lang);

  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n: Node | null = walker.nextNode();
  while (n) {
    if (n.nodeType === Node.TEXT_NODE) {
      applyToTextNode(n as Text, lang);
    } else if (n.nodeType === Node.ELEMENT_NODE) {
      applyToAttributes(n as Element, lang);
    }
    n = walker.nextNode();
  }
}

function schedulePass() {
  if (rafId) return;
  rafId = window.requestAnimationFrame(() => {
    rafId = 0;
    const host = document.body;
    if (!host) return;
    if (activeLang !== 'es' && !getLanguagePack(activeLang)) return;
    isApplying = true;
    try {
      walkSubtree(host, activeLang);
    } finally {
      isApplying = false;
    }
  });
}

function ensureObserver() {
  if (observer) return;
  const host = document.body;
  if (!host) return;
  observer = new MutationObserver(() => {
    if (isApplying) return;
    if (activeLang === 'es') return;
    schedulePass();
  });
  observer.observe(host, {
    subtree: true,
    childList: true,
    characterData: true,
  });
}

/** Activates or updates full-DOM i18n translation using the loaded offline language pack. */
export function syncDomLanguage(lang: Language) {
  activeLang = lang;
  ensureObserver();
  schedulePass();
}

export function disposeDomLanguage() {
  if (rafId) {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }
  observer?.disconnect();
  observer = null;
}
