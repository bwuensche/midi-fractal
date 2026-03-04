import * as Tone from 'tone';
import type { InstrumentType } from '../types';
import { INSTRUMENT_METADATA } from '../data/instrument-metadata';
import type { InstrumentMeta } from '../data/instrument-metadata';
import { createInstrument, isDrumKit } from '../audio/instruments';
import { SampleManager } from '../audio/sample-manager';

// ── Constants ────────────────────────────────────────────────────

const ALL_INSTRUMENTS: InstrumentType[] = [
  'piano', 'strings', 'bass', 'synth', 'drums',
  'organ', 'bells', 'pluck', 'pad', 'lead',
  'brass', 'woodwind', 'marimba', 'harp',
  'guitar', 'sitar', 'kalimba',
  'cello', 'flute', 'choir', 'subbass', 'wobble',
  'timpani', 'tabla', 'vibraphone', 'clavinet',
  'harpsichord', 'steelpan', 'noise', 'accordion',
  'glockenspiel', 'rain', 'wind', 'ocean',
  'musicbox', 'rhodes', 'supersaw', 'didgeridoo',
];

type Category = InstrumentMeta['category'];

const CATEGORY_ORDER: Category[] = [
  'keys', 'strings', 'bass', 'synth', 'percussion', 'wind', 'vocal', 'world', 'nature',
];

const CATEGORY_LABELS: Record<Category, string> = {
  keys: 'Keys', strings: 'Strings', bass: 'Bass', synth: 'Synth',
  percussion: 'Percussion', wind: 'Wind', vocal: 'Vocal', world: 'World', nature: 'Nature',
};

const CATEGORY_ICONS: Record<Category, string> = {
  keys: 'M3 20h2v-8h2v8h2v-8h2v8h2v-8h2v8h2V8H3z',
  strings: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 4c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zm0 12c-2.76 0-5-2.24-5-5h2c0 1.66 1.34 3 3 3s3-1.34 3-3h2c0 2.76-2.24 5-5 5z',
  bass: 'M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 14c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6z',
  synth: 'M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM8 20H4v-4h4v4zm0-6H4v-4h4v4zm6 6h-4v-4h4v4zm0-6h-4v-4h4v4zm6 6h-4v-4h4v4zm0-6h-4v-4h4v4z',
  percussion: 'M12 2L2 7v10l10 5 10-5V7L12 2z',
  wind: 'M14.5 17c0 1.65-1.35 3-3 3s-3-1.35-3-3h2c0 .55.45 1 1 1s1-.45 1-1-.45-1-1-1H2v-2h9.5c1.65 0 3 1.35 3 3zM19 6.5C19 4.57 17.43 3 15.5 3S12 4.57 12 6.5h2c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5S16.33 8 15.5 8H2v2h13.5c2.93 0 5.5-2.57 3.5-3.5zM18 11H2v2h16c1.1 0 2-.9 2-2z',
  vocal: 'M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15c-.08-.49-.49-.85-.98-.85-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z',
  world: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z',
  nature: 'M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66L7 18h2l3-3c1-1 4-2 6-2 0 0-1-4-6-6zm-3.5 7.5L12 17h-2l-.75 2.14C10.48 16.33 12.27 12.5 17 10.5c-1.5 1-4 3-3.5 5.5z',
};

const RECENT_KEY = 'midi-fractal-recent-instruments';
const MAX_RECENT = 5;

// ── localStorage helpers ─────────────────────────────────────────

function getRecentInstruments(): InstrumentType[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return parsed.filter(t => ALL_INSTRUMENTS.includes(t as InstrumentType)) as InstrumentType[];
  } catch { return []; }
}

function pushRecentInstrument(type: InstrumentType): void {
  const recent = getRecentInstruments().filter(t => t !== type);
  recent.unshift(type);
  localStorage.setItem(RECENT_KEY, JSON.stringify(recent.slice(0, MAX_RECENT)));
}

// ── Collect all unique moods and genres ───────────────────────────

function collectAllTags(): { moods: string[]; genres: string[] } {
  const moodSet = new Set<string>();
  const genreSet = new Set<string>();
  for (const inst of ALL_INSTRUMENTS) {
    const meta = INSTRUMENT_METADATA[inst];
    meta.moods.forEach(m => moodSet.add(m));
    meta.genres.forEach(g => genreSet.add(g));
  }
  return {
    moods: [...moodSet].sort(),
    genres: [...genreSet].sort(),
  };
}

// ── Styles ───────────────────────────────────────────────────────

let stylesInjected = false;

