import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { normalizeSearchText } from '@/utils/searchWorks';
import './glassFilterDropdown.css';

export interface GlassDropdownOption {
  value: string;
  label: string;
  meta?: string;
}

interface GlassFilterDropdownProps {
  label: string;
  value: string;
  options: GlassDropdownOption[];
  allLabel: string;
  searchPlaceholder?: string;
  onChange: (value: string) => void;
  testId?: string;
}

/**
 * Custom translucent obsidian/cyan/champagne-gold popover menu replacing ugly
 * native OS `<select>` white dropdowns and scrollbars on the Globe filter bar.
 */
export const GlassFilterDropdown: React.FC<GlassFilterDropdownProps> = ({
  label,
  value,
  options,
  allLabel,
  searchPlaceholder = 'Filtrar…',
  onChange,
  testId,
}) => {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const wrapRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const isSet = value !== 'ALL';
  const currentOption = useMemo(() => options.find((o) => o.value === value), [options, value]);
  const displayLabel = isSet ? (currentOption?.label ?? value) : label;

  const filtered = useMemo(() => {
    const nq = normalizeSearchText(q);
    if (!nq) return options;
    return options.filter((o) => normalizeSearchText(`${o.label} ${o.meta ?? ''}`).includes(nq));
  }, [options, q]);

  useEffect(() => {
    if (!open) {
      setQ('');
      return;
    }
    if (options.length > 10) {
      window.setTimeout(() => searchRef.current?.focus(), 40);
    }
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [open, options.length]);

  return (
    <div ref={wrapRef} className="hq-gdd-wrap" data-gdd={testId}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`hq-gdd-trigger ${isSet ? 'is-set' : ''} ${open ? 'is-open' : ''}`}
      >
        <span className="hq-gdd-label">{displayLabel}</span>
        <ChevronDown size={11} className="hq-gdd-chev" />
      </button>

      {open && (
        <div className="hq-gdd-menu" role="listbox" aria-label={label}>
          <div className="hq-gdd-rim" aria-hidden="true" />
          {options.length > 10 && (
            <div className="hq-gdd-search">
              <Search size={11} className="text-[#8ccaff]/75 shrink-0" />
              <input
                ref={searchRef}
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={searchPlaceholder}
                className="hq-gdd-input"
              />
              {q && (
                <button type="button" className="hq-gdd-clear" onClick={() => setQ('')} aria-label="Clear">
                  <X size={11} />
                </button>
              )}
            </div>
          )}

          <div className="hq-gdd-list">
            <button
              type="button"
              role="option"
              aria-selected={value === 'ALL'}
              className={`hq-gdd-item ${value === 'ALL' ? 'is-active' : ''}`}
              onClick={() => { onChange('ALL'); setOpen(false); }}
            >
              <span>{allLabel}</span>
              {value === 'ALL' && <Check size={12} className="text-[#f2d084]" />}
            </button>

            {filtered.map((opt) => {
              const active = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={active}
                  className={`hq-gdd-item ${active ? 'is-active' : ''}`}
                  onClick={() => { onChange(opt.value); setOpen(false); }}
                >
                  <span className="truncate">{opt.label}</span>
                  <span className="hq-gdd-right">
                    {opt.meta && <small>{opt.meta}</small>}
                    {active && <Check size={12} className="text-[#f2d084]" />}
                  </span>
                </button>
              );
            })}

            {filtered.length === 0 && (
              <div className="hq-gdd-empty">—</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
