import React, { useEffect, useRef, useState } from 'react';
import { ArrowDownToLine, ArrowRight, ArrowUpRight, Bell, Bike, Bookmark, CalendarDays, Car, Check, CheckCheck, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, CookingPot, Copy, Download, ExternalLink, Footprints, Heart, Home, Info, Leaf, LoaderCircle, MapPin, Menu, MessageCircle, Plus, Search, Send, Settings2, ShieldCheck, Sparkles, Sprout, Sun, TrainFront, Trash2, Users, Volume2, Wind, X } from 'lucide-react';
import { SOURCES } from '../../shared/airkind.js';

const icons = { arrow: ArrowRight, arrowUp: ArrowUpRight, bell: Bell, bike: Bike, bookmark: Bookmark, calendar: CalendarDays, car: Car, check: Check, checks: CheckCheck, chevron: ChevronDown, left: ChevronLeft, right: ChevronRight, help: CircleHelp, clock: Clock3, cooking: CookingPot, copy: Copy, download: Download, external: ExternalLink, footprints: Footprints, heart: Heart, home: Home, info: Info, leaf: Leaf, loader: LoaderCircle, location: MapPin, menu: Menu, message: MessageCircle, plus: Plus, search: Search, send: Send, settings: Settings2, shield: ShieldCheck, sparkles: Sparkles, sprout: Sprout, sun: Sun, train: TrainFront, trash: Trash2, users: Users, wind: Wind, x: X };
export function Icon({ name, size = 20, strokeWidth = 1.7, ...props }) {
  const Component = icons[name] || Leaf;
  return <Component size={size} strokeWidth={strokeWidth} aria-hidden="true" {...props} />;
}

export function Brand({ small = false }) {
  return <span className={`brand ${small ? 'brand-small' : ''}`}>
    <svg className="brand-mark" width="35" height="37" viewBox="0 0 35 37" fill="none" aria-hidden="true">
      <path d="M7.5 29.5C4 15 16.7 7 29 7c1.7 12.2-3.7 24.9-15.4 24.4" fill="currentColor" />
      <path d="M8 31c.7-8.8 7.1-14.7 15.5-18.3" stroke="var(--brand-cutout, #fff)" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M5 14C2.6 10.7 3.7 5.8 6 3c4 2.7 5.6 7.3 3.2 11" fill="currentColor" opacity=".65" />
    </svg>
    <span className="brand-word">airkind<span className="brand-period">.</span></span>
  </span>;
}

export function IconTile({ name, tone = 'sage', size = 'normal', ...props }) {
  return <span className={`icon-tile ${tone} ${size}`} {...props}><Icon name={name} size={size === 'large' ? 29 : 22} /></span>;
}

export function Button({ children, icon, endIcon, variant = 'primary', className = '', ...props }) {
  return <button className={`button button-${variant} ${className}`} {...props}>{icon && <Icon name={icon} size={17} />}<span>{children}</span>{endIcon && <Icon name={endIcon} size={17} />}</button>;
}

export function SourceLinks({ ids = [] }) {
  if (!ids.length) return null;
  return <div className="source-links">{[...new Set(ids)].map(id => SOURCES[id] && <a key={id} href={SOURCES[id].url} target="_blank" rel="noreferrer">{SOURCES[id].name}{SOURCES[id].citation ? ` [${SOURCES[id].citation}]` : ''}<Icon name="external" size={11} /></a>)}</div>;
}

export function Modal({ title, eyebrow, children, onClose, className = '' }) {
  const ref = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = setTimeout(() => ref.current?.querySelector('button, input, select, textarea, [tabindex="0"]')?.focus(), 30);
    function keydown(event) {
      if (event.key === 'Escape') onCloseRef.current();
      if (event.key !== 'Tab') return;
      const nodes = [...(ref.current?.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]') || [])].filter(el => el.offsetParent !== null);
      if (!nodes.length) return;
      const first = nodes[0], last = nodes.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    document.addEventListener('keydown', keydown);
    return () => { clearTimeout(timer); document.body.style.overflow = previousOverflow; document.removeEventListener('keydown', keydown); previous?.focus(); };
  }, []);
  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <section ref={ref} role="dialog" aria-modal="true" aria-labelledby="modal-title" className={`modal ${className}`}>
      <header className="modal-heading"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2 id="modal-title">{title}</h2></div><button className="icon-button modal-close" onClick={onClose} aria-label="Close dialog"><Icon name="x" /></button></header>
      {children}
    </section>
  </div>;
}

export function Toast({ message, onClose }) {
  if (!message) return null;
  return <div className="toast" role="status"><span className="toast-icon"><Icon name="check" size={17} /></span><span>{message}</span><button onClick={onClose} aria-label="Dismiss notification"><Icon name="x" size={16} /></button></div>;
}

export function RichText({ text }) {
  const inline = str => str.split(/(\*\*.*?\*\*)/g).map((part, i) => part.startsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : part);
  return <div className="rich-text">{text.split('\n').filter(Boolean).map((line, i) => line.startsWith('- ') ? <div className="rich-bullet" key={i}><span>•</span><div>{inline(line.slice(2))}</div></div> : <p key={i}>{inline(line)}</p>)}</div>;
}

export function useStoredState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try { const stored = localStorage.getItem(key); return stored ? JSON.parse(stored) : (typeof initialValue === 'function' ? initialValue() : initialValue); }
    catch { return typeof initialValue === 'function' ? initialValue() : initialValue; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* A private browser can disable storage; the session still works. */ } }, [key, value]);
  return [value, setValue];
}

export function downloadText(name, content) {
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = name; document.body.appendChild(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