function injectStyles(): void {
  if (stylesInjected) return;
  stylesInjected = true;

  const style = document.createElement('style');
  style.textContent = `
    /* ── Overlay & Modal ────────────────────────── */
    .icm-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.82);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      z-index: 10000;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: icm-fade-in 0.25s ease-out;
    }
    @keyframes icm-fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .icm-modal {
      background: linear-gradient(165deg, rgba(18, 16, 12, 0.97) 0%, rgba(12, 10, 8, 0.98) 100%);
      border: 1px solid rgba(212, 178, 78, 0.22);
      border-radius: 20px;
      max-width: 880px;
      max-height: 88vh;
      width: 94vw;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow:
        0 40px 100px rgba(0, 0, 0, 0.7),
        0 0 1px rgba(212, 178, 78, 0.3),
        inset 0 1px 0 rgba(255, 255, 255, 0.04);
      animation: icm-scale-in 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @keyframes icm-scale-in {
      from { transform: scale(0.94) translateY(12px); opacity: 0; }
      to { transform: scale(1) translateY(0); opacity: 1; }
    }

    /* ── Top Bar (search + close) ───────────────── */
    .icm-topbar {
      padding: 20px 24px 0;
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }
    .icm-search-wrap {
      flex: 1;
      position: relative;
      display: flex;
      align-items: center;
    }
    .icm-search-icon {
      position: absolute;
      left: 12px;
      width: 15px;
      height: 15px;
      color: rgba(212, 178, 78, 0.45);
      pointer-events: none;
    }
    .icm-search {
      width: 100%;
      height: 40px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(212, 178, 78, 0.15);
      border-radius: 10px;
      padding: 0 14px 0 36px;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 13px;
      color: rgba(255, 255, 255, 0.9);
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s, background 0.2s;
      letter-spacing: 0.3px;
    }
    .icm-search::placeholder {
      color: rgba(255, 255, 255, 0.25);
      font-style: italic;
    }
    .icm-search:focus {
      border-color: rgba(212, 178, 78, 0.45);
      background: rgba(255, 255, 255, 0.06);
      box-shadow: 0 0 0 3px rgba(212, 178, 78, 0.08);
    }
    .icm-close {
      width: 36px;
      height: 36px;
      background: none;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 9px;
      color: rgba(255, 255, 255, 0.4);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.15s ease;
      flex-shrink: 0;
    }
    .icm-close:hover {
      background: rgba(255, 255, 255, 0.06);
      color: rgba(255, 255, 255, 0.8);
      border-color: rgba(255, 255, 255, 0.15);
    }

    /* ── Category Tabs ──────────────────────────── */
    .icm-tabs-wrap {
      padding: 14px 24px 0;
      flex-shrink: 0;
      position: relative;
    }
    .icm-tabs-wrap::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 24px;
      right: 24px;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(212, 178, 78, 0.12), transparent);
    }
    .icm-tabs {
      display: flex;
      gap: 2px;
      overflow-x: auto;
      scrollbar-width: none;
      -ms-overflow-style: none;
      padding-bottom: 12px;
    }
    .icm-tabs::-webkit-scrollbar { display: none; }
    .icm-tab {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      border-radius: 8px;
      background: transparent;
      border: 1px solid transparent;
      color: rgba(255, 255, 255, 0.4);
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11.5px;
      font-weight: 500;
      letter-spacing: 0.4px;
      cursor: pointer;
      transition: all 0.2s ease;
      white-space: nowrap;
    }
    .icm-tab:hover {
      background: rgba(255, 255, 255, 0.04);
      color: rgba(255, 255, 255, 0.7);
    }
    .icm-tab.icm-tab--active {
      background: rgba(212, 178, 78, 0.1);
      border-color: rgba(212, 178, 78, 0.2);
      color: rgba(212, 178, 78, 0.95);
    }
    .icm-tab-icon {
      width: 14px;
      height: 14px;
      opacity: 0.6;
    }
    .icm-tab--active .icm-tab-icon { opacity: 1; }
    .icm-tab-count {
      font-size: 10px;
      opacity: 0.5;
      font-weight: 400;
    }

    /* ── Tag Filter Row ─────────────────────────── */
    .icm-filters {
      padding: 10px 24px 0;
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      flex-shrink: 0;
    }
    .icm-filter-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 10px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.06);
      color: rgba(255, 255, 255, 0.4);
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 10.5px;
      letter-spacing: 0.3px;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .icm-filter-tag:hover {
      background: rgba(255, 255, 255, 0.06);
      color: rgba(255, 255, 255, 0.65);
      border-color: rgba(255, 255, 255, 0.1);
    }
    .icm-filter-tag.icm-filter--active {
      background: rgba(212, 178, 78, 0.12);
      border-color: rgba(212, 178, 78, 0.25);
      color: rgba(212, 178, 78, 0.9);
    }
    .icm-filter-label {
      font-size: 10px;
      color: rgba(255, 255, 255, 0.25);
      text-transform: uppercase;
      letter-spacing: 1px;
      font-weight: 600;
      margin-right: 4px;
    }

    /* ── Recent Section ─────────────────────────── */
    .icm-recent-bar {
      padding: 10px 24px 0;
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .icm-recent-label {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 10px;
      color: rgba(255, 255, 255, 0.2);
      text-transform: uppercase;
      letter-spacing: 1.2px;
      font-weight: 600;
      flex-shrink: 0;
    }
    .icm-recent-chip {
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      border-radius: 6px;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.06);
      color: rgba(255, 255, 255, 0.5);
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .icm-recent-chip:hover {
      background: rgba(212, 178, 78, 0.08);
      border-color: rgba(212, 178, 78, 0.2);
      color: rgba(212, 178, 78, 0.85);
    }
    .icm-recent-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    /* ── Scrollable Grid Area ───────────────────── */
    .icm-body {
      flex: 1;
      overflow-y: auto;
      padding: 16px 24px 20px;
      scroll-behavior: smooth;
    }
    .icm-body::-webkit-scrollbar { width: 5px; }
    .icm-body::-webkit-scrollbar-track { background: transparent; }
    .icm-body::-webkit-scrollbar-thumb {
      background: rgba(212, 178, 78, 0.2);
      border-radius: 3px;
    }
    .icm-body::-webkit-scrollbar-thumb:hover {
      background: rgba(212, 178, 78, 0.35);
    }
    .icm-section-label {
      font-family: 'Georgia', serif;
      font-size: 11px;
      color: rgba(212, 178, 78, 0.5);
      text-transform: uppercase;
      letter-spacing: 2.5px;
      margin: 20px 0 10px 2px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .icm-section-label:first-child { margin-top: 0; }
    .icm-section-line {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, rgba(212, 178, 78, 0.15), transparent);
    }
    .icm-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(172px, 1fr));
      gap: 10px;
    }
    .icm-empty {
      grid-column: 1 / -1;
      text-align: center;
      padding: 40px 20px;
      color: rgba(255, 255, 255, 0.2);
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 13px;
    }

    /* ── Instrument Card ────────────────────────── */
    .icm-card {
      position: relative;
      background: rgba(255, 255, 255, 0.025);
      border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: 12px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      min-height: 128px;
    }
    .icm-card:hover {
      border-color: rgba(255, 255, 255, 0.12);
      background: rgba(255, 255, 255, 0.04);
      transform: translateY(-2px);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.04);
    }
    .icm-card.icm-selected {
      border-color: rgba(212, 178, 78, 0.5);
      background: rgba(212, 178, 78, 0.06);
      box-shadow: 0 0 24px rgba(212, 178, 78, 0.1), inset 0 0 30px rgba(212, 178, 78, 0.03);
    }
    .icm-card.icm-previewing {
      border-color: var(--card-color, rgba(255,255,255,0.2));
      box-shadow: 0 0 20px color-mix(in srgb, var(--card-color, #fff) 20%, transparent);
    }

    /* Card color accent strip */
    .icm-card-accent {
      height: 3px;
      border-radius: 0;
      opacity: 0.6;
      transition: opacity 0.2s;
    }
    .icm-card:hover .icm-card-accent,
    .icm-card.icm-selected .icm-card-accent { opacity: 1; }

    /* Card inner content */
    .icm-card-inner {
      padding: 12px 14px 10px;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .icm-card-top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 6px;
    }
    .icm-card-name {
      font-family: 'Georgia', serif;
      font-size: 14px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.92);
      letter-spacing: 0.3px;
      line-height: 1.2;
    }
    .icm-card-badges {
      display: flex;
      gap: 4px;
      flex-shrink: 0;
    }
    .icm-hd-badge {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 8px;
      font-weight: 700;
      letter-spacing: 0.8px;
      padding: 2px 5px;
      border-radius: 4px;
      background: linear-gradient(135deg, rgba(212, 178, 78, 0.25), rgba(212, 178, 78, 0.15));
      color: rgba(212, 178, 78, 0.95);
      border: 1px solid rgba(212, 178, 78, 0.3);
      line-height: 1;
    }
    .icm-hd-badge.icm-hd--loading {
      background: rgba(255, 255, 255, 0.05);
      color: rgba(255, 255, 255, 0.3);
      border-color: rgba(255, 255, 255, 0.08);
      animation: icm-shimmer 1.5s ease-in-out infinite;
    }
    @keyframes icm-shimmer {
      0%, 100% { opacity: 0.4; }
      50% { opacity: 1; }
    }
    .icm-card-desc {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      line-height: 1.45;
      color: rgba(255, 255, 255, 0.35);
      flex: 1;
    }
    .icm-card:hover .icm-card-desc { color: rgba(255, 255, 255, 0.45); }

    /* Waveform canvas */
    .icm-card-wave {
      width: 100%;
      height: 28px;
      opacity: 0;
      transition: opacity 0.3s ease;
      margin-top: auto;
    }
    .icm-card.icm-previewing .icm-card-wave { opacity: 1; }

    /* Card footer */
    .icm-card-foot {
      padding: 0 14px 10px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .icm-card-moods {
      display: flex;
      gap: 4px;
      flex: 1;
      overflow: hidden;
    }
    .icm-mood-pip {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 9px;
      color: rgba(255, 255, 255, 0.22);
      letter-spacing: 0.2px;
      white-space: nowrap;
    }
    .icm-card:hover .icm-mood-pip { color: rgba(255, 255, 255, 0.35); }

    /* Selected check */
    .icm-check {
      position: absolute;
      top: 10px;
      right: 10px;
      width: 18px;
      height: 18px;
      border-radius: 50%;
      background: rgba(212, 178, 78, 0.95);
      display: none;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(212, 178, 78, 0.4);
    }
    .icm-selected .icm-check { display: flex; }
    .icm-check svg { width: 10px; height: 10px; }

    /* ── Footer Bar ─────────────────────────────── */
    .icm-footer {
      padding: 14px 24px;
      border-top: 1px solid rgba(255, 255, 255, 0.04);
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-shrink: 0;
      background: rgba(0, 0, 0, 0.2);
    }
    .icm-footer-hint {
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      color: rgba(255, 255, 255, 0.2);
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .icm-kbd {
      display: inline-flex;
      align-items: center;
      padding: 1px 5px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 4px;
      font-size: 10px;
      color: rgba(255, 255, 255, 0.3);
      background: rgba(255, 255, 255, 0.03);
    }
    .icm-confirm-btn {
      padding: 7px 20px;
      border-radius: 8px;
      background: rgba(212, 178, 78, 0.15);
      border: 1px solid rgba(212, 178, 78, 0.3);
      color: rgba(212, 178, 78, 0.9);
      font-family: 'Georgia', serif;
      font-size: 13px;
      letter-spacing: 0.5px;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .icm-confirm-btn:hover {
      background: rgba(212, 178, 78, 0.25);
      border-color: rgba(212, 178, 78, 0.5);
      color: rgba(212, 178, 78, 1);
      box-shadow: 0 4px 16px rgba(212, 178, 78, 0.15);
    }

    /* ── Responsive ──────────────────────────────── */
    @media (max-width: 600px) {
      .icm-modal { max-height: 95vh; border-radius: 16px; }
      .icm-grid { grid-template-columns: repeat(auto-fill, minmax(145px, 1fr)); }
      .icm-topbar, .icm-tabs-wrap, .icm-filters, .icm-recent-bar, .icm-body, .icm-footer {
        padding-left: 16px;
        padding-right: 16px;
      }
    }
  `;
  document.head.appendChild(style);
}

