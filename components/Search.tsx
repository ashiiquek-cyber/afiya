"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Lang } from "@/lib/lang";
import type { Hit } from "@/lib/search";

const TEXT = {
  en: {
    open: "Search",
    label: "Search treatments, hospitals, specialists and journeys",
    placeholder: "Search treatments, hospitals, doctors…",
    close: "Close",
    empty: (q: string) => `Nothing found for “${q}”. Try another word, or ask us on WhatsApp.`,
    hint: "Try “knee”, “cardiology”, “Kochi” or “visa”.",
  },
  ar: {
    open: "بحث",
    label: "ابحث في العلاجات والمستشفيات والأخصائيين والرحلات",
    placeholder: "ابحث عن علاج، مستشفى، طبيب…",
    close: "إغلاق",
    empty: (q: string) => `لا توجد نتائج لـ «${q}». جرّب كلمة أخرى، أو اسألنا عبر واتساب.`,
    hint: "جرّب «الركبة» أو «القلب» أو «كوتشي» أو «التأشيرة».",
  },
};

export function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </svg>
  );
}

export function SearchButton({ lang, onOpen, className }: { lang: Lang; onOpen: () => void; className?: string }) {
  return (
    <button type="button" className={className} onClick={onOpen} aria-label={TEXT[lang].open} aria-haspopup="dialog">
      <SearchIcon />
    </button>
  );
}

type Index = { search: (q: string) => Hit[] };

/** The search panel. The index loads on first open; results update as you type. */
export function SearchDialog({ lang, open, onClose }: { lang: Lang; open: boolean; onClose: () => void }) {
  const t = TEXT[lang];
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [index, setIndex] = useState<Index | null>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [mounted, setMounted] = useState(false);
  const listId = useId();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open || index) return;
    let live = true;
    import("@/lib/search").then(({ buildIndex, search }) => {
      if (!live) return;
      const entries = buildIndex(lang);
      setIndex({ search: (q) => search(entries, q) });
    });
    return () => {
      live = false;
    };
  }, [open, index, lang]);

  // A new language needs a new index.
  useEffect(() => setIndex(null), [lang]);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      input.current?.select();
    } else if (!open && d.open) d.close();
  }, [open, mounted]);

  const hits = index && query.trim() ? index.search(query) : [];
  useEffect(() => setActive(0), [query]);

  const go = (hit: Hit) => {
    onClose();
    window.location.assign(hit.href);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (!hits.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % hits.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + hits.length) % hits.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(hits[active]);
    }
  };

  if (!mounted) return null;
  return createPortal(
    <dialog
      ref={dialog}
      className="search"
      lang={lang}
      dir={lang === "ar" ? "rtl" : "ltr"}
      aria-label={t.label}
      data-lenis-prevent
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="search__panel">
        <div className="search__field">
          <SearchIcon />
          <input
            ref={input}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKey}
            placeholder={t.placeholder}
            aria-label={t.label}
            role="combobox"
            aria-expanded={hits.length > 0}
            aria-controls={listId}
            aria-activedescendant={hits.length ? `${listId}-${active}` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" className="search__close l10" onClick={onClose}>
            {t.close}
          </button>
        </div>
        {query.trim() && index && !hits.length ? <p className="search__note">{t.empty(query.trim())}</p> : null}
        {!query.trim() ? <p className="search__note">{t.hint}</p> : null}
        <ul id={listId} role="listbox" className="search__list" aria-label={t.label}>
          {hits.map((h, i) => (
            <li key={h.href + h.title} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
              <a href={h.href} onClick={(e) => (e.preventDefault(), go(h))} onPointerMove={() => setActive(i)}>
                <span className="search__kind l10">{h.kind}</span>
                <span className="search__title">{h.title}</span>
                {h.sub ? <span className="search__sub">{h.sub}</span> : null}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </dialog>,
    document.body,
  );
}