// ── Main Class ───────────────────────────────────────────────────

export class InstrumentCardModal {
  private overlay: HTMLDivElement | null = null;
  private resolve: ((value: InstrumentType | null) => void) | null = null;
  private selectedInstrument: InstrumentType | null = null;
  private cards: Map<InstrumentType, HTMLDivElement> = new Map();
  private activePreviewInstrument: { dispose: () => void } | null = null;
  private activePreviewTimeout: ReturnType<typeof setTimeout> | null = null;
  private previewingType: InstrumentType | null = null;
  private previewAnalyser: Tone.Analyser | null = null;
  private waveAnimFrame: number | null = null;
  private activeCategory: Category | 'all' = 'all';
  private activeFilter: string | null = null;
  private searchQuery = '';
  private bodyEl: HTMLDivElement | null = null;
  private keyHandler: ((e: KeyboardEvent) => void) | null = null;
  private sampleStatusUnsub: (() => void) | null = null;
  private hoverPreviewTimer: ReturnType<typeof setTimeout> | null = null;

  show(currentInstrument: InstrumentType): Promise<InstrumentType | null> {
    injectStyles();
    return new Promise<InstrumentType | null>((resolve) => {
      this.resolve = resolve;
      this.selectedInstrument = currentInstrument;
      this.cards.clear();
      this.activeCategory = 'all';
      this.activeFilter = null;
      this.searchQuery = '';
      this.build(currentInstrument);
    });
  }

  // ── Build ──────────────────────────────────────────────────────

  private build(currentInstrument: InstrumentType): void {
    this.overlay = document.createElement('div');
    this.overlay.className = 'icm-overlay';
    this.overlay.addEventListener('mousedown', (e) => {
      if (e.target === this.overlay) this.close(null);
    });

    const modal = document.createElement('div');
    modal.className = 'icm-modal';

    // ── Top bar: search + close ──
    const topbar = document.createElement('div');
    topbar.className = 'icm-topbar';

    const searchWrap = document.createElement('div');
    searchWrap.className = 'icm-search-wrap';

    const searchIcon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    searchIcon.setAttribute('class', 'icm-search-icon');
    searchIcon.setAttribute('viewBox', '0 0 24 24');
    searchIcon.setAttribute('fill', 'none');
    searchIcon.setAttribute('stroke', 'currentColor');
    searchIcon.setAttribute('stroke-width', '2');
    searchIcon.setAttribute('stroke-linecap', 'round');
    searchIcon.innerHTML = '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>';
    searchWrap.appendChild(searchIcon);

    const search = document.createElement('input');
    search.className = 'icm-search';
    search.type = 'text';
    search.placeholder = 'Search instruments, moods, genres...';
    search.spellcheck = false;
    search.addEventListener('input', () => {
      this.searchQuery = search.value.trim().toLowerCase();
      this.rebuildGrid();
    });
    searchWrap.appendChild(search);
    topbar.appendChild(searchWrap);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'icm-close';
    closeBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
    closeBtn.title = 'Close (Esc)';
    closeBtn.addEventListener('click', () => this.close(null));
    topbar.appendChild(closeBtn);
    modal.appendChild(topbar);

    // ── Category tabs ──
    const tabsWrap = document.createElement('div');
    tabsWrap.className = 'icm-tabs-wrap';
    const tabs = document.createElement('div');
    tabs.className = 'icm-tabs';

    // "All" tab
    const allTab = this.buildTab('all', 'All', ALL_INSTRUMENTS.length);
    tabs.appendChild(allTab);

    for (const cat of CATEGORY_ORDER) {
      const count = ALL_INSTRUMENTS.filter(i => INSTRUMENT_METADATA[i].category === cat).length;
      const tab = this.buildTab(cat, CATEGORY_LABELS[cat], count);
      tabs.appendChild(tab);
    }
    tabsWrap.appendChild(tabs);
    modal.appendChild(tabsWrap);

    // ── Tag filters (mood/genre) ──
    const filters = document.createElement('div');
    filters.className = 'icm-filters';
    filters.id = 'icm-filters';

    const { moods, genres } = collectAllTags();
    // Show a curated subset of popular moods/genres
    const topMoods = moods.slice(0, 8);
    const topGenres = genres.slice(0, 6);

    const moodLabel = document.createElement('span');
    moodLabel.className = 'icm-filter-label';
    moodLabel.textContent = 'Mood';
    filters.appendChild(moodLabel);
    for (const mood of topMoods) {
      filters.appendChild(this.buildFilterTag(mood, 'mood'));
    }

    const genreLabel = document.createElement('span');
    genreLabel.className = 'icm-filter-label';
    genreLabel.textContent = 'Genre';
    genreLabel.style.marginLeft = '6px';
    filters.appendChild(genreLabel);
    for (const genre of topGenres) {
      filters.appendChild(this.buildFilterTag(genre, 'genre'));
    }
    modal.appendChild(filters);

    // ── Recent instruments ──
    const recent = getRecentInstruments();
    if (recent.length > 0) {
      const recentBar = document.createElement('div');
      recentBar.className = 'icm-recent-bar';

      const recentLabel = document.createElement('span');
      recentLabel.className = 'icm-recent-label';
      recentLabel.textContent = 'Recent';
      recentBar.appendChild(recentLabel);

      for (const inst of recent) {
        const meta = INSTRUMENT_METADATA[inst];
        const chip = document.createElement('button');
        chip.className = 'icm-recent-chip';

        const dot = document.createElement('span');
        dot.className = 'icm-recent-dot';
        dot.style.background = meta.color;
        chip.appendChild(dot);

        chip.appendChild(document.createTextNode(meta.name));
        chip.addEventListener('click', () => {
          this.selectCard(inst);
          this.scrollToCard(inst);
        });
        chip.addEventListener('dblclick', () => {
          this.selectCard(inst);
          this.close(inst);
        });
        recentBar.appendChild(chip);
      }
      modal.appendChild(recentBar);
    }

    // ── Scrollable body with instrument grid ──
    this.bodyEl = document.createElement('div');
    this.bodyEl.className = 'icm-body';
    this.rebuildGrid();
    modal.appendChild(this.bodyEl);

    // ── Footer ──
    const footer = document.createElement('div');
    footer.className = 'icm-footer';

    const hint = document.createElement('div');
    hint.className = 'icm-footer-hint';
    hint.innerHTML = `
      <span>Hover to preview</span>
      <span><kbd class="icm-kbd">Enter</kbd> confirm</span>
      <span><kbd class="icm-kbd">Esc</kbd> cancel</span>
      <span>Double-click to select</span>
    `;
    footer.appendChild(hint);

    const confirmBtn = document.createElement('button');
    confirmBtn.className = 'icm-confirm-btn';
    confirmBtn.textContent = 'Select Instrument';
    confirmBtn.addEventListener('click', () => {
      if (this.selectedInstrument) this.close(this.selectedInstrument);
    });
    footer.appendChild(confirmBtn);
    modal.appendChild(footer);

    this.overlay.appendChild(modal);
    document.body.appendChild(this.overlay);

    // Focus search
    requestAnimationFrame(() => search.focus());

    // Keyboard handler
    this.keyHandler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') this.close(null);
      else if (e.key === 'Enter' && this.selectedInstrument) this.close(this.selectedInstrument);
    };
    document.addEventListener('keydown', this.keyHandler);

    // Listen for sample status changes to update HD badges
    this.sampleStatusUnsub = SampleManager.instance.onStatusChange((type, status) => {
      const card = this.cards.get(type);
      if (!card) return;
      this.updateHdBadge(card, type);
    });

    // Scroll to current instrument
    if (currentInstrument) {
      requestAnimationFrame(() => this.scrollToCard(currentInstrument));
    }
  }

  // ── Tab builder ─────────────────────────────────────────────────

  private buildTab(cat: Category | 'all', label: string, count: number): HTMLButtonElement {
    const tab = document.createElement('button');
    tab.className = 'icm-tab' + (cat === this.activeCategory ? ' icm-tab--active' : '');
    tab.dataset.cat = cat;

    if (cat !== 'all' && CATEGORY_ICONS[cat as Category]) {
      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('class', 'icm-tab-icon');
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('fill', 'currentColor');
      icon.innerHTML = `<path d="${CATEGORY_ICONS[cat as Category]}"/>`;
      tab.appendChild(icon);
    }

    tab.appendChild(document.createTextNode(label));

    const countEl = document.createElement('span');
    countEl.className = 'icm-tab-count';
    countEl.textContent = String(count);
    tab.appendChild(countEl);

    tab.addEventListener('click', () => {
      this.activeCategory = cat as Category | 'all';
      // Update tab states
      const allTabs = this.overlay?.querySelectorAll('.icm-tab');
      allTabs?.forEach(t => t.classList.toggle('icm-tab--active', t.getAttribute('data-cat') === cat));
      this.rebuildGrid();
    });

    return tab;
  }

  // ── Filter tag builder ─────────────────────────────────────────

  private buildFilterTag(tag: string, type: 'mood' | 'genre'): HTMLButtonElement {
    const el = document.createElement('button');
    el.className = 'icm-filter-tag';
    el.textContent = tag;
    el.dataset.filterType = type;
    el.dataset.filterValue = tag;

    el.addEventListener('click', () => {
      const key = `${type}:${tag}`;
      if (this.activeFilter === key) {
        this.activeFilter = null;
        el.classList.remove('icm-filter--active');
      } else {
        // Deactivate previous
        this.overlay?.querySelectorAll('.icm-filter--active').forEach(f => f.classList.remove('icm-filter--active'));
        this.activeFilter = key;
        el.classList.add('icm-filter--active');
      }
      this.rebuildGrid();
    });

    return el;
  }

  // ── Grid rebuild ────────────────────────────────────────────────

  private rebuildGrid(): void {
    if (!this.bodyEl) return;
    this.bodyEl.innerHTML = '';
    this.cards.clear();

    const filtered = this.getFilteredInstruments();

    if (filtered.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'icm-empty';
      empty.textContent = 'No instruments match your search';
      this.bodyEl.appendChild(empty);
      return;
    }

    if (this.activeCategory === 'all' && !this.searchQuery && !this.activeFilter) {
      // Group by category
      for (const cat of CATEGORY_ORDER) {
        const catInstruments = filtered.filter(i => INSTRUMENT_METADATA[i].category === cat);
        if (catInstruments.length === 0) continue;

        const label = document.createElement('div');
        label.className = 'icm-section-label';
        label.innerHTML = `<span>${CATEGORY_LABELS[cat]}</span><span class="icm-section-line"></span>`;
        this.bodyEl.appendChild(label);

        const grid = document.createElement('div');
        grid.className = 'icm-grid';
        for (const inst of catInstruments) {
          const card = this.buildCard(inst);
          grid.appendChild(card);
          this.cards.set(inst, card);
        }
        this.bodyEl.appendChild(grid);
      }
    } else {
      // Flat grid
      const grid = document.createElement('div');
      grid.className = 'icm-grid';
      for (const inst of filtered) {
        const card = this.buildCard(inst);
        grid.appendChild(card);
        this.cards.set(inst, card);
      }
      this.bodyEl.appendChild(grid);
    }
  }

  private getFilteredInstruments(): InstrumentType[] {
    let list = [...ALL_INSTRUMENTS];

    // Category filter
    if (this.activeCategory !== 'all') {
      list = list.filter(i => INSTRUMENT_METADATA[i].category === this.activeCategory);
    }

    // Tag filter
    if (this.activeFilter) {
      const [type, value] = this.activeFilter.split(':');
      if (type === 'mood') {
        list = list.filter(i => INSTRUMENT_METADATA[i].moods.includes(value));
      } else if (type === 'genre') {
        list = list.filter(i => INSTRUMENT_METADATA[i].genres.includes(value));
      }
    }

    // Search
    if (this.searchQuery) {
      const q = this.searchQuery;
      list = list.filter(i => {
        const meta = INSTRUMENT_METADATA[i];
        return (
          i.includes(q) ||
          meta.name.toLowerCase().includes(q) ||
          meta.description.toLowerCase().includes(q) ||
          meta.category.includes(q) ||
          meta.moods.some(m => m.includes(q)) ||
          meta.genres.some(g => g.includes(q))
        );
      });
    }

    return list;
  }

  // ── Card builder ────────────────────────────────────────────────

  private buildCard(inst: InstrumentType): HTMLDivElement {
    const meta = INSTRUMENT_METADATA[inst];
    const isSelected = inst === this.selectedInstrument;

    const card = document.createElement('div');
    card.className = 'icm-card' + (isSelected ? ' icm-selected' : '');
    card.style.setProperty('--card-color', meta.color);
    card.dataset.instrument = inst;

    // Selected checkmark
    const check = document.createElement('div');
    check.className = 'icm-check';
    check.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="rgb(18,16,12)" stroke-width="3" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>';
    card.appendChild(check);

    // Color accent strip
    const accent = document.createElement('div');
    accent.className = 'icm-card-accent';
    accent.style.background = `linear-gradient(90deg, ${meta.color}, ${meta.color}66)`;
    card.appendChild(accent);

    // Inner content
    const inner = document.createElement('div');
    inner.className = 'icm-card-inner';

    const top = document.createElement('div');
    top.className = 'icm-card-top';

    const name = document.createElement('div');
    name.className = 'icm-card-name';
    name.textContent = meta.name;
    top.appendChild(name);

    const badges = document.createElement('div');
    badges.className = 'icm-card-badges';

    // HD badge
    const sm = SampleManager.instance;
    if (sm.hasSampleDefinition(inst)) {
      const hd = document.createElement('span');
      hd.className = 'icm-hd-badge';
      const status = sm.getStatus(inst);
      if (status === 'loaded') {
        hd.textContent = 'HD';
      } else if (status === 'loading') {
        hd.textContent = 'HD';
        hd.classList.add('icm-hd--loading');
      } else {
        hd.textContent = 'HD';
        hd.style.opacity = '0';
      }
      hd.dataset.hdBadge = 'true';
      badges.appendChild(hd);
    }
    top.appendChild(badges);
    inner.appendChild(top);

    const desc = document.createElement('div');
    desc.className = 'icm-card-desc';
    desc.textContent = meta.description;
    inner.appendChild(desc);

    // Waveform canvas (hidden until previewing)
    const wave = document.createElement('canvas');
    wave.className = 'icm-card-wave';
    wave.width = 172;
    wave.height = 28;
    inner.appendChild(wave);

    card.appendChild(inner);

    // Footer with mood tags
    const foot = document.createElement('div');
    foot.className = 'icm-card-foot';
    const moods = document.createElement('div');
    moods.className = 'icm-card-moods';
    for (const mood of meta.moods.slice(0, 3)) {
      const pip = document.createElement('span');
      pip.className = 'icm-mood-pip';
      pip.textContent = mood;
      moods.appendChild(pip);
    }
    foot.appendChild(moods);
    card.appendChild(foot);

    // Events
    card.addEventListener('click', () => this.selectCard(inst));
    card.addEventListener('dblclick', () => { this.selectCard(inst); this.close(inst); });
    card.addEventListener('mouseenter', () => this.startHoverPreview(inst, wave));
    card.addEventListener('mouseleave', () => this.stopHoverPreview());

    return card;
  }

  // ── HD badge update ────────────────────────────────────────────

  private updateHdBadge(card: HTMLDivElement, type: InstrumentType): void {
    const badge = card.querySelector('[data-hd-badge]') as HTMLElement | null;
    if (!badge) return;
    const status = SampleManager.instance.getStatus(type);
    if (status === 'loaded') {
      badge.textContent = 'HD';
      badge.classList.remove('icm-hd--loading');
      badge.style.opacity = '1';
    } else if (status === 'loading') {
      badge.textContent = 'HD';
      badge.classList.add('icm-hd--loading');
      badge.style.opacity = '1';
    }
  }

  // ── Selection ──────────────────────────────────────────────────

  private selectCard(inst: InstrumentType): void {
    if (this.selectedInstrument) {
      const prev = this.cards.get(this.selectedInstrument);
      if (prev) prev.classList.remove('icm-selected');
    }
    this.selectedInstrument = inst;
    const card = this.cards.get(inst);
    if (card) card.classList.add('icm-selected');
  }

  private scrollToCard(inst: InstrumentType): void {
    const card = this.cards.get(inst);
    if (card && this.bodyEl) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  // ── Hover Preview ──────────────────────────────────────────────

  private startHoverPreview(inst: InstrumentType, canvas: HTMLCanvasElement): void {
    // Delay slightly to avoid accidental previews while scrolling
    this.hoverPreviewTimer = setTimeout(() => {
      this.playPreview(inst, canvas);
    }, 300);
  }

  private stopHoverPreview(): void {
    if (this.hoverPreviewTimer) {
      clearTimeout(this.hoverPreviewTimer);
      this.hoverPreviewTimer = null;
    }
    this.stopPreview();
  }

  // ── Audio Preview ──────────────────────────────────────────────

  private async playPreview(inst: InstrumentType, canvas: HTMLCanvasElement): Promise<void> {
    this.stopPreview();

    const meta = INSTRUMENT_METADATA[inst];
    this.previewingType = inst;

    // Mark card as previewing
    const card = this.cards.get(inst);
    card?.classList.add('icm-previewing');

    try {
      await Tone.start();
      const instrument = createInstrument(inst);

      // Set up analyser for waveform visualization
      this.previewAnalyser = new Tone.Analyser('waveform', 128);

      if (isDrumKit(instrument)) {
        instrument.membrane.toDestination();
        instrument.noise.toDestination();
        instrument.metal.toDestination();
        instrument.membrane.volume.value = -12;
        instrument.noise.volume.value = -15;
        instrument.metal.volume.value = -18;
        instrument.membrane.connect(this.previewAnalyser);
        instrument.noise.connect(this.previewAnalyser);
        instrument.metal.connect(this.previewAnalyser);

        this.activePreviewInstrument = {
          dispose: () => {
            try { instrument.membrane.dispose(); } catch {}
            try { instrument.noise.dispose(); } catch {}
            try { instrument.metal.dispose(); } catch {}
          }
        };

        const now = Tone.now();
        instrument.membrane.triggerAttackRelease('C2', '8n', now);
        instrument.metal.triggerAttackRelease('C4', '16n', now + 0.25);
        instrument.noise.triggerAttackRelease('8n', now + 0.5);
        instrument.metal.triggerAttackRelease('C4', '16n', now + 0.75);
        instrument.membrane.triggerAttackRelease('C2', '8n', now + 1.0);
        instrument.noise.triggerAttackRelease('8n', now + 1.0);

        this.startWaveformViz(canvas, meta.color);
        this.activePreviewTimeout = setTimeout(() => this.onPreviewEnd(inst), 2000);

      } else if (instrument instanceof Tone.PluckSynth) {
        instrument.toDestination();
        instrument.volume.value = -12;
        instrument.connect(this.previewAnalyser);
        this.activePreviewInstrument = instrument;

        const now = Tone.now();
        let offset = 0;
        for (let i = 0; i < meta.previewNotes.length; i++) {
          const freq = Tone.Frequency(meta.previewNotes[i], 'midi').toFrequency();
          instrument.triggerAttack(freq, now + offset);
          offset += meta.previewDurations[i];
        }
        const total = meta.previewDurations.reduce((a, b) => a + b, 0);
        this.startWaveformViz(canvas, meta.color);
        this.activePreviewTimeout = setTimeout(() => this.onPreviewEnd(inst), (total + 0.5) * 1000);

      } else if (instrument instanceof Tone.MonoSynth) {
        instrument.toDestination();
        instrument.volume.value = -12;
        instrument.connect(this.previewAnalyser);
        this.activePreviewInstrument = instrument;

        const now = Tone.now();
        let offset = 0;
        for (let i = 0; i < meta.previewNotes.length; i++) {
          const freq = Tone.Frequency(meta.previewNotes[i], 'midi').toFrequency();
          const dur = meta.previewDurations[i];
          instrument.triggerAttackRelease(freq, dur * 0.9, now + offset, 0.6);
          offset += dur;
        }
        const total = meta.previewDurations.reduce((a, b) => a + b, 0);
        this.startWaveformViz(canvas, meta.color);
        this.activePreviewTimeout = setTimeout(() => this.onPreviewEnd(inst), (total + 0.5) * 1000);

      } else if (instrument instanceof Tone.Sampler) {
        // Sampled instrument
        instrument.toDestination();
        instrument.volume.value = -12;
        instrument.connect(this.previewAnalyser);
        this.activePreviewInstrument = instrument;

        const now = Tone.now();
        let offset = 0;
        for (let i = 0; i < meta.previewNotes.length; i++) {
          const freq = Tone.Frequency(meta.previewNotes[i], 'midi').toFrequency();
          const dur = meta.previewDurations[i];
          instrument.triggerAttackRelease(freq, dur * 0.9, now + offset, 0.6);
          offset += dur;
        }
        const total = meta.previewDurations.reduce((a, b) => a + b, 0);
        this.startWaveformViz(canvas, meta.color);
        this.activePreviewTimeout = setTimeout(() => this.onPreviewEnd(inst), (total + 0.5) * 1000);

      } else {
        // PolySynth
        const synth = instrument as Tone.PolySynth;
        synth.toDestination();
        synth.volume.value = -12;
        synth.connect(this.previewAnalyser);
        this.activePreviewInstrument = synth;

        const now = Tone.now();
        let offset = 0;
        for (let i = 0; i < meta.previewNotes.length; i++) {
          const freq = Tone.Frequency(meta.previewNotes[i], 'midi').toFrequency();
          const dur = meta.previewDurations[i];
          synth.triggerAttackRelease(freq, dur * 0.9, now + offset, 0.6);
          offset += dur;
        }
        const total = meta.previewDurations.reduce((a, b) => a + b, 0);
        this.startWaveformViz(canvas, meta.color);
        this.activePreviewTimeout = setTimeout(() => this.onPreviewEnd(inst), (total + 0.5) * 1000);
      }
    } catch {
      this.onPreviewEnd(inst);
    }
  }

  private onPreviewEnd(inst: InstrumentType): void {
    const card = this.cards.get(inst);
    card?.classList.remove('icm-previewing');
    this.stopPreview();
  }

  // ── Waveform Visualization ─────────────────────────────────────

  private startWaveformViz(canvas: HTMLCanvasElement, color: string): void {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      if (!this.previewAnalyser) return;

      const data = this.previewAnalyser.getValue() as Float32Array;
      const w = canvas.width;
      const h = canvas.height;
      const mid = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Draw waveform
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.7;

      const step = w / data.length;
      for (let i = 0; i < data.length; i++) {
        const x = i * step;
        const y = mid + data[i] * mid * 0.85;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Glow pass
      ctx.beginPath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.15;
      for (let i = 0; i < data.length; i++) {
        const x = i * step;
        const y = mid + data[i] * mid * 0.85;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;

      this.waveAnimFrame = requestAnimationFrame(draw);
    };

    draw();
  }

  // ── Stop preview ───────────────────────────────────────────────

  private stopPreview(): void {
    if (this.activePreviewTimeout) {
      clearTimeout(this.activePreviewTimeout);
      this.activePreviewTimeout = null;
    }
    if (this.waveAnimFrame !== null) {
      cancelAnimationFrame(this.waveAnimFrame);
      this.waveAnimFrame = null;
    }
    if (this.previewAnalyser) {
      try { this.previewAnalyser.dispose(); } catch {}
      this.previewAnalyser = null;
    }
    if (this.activePreviewInstrument) {
      try { this.activePreviewInstrument.dispose(); } catch {}
      this.activePreviewInstrument = null;
    }
    // Remove previewing state from all cards
    if (this.previewingType) {
      const card = this.cards.get(this.previewingType);
      card?.classList.remove('icm-previewing');
      this.previewingType = null;
    }
  }

  // ── Close ──────────────────────────────────────────────────────

  private close(result: InstrumentType | null): void {
    this.stopPreview();
    if (this.hoverPreviewTimer) {
      clearTimeout(this.hoverPreviewTimer);
      this.hoverPreviewTimer = null;
    }

    if (this.keyHandler) {
      document.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }
    if (this.sampleStatusUnsub) {
      this.sampleStatusUnsub();
      this.sampleStatusUnsub = null;
    }

    // Track recent instrument
    if (result) {
      pushRecentInstrument(result);
    }

    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
    this.bodyEl = null;

    if (this.resolve) {
      this.resolve(result);
      this.resolve = null;
    }
  }
}
