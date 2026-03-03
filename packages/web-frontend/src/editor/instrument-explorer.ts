import * as Tone from 'tone';
import {
  generateDrumPattern, generateBassLine, generateMelody, generateTexture,
  resolveRomanNumeral, resolveChord, getChordPitches,
} from '@midi-fractal/shared';
import type {
  KeySignature, HarmonicEvent, InstrumentType, MelodyContour, RhythmDensity,
  BassStyle, DrumGenre, TextureType, GrooveTemplate,
} from '@midi-fractal/shared';
import type { Composition } from '../types';
import { INSTRUMENT_METADATA } from '../data/instrument-metadata';
import type { InstrumentMeta } from '../data/instrument-metadata';
import { createInstrument, isDrumKit } from '../audio/instruments';
import { attachSliderFill } from '../ui/slider-fill';
import { createHelpIcon } from './editor-styles';

// ── Types ──────────────────────────────────────────────────

type TrackRole = 'melody' | 'beat' | 'fill';

export type InstrumentExplorerResult = {
  name: string;
  instrument: InstrumentType;
  groove: GrooveTemplate;
  role: TrackRole;
  notes: { pitch: number; startBeat: number; duration: number; velocity: number }[];
} | null;

type ExplorerMode = 'add' | 'change';

// ── Constants ──────────────────────────────────────────────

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

const GROOVE_TEMPLATES: { value: GrooveTemplate; label: string }[] = [
  { value: 'straight', label: 'Straight' },
  { value: 'jazz-swing', label: 'Jazz Swing' },
  { value: 'funk', label: 'Funk' },
  { value: 'rubato', label: 'Rubato' },
  { value: 'push', label: 'Push' },
  { value: 'drag', label: 'Drag' },
];

const ROLES: Record<TrackRole, { label: string; icon: string; description: string }> = {
  melody: { label: 'Melody', icon: '\u266B', description: 'Lead voice' },
  beat: { label: 'Beat', icon: '\u2661', description: 'Rhythmic foundation' },
  fill: { label: 'Fill', icon: '\u2601', description: 'Atmosphere & texture' },
};

const RECENT_KEY = 'midi-fractal-recent-instruments';
const MAX_RECENT = 8;

// ── Pure helpers ───────────────────────────────────────────

export function filterInstruments(query: string): InstrumentType[] {
  if (!query.trim()) return ALL_INSTRUMENTS;
  const q = query.toLowerCase().trim();
  return ALL_INSTRUMENTS.filter(inst => {
    const meta = INSTRUMENT_METADATA[inst];
    return inst.includes(q)
      || meta.name.toLowerCase().includes(q)
      || meta.description.toLowerCase().includes(q)
      || meta.category.includes(q)
      || meta.genres.some(g => g.includes(q))
      || meta.moods.some(m => m.includes(q));
  });
}

export function suggestInstruments(composition: Composition): InstrumentType[] {
  const usedCategories = new Set<Category>();
  const usedInstruments = new Set(composition.tracks.map(t => t.instrument));
  for (const track of composition.tracks) {
    const meta = INSTRUMENT_METADATA[track.instrument];
    if (meta) usedCategories.add(meta.category);
  }

  // Score instruments by relevance to the composition's genre
  const genre = composition.blueprint?.genre || '';
  const scoredInstruments: { inst: InstrumentType; score: number }[] = [];

  for (const inst of ALL_INSTRUMENTS) {
    if (usedInstruments.has(inst)) continue;
    const meta = INSTRUMENT_METADATA[inst];
    let score = 0;

    // Bonus for being in an unused category
    if (!usedCategories.has(meta.category)) score += 10;

    // Bonus for matching the composition's genre
    if (genre && meta.genres.some(g => g.includes(genre.toLowerCase()))) score += 5;

    // Small bonus for popular instruments
    const popular: InstrumentType[] = ['piano', 'drums', 'bass', 'strings', 'synth', 'pad', 'guitar', 'flute'];
    if (popular.includes(inst)) score += 2;

    // Tiebreak by position in ALL_INSTRUMENTS (deterministic)
    score += (ALL_INSTRUMENTS.length - ALL_INSTRUMENTS.indexOf(inst)) / 100;

    scoredInstruments.push({ inst, score });
  }

  scoredInstruments.sort((a, b) => b.score - a.score);
  return scoredInstruments.slice(0, 4).map(s => s.inst);
}

// ── Particle shape SVG icons ──────────────────────────────

function particleShapeIcon(shape: InstrumentMeta['particleShape'], color: string): string {
  const s = 14;
  const half = s / 2;
  switch (shape) {
    case 'diamond':
      return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><rect x="${half}" y="1" width="${half - 1}" height="${half - 1}" transform="rotate(45 ${half} ${half})" fill="${color}" opacity="0.7"/></svg>`;
    case 'circle':
      return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><circle cx="${half}" cy="${half}" r="${half - 2}" fill="${color}" opacity="0.7"/></svg>`;
    case 'burst': {
      const pts: string[] = [];
      for (let i = 0; i < 6; i++) {
        const angle = (i * 60 - 90) * Math.PI / 180;
        const r = i % 2 === 0 ? half - 1 : half / 2.5;
        pts.push(`${half + r * Math.cos(angle)},${half + r * Math.sin(angle)}`);
      }
      return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><polygon points="${pts.join(' ')}" fill="${color}" opacity="0.7"/></svg>`;
    }
    case 'trail':
      return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><ellipse cx="${half}" cy="${half}" rx="${half - 1}" ry="${half / 2.5}" fill="${color}" opacity="0.7"/></svg>`;
    case 'cloud':
      return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><ellipse cx="${half}" cy="${half}" rx="${half - 1}" ry="${half - 2}" fill="${color}" opacity="0.5"/><circle cx="${half - 2}" cy="${half + 1}" r="3" fill="${color}" opacity="0.4"/><circle cx="${half + 2}" cy="${half - 1}" r="3" fill="${color}" opacity="0.4"/></svg>`;
    case 'star': {
      const pts: string[] = [];
      for (let i = 0; i < 10; i++) {
        const angle = (i * 36 - 90) * Math.PI / 180;
        const r = i % 2 === 0 ? half - 1 : half / 2.5;
        pts.push(`${half + r * Math.cos(angle)},${half + r * Math.sin(angle)}`);
      }
      return `<svg width="${s}" height="${s}" viewBox="0 0 ${s} ${s}"><polygon points="${pts.join(' ')}" fill="${color}" opacity="0.7"/></svg>`;
    }
  }
}

// ── Styles ─────────────────────────────────────────────────

let stylesInjected = false;

function injectStyles(): void {
  if (stylesInjected) return;
  if (document.getElementById('ie-styles')) { stylesInjected = true; return; }
  stylesInjected = true;

  const style = document.createElement('style');
  style.id = 'ie-styles';
  style.textContent = `
    .ie-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.8);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      z-index: 10000;
      display: flex;
      align-items: center;
      justify-content: center;
      animation: ie-fade-in 0.25s ease-out;
    }
    @keyframes ie-fade-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .ie-modal {
      background: linear-gradient(145deg, rgba(12, 10, 8, 0.98), rgba(8, 6, 4, 0.99));
      border: 1px solid rgba(196, 164, 65, 0.2);
      border-radius: 16px;
      max-width: 840px;
      max-height: 88vh;
      width: 94vw;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 32px 100px rgba(0, 0, 0, 0.7), 0 0 60px rgba(196, 164, 65, 0.06);
      animation: ie-scale-in 0.25s ease-out;
    }
    @keyframes ie-scale-in {
      from { transform: scale(0.96); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
    .ie-modal[aria-modal] { outline: none; }

    /* ── Header ── */
    .ie-header {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 18px 24px 14px;
      border-bottom: 1px solid rgba(196, 164, 65, 0.1);
      flex-shrink: 0;
    }
    .ie-title {
      font-family: 'Cinzel Decorative', 'Georgia', serif;
      font-size: 15px;
      color: rgba(196, 164, 65, 0.85);
      letter-spacing: 0.08em;
      flex: 1;
    }
    .ie-step-dots {
      display: flex;
      gap: 6px;
      align-items: center;
    }
    .ie-step-dot {
      width: 8px; height: 8px;
      border-radius: 50%;
      background: rgba(196, 164, 65, 0.15);
      border: 1px solid rgba(196, 164, 65, 0.2);
      transition: all 0.3s;
    }
    .ie-step-dot.active {
      background: rgba(196, 164, 65, 0.7);
      border-color: rgba(196, 164, 65, 0.5);
      box-shadow: 0 0 8px rgba(196, 164, 65, 0.3);
    }
    .ie-close {
      background: none;
      border: 1px solid rgba(196, 164, 65, 0.15);
      color: rgba(196, 164, 65, 0.5);
      font-size: 16px;
      width: 30px; height: 30px;
      border-radius: 8px;
      cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      transition: all 0.15s;
    }
    .ie-close:hover {
      background: rgba(196, 164, 65, 0.08);
      color: rgba(196, 164, 65, 0.9);
      border-color: rgba(196, 164, 65, 0.3);
    }

    /* ── Search bar ── */
    .ie-search-bar {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 24px;
      border-bottom: 1px solid rgba(196, 164, 65, 0.08);
      flex-shrink: 0;
    }
    .ie-search {
      flex: 1;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(196, 164, 65, 0.12);
      border-radius: 8px;
      padding: 8px 14px;
      color: rgba(255, 255, 255, 0.9);
      font-family: 'Cormorant Garamond', serif;
      font-size: 14px;
      outline: none;
      transition: border-color 0.2s;
    }
    .ie-search::placeholder { color: rgba(255, 255, 255, 0.25); }
    .ie-search:focus { border-color: rgba(196, 164, 65, 0.35); }

    /* ── Category tabs ── */
    .ie-categories-wrap {
      position: relative;
      flex-shrink: 0;
    }
    .ie-categories-wrap::after {
      content: '';
      position: absolute;
      right: 0; top: 0; bottom: 0;
      width: 30px;
      background: linear-gradient(to right, transparent, rgba(12, 10, 8, 0.98));
      pointer-events: none;
      transition: opacity 0.2s;
    }
    .ie-categories-wrap.ie-scroll-end::after { opacity: 0; }
    .ie-categories {
      display: flex;
      gap: 4px;
      padding: 8px 24px;
      overflow-x: auto;
      flex-shrink: 0;
      scrollbar-width: none;
    }
    .ie-categories::-webkit-scrollbar { display: none; }
    .ie-cat-tab {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(196, 164, 65, 0.1);
      border-radius: 14px;
      padding: 4px 12px;
      color: rgba(255, 255, 255, 0.5);
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      cursor: pointer;
      white-space: nowrap;
      transition: all 0.15s;
    }
    .ie-cat-tab:hover {
      background: rgba(196, 164, 65, 0.06);
      color: rgba(255, 255, 255, 0.75);
      border-color: rgba(196, 164, 65, 0.2);
    }
    .ie-cat-tab.active {
      background: rgba(196, 164, 65, 0.12);
      border-color: rgba(196, 164, 65, 0.35);
      color: rgba(196, 164, 65, 0.95);
    }
    .ie-cat-count {
      font-size: 10px;
      opacity: 0.5;
      margin-left: 3px;
    }

    /* ── Body (scrollable grid) ── */
    .ie-body {
      flex: 1;
      overflow-y: auto;
      padding: 12px 24px 16px;
      min-height: 0;
    }
    .ie-body::-webkit-scrollbar { width: 5px; }
    .ie-body::-webkit-scrollbar-track { background: transparent; }
    .ie-body::-webkit-scrollbar-thumb {
      background: rgba(196, 164, 65, 0.2);
      border-radius: 3px;
    }

    /* ── Suggested row ── */
    .ie-suggest-label {
      font-family: 'Cormorant Garamond', serif;
      font-size: 11px;
      color: rgba(196, 164, 65, 0.5);
      letter-spacing: 0.1em;
      text-transform: uppercase;
      margin-bottom: 8px;
    }
    .ie-suggest-row {
      display: flex;
      gap: 10px;
      margin-bottom: 16px;
      overflow-x: auto;
      padding-bottom: 4px;
    }
    .ie-suggest-row::-webkit-scrollbar { display: none; }

    /* ── Category label ── */
    .ie-group-label {
      font-family: 'Georgia', serif;
      font-size: 10px;
      color: rgba(196, 164, 65, 0.4);
      text-transform: uppercase;
      letter-spacing: 2px;
      margin: 14px 0 6px 2px;
    }
    .ie-group-label:first-child { margin-top: 0; }

    /* ── Card grid ── */
    .ie-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-bottom: 6px;
    }
    @media (max-width: 700px) { .ie-grid { grid-template-columns: repeat(3, 1fr); } }
    @media (max-width: 500px) { .ie-grid { grid-template-columns: repeat(2, 1fr); } }

    /* ── Card ── */
    .ie-card {
      background: rgba(30, 27, 22, 0.6);
      border: 1px solid rgba(196, 164, 65, 0.08);
      border-radius: 10px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transition: all 0.15s;
      position: relative;
    }
    .ie-card:hover {
      border-color: rgba(196, 164, 65, 0.3);
      background: rgba(40, 36, 28, 0.8);
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
    }
    .ie-card:focus-visible {
      outline: 2px solid rgba(196, 164, 65, 0.5);
      outline-offset: -2px;
    }
    .ie-card.ie-focused {
      outline: 2px solid rgba(196, 164, 65, 0.5);
      outline-offset: -2px;
    }
    .ie-card.ie-selected {
      border-color: rgba(196, 164, 65, 0.6);
      background: rgba(50, 44, 32, 0.85);
      box-shadow: 0 0 16px rgba(196, 164, 65, 0.12);
    }
    .ie-card-hdr {
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      position: relative;
    }
    .ie-card-hdr::after {
      content: '';
      position: absolute;
      bottom: 0; left: 0; right: 0;
      height: 1px;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent);
    }
    .ie-card-name {
      font-family: 'Georgia', serif;
      font-size: 12px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.95);
      text-shadow: 0 1px 3px rgba(0, 0, 0, 0.6);
    }
    .ie-card-body {
      padding: 8px 10px;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .ie-card-badge {
      display: inline-block;
      font-size: 8px;
      text-transform: uppercase;
      letter-spacing: 1px;
      padding: 1px 6px;
      border-radius: 3px;
      background: rgba(196, 164, 65, 0.1);
      color: rgba(196, 164, 65, 0.6);
      border: 1px solid rgba(196, 164, 65, 0.12);
      align-self: flex-start;
      font-family: system-ui, sans-serif;
    }
    .ie-card-desc {
      font-size: 10px;
      line-height: 1.35;
      color: rgba(255, 255, 255, 0.4);
      font-family: system-ui, sans-serif;
      flex: 1;
    }
    .ie-card-foot {
      padding: 0 10px 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .ie-shape-icon {
      display: flex;
      align-items: center;
    }
    .ie-preview-btn {
      background: rgba(196, 164, 65, 0.08);
      border: 1px solid rgba(196, 164, 65, 0.15);
      color: rgba(196, 164, 65, 0.65);
      font-size: 9px;
      font-family: system-ui, sans-serif;
      padding: 2px 8px;
      border-radius: 4px;
      cursor: pointer;
      transition: all 0.15s;
    }
    .ie-preview-btn:hover {
      background: rgba(196, 164, 65, 0.15);
      color: rgba(196, 164, 65, 0.95);
      border-color: rgba(196, 164, 65, 0.35);
    }
    .ie-preview-btn.playing {
      background: rgba(196, 164, 65, 0.2);
      color: rgba(196, 164, 65, 1);
      border-color: rgba(196, 164, 65, 0.45);
    }
    .ie-sel-dot {
      position: absolute;
      top: 5px; right: 5px;
      width: 7px; height: 7px;
      border-radius: 50%;
      background: rgba(196, 164, 65, 0.85);
      box-shadow: 0 0 6px rgba(196, 164, 65, 0.5);
      display: none;
    }
    .ie-selected .ie-sel-dot { display: block; }

    /* ── Footer (Step 1) ── */
    .ie-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 24px;
      border-top: 1px solid rgba(196, 164, 65, 0.1);
      flex-shrink: 0;
    }
    .ie-footer-info {
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.35);
    }
    .ie-footer-actions {
      display: flex;
      gap: 8px;
    }

    /* ── Buttons ── */
    .ie-btn {
      background: rgba(10, 14, 31, 0.6);
      border: 1px solid rgba(196, 164, 65, 0.15);
      border-radius: 8px;
      padding: 7px 18px;
      color: rgba(196, 164, 65, 0.7);
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      letter-spacing: 0.06em;
      cursor: pointer;
      transition: all 0.2s;
    }
    .ie-btn:hover {
      border-color: rgba(196, 164, 65, 0.35);
      color: rgba(196, 164, 65, 1);
    }
    .ie-btn:disabled {
      opacity: 0.35;
      cursor: not-allowed;
    }
    .ie-btn.primary {
      background: rgba(196, 164, 65, 0.1);
      border-color: rgba(196, 164, 65, 0.35);
      color: rgba(196, 164, 65, 1);
    }
    .ie-btn.primary:hover {
      background: rgba(196, 164, 65, 0.18);
      box-shadow: 0 0 12px rgba(196, 164, 65, 0.15);
    }

    /* ── Step containers (animated transitions) ── */
    .ie-step-container {
      transition: opacity 0.25s ease, transform 0.25s ease;
    }
    .ie-step-container.ie-slide-out-left {
      opacity: 0;
      transform: translateX(-30px);
      pointer-events: none;
    }
    .ie-step-container.ie-slide-out-right {
      opacity: 0;
      transform: translateX(30px);
      pointer-events: none;
    }
    .ie-step-container.ie-slide-in {
      opacity: 0;
      transform: translateX(30px);
    }
    .ie-step-container.ie-slide-in-left {
      opacity: 0;
      transform: translateX(-30px);
    }

    /* ── Step 2 ── */
    .ie-step2 {
      padding: 20px 24px;
      overflow-y: auto;
      flex: 1;
      min-height: 0;
    }
    .ie-s2-selected {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 20px;
      padding: 12px 16px;
      background: rgba(30, 27, 22, 0.5);
      border: 1px solid rgba(196, 164, 65, 0.15);
      border-radius: 10px;
    }
    .ie-s2-color {
      width: 40px; height: 40px;
      border-radius: 8px;
      display: flex; align-items: center; justify-content: center;
    }
    .ie-s2-name {
      font-family: 'Georgia', serif;
      font-size: 15px;
      color: rgba(255, 255, 255, 0.9);
    }
    .ie-s2-cat {
      font-family: system-ui, sans-serif;
      font-size: 10px;
      color: rgba(196, 164, 65, 0.5);
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .ie-s2-preview {
      margin-left: auto;
    }

    .ie-field {
      margin-bottom: 16px;
    }
    .ie-label {
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      color: rgba(196, 164, 65, 0.6);
      letter-spacing: 0.08em;
      margin-bottom: 6px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .ie-input {
      width: 100%;
      box-sizing: border-box;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(196, 164, 65, 0.12);
      border-radius: 6px;
      padding: 7px 12px;
      color: rgba(255, 255, 255, 0.9);
      font-family: 'Cormorant Garamond', serif;
      font-size: 14px;
      outline: none;
      transition: border-color 0.2s;
    }
    .ie-input:focus { border-color: rgba(196, 164, 65, 0.35); }

    /* ── Pills (role + groove) ── */
    .ie-pills {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .ie-pill {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(196, 164, 65, 0.1);
      border-radius: 14px;
      padding: 5px 14px;
      color: rgba(255, 255, 255, 0.5);
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.15s;
    }
    .ie-pill:hover {
      background: rgba(196, 164, 65, 0.06);
      color: rgba(255, 255, 255, 0.75);
      border-color: rgba(196, 164, 65, 0.2);
    }
    .ie-pill.active {
      background: rgba(196, 164, 65, 0.12);
      border-color: rgba(196, 164, 65, 0.4);
      color: rgba(196, 164, 65, 0.95);
    }
    .ie-pill-icon {
      margin-right: 4px;
    }

    .ie-density-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .ie-density-slider {
      flex: 1;
      accent-color: rgba(196, 164, 65, 0.7);
    }
    .ie-density-val {
      font-family: 'Cormorant Garamond', serif;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.4);
      min-width: 70px;
      text-align: right;
    }

    /* ── No results ── */
    .ie-empty {
      text-align: center;
      padding: 40px 20px;
      color: rgba(255, 255, 255, 0.3);
      font-family: 'Cormorant Garamond', serif;
      font-size: 14px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .ie-empty-icon {
      font-size: 24px;
      opacity: 0.5;
    }
    .ie-empty-hint {
      font-size: 11px;
      color: rgba(255, 255, 255, 0.2);
    }
    .ie-empty-suggestions {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      justify-content: center;
      margin-top: 4px;
    }
    .ie-empty-suggestions button {
      background: rgba(196, 164, 65, 0.08);
      border: 1px solid rgba(196, 164, 65, 0.15);
      border-radius: 12px;
      padding: 3px 12px;
      color: rgba(196, 164, 65, 0.65);
      font-size: 11px;
      font-family: 'Cormorant Garamond', serif;
      cursor: pointer;
      transition: all 0.15s;
    }
    .ie-empty-suggestions button:hover {
      background: rgba(196, 164, 65, 0.15);
      color: rgba(196, 164, 65, 0.95);
      border-color: rgba(196, 164, 65, 0.35);
    }
    .ie-empty-clear {
      background: none;
      border: 1px solid rgba(196, 164, 65, 0.12);
      border-radius: 6px;
      padding: 4px 14px;
      color: rgba(196, 164, 65, 0.5);
      font-size: 11px;
      font-family: 'Cormorant Garamond', serif;
      cursor: pointer;
      margin-top: 6px;
      transition: all 0.15s;
    }
    .ie-empty-clear:hover {
      border-color: rgba(196, 164, 65, 0.3);
      color: rgba(196, 164, 65, 0.85);
    }
  `;
  document.head.appendChild(style);
}

// ── InstrumentExplorer Class ──────────────────────────────

export class InstrumentExplorer {
  private overlay: HTMLDivElement | null = null;
  private resolve: ((value: InstrumentExplorerResult | InstrumentType | null) => void) | null = null;
  private selectedInstrument: InstrumentType | null = null;
  private focusedIndex = -1;
  private visibleInstruments: InstrumentType[] = [];
  private cards = new Map<InstrumentType, HTMLDivElement>();
  private step: 1 | 2 = 1;
  private mode: ExplorerMode = 'add';

  // Step 2 state
  private trackName = '';
  private selectedRole: TrackRole = 'melody';
  private selectedGroove: GrooveTemplate = 'straight';
  private density = 0.5;

  // Search & filter state
  private searchQuery = '';
  private activeCategory: Category | 'all' = 'all';

  // Preview state
  private previewInstrument: { dispose: () => void } | null = null;
  private previewTimeout: ReturnType<typeof setTimeout> | null = null;
  private previewCallback: (() => void) | null = null;
  private previewReverb: Tone.Reverb | null = null;

  // DOM refs
  private bodyEl: HTMLElement | null = null;
  private step1El: HTMLElement | null = null;
  private step2El: HTMLElement | null = null;
  private nextBtn: HTMLButtonElement | null = null;
  private stepDots: HTMLElement[] = [];
  private titleEl: HTMLElement | null = null;
  private searchInput: HTMLInputElement | null = null;
  private keyHandler: ((e: KeyboardEvent) => void) | null = null;

  /**
   * Open the explorer in "add" mode (2-step flow).
   * Returns InstrumentExplorerResult or null if cancelled.
   */
  show(composition: Composition): Promise<InstrumentExplorerResult> {
    this.mode = 'add';
    this.step = 1;
    this.selectedInstrument = null;
    this.trackName = '';
    this.selectedRole = 'melody';
    this.selectedGroove = 'straight';
    this.density = 0.5;
    this.searchQuery = '';
    this.activeCategory = 'all';
    this.focusedIndex = -1;
    this.composition = composition;

    injectStyles();

    return new Promise<InstrumentExplorerResult>((resolve) => {
      this.resolve = resolve as (value: InstrumentExplorerResult | InstrumentType | null) => void;
      this.build(composition);
    });
  }

  /**
   * Open the explorer in "change" mode (Step 1 only, returns InstrumentType).
   */
  showForChange(currentInstrument: InstrumentType): Promise<InstrumentType | null> {
    this.mode = 'change';
    this.step = 1;
    this.selectedInstrument = currentInstrument;
    this.searchQuery = '';
    this.activeCategory = 'all';
    this.focusedIndex = -1;

    injectStyles();

    return new Promise<InstrumentType | null>((resolve) => {
      this.resolve = resolve as (value: InstrumentExplorerResult | InstrumentType | null) => void;
      this.buildChangeMode();
    });
  }

  // ── Build methods ────────────────────────────────────────

  private build(composition: Composition): void {
    this.overlay = document.createElement('div');
    this.overlay.className = 'ie-overlay';
    this.overlay.addEventListener('mousedown', (e) => {
      if (e.target === this.overlay) this.close(null);
    });

    const modal = document.createElement('div');
    modal.className = 'ie-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Instrument Explorer');

    // Header
    const header = document.createElement('div');
    header.className = 'ie-header';

    this.titleEl = document.createElement('div');
    this.titleEl.className = 'ie-title';
    this.titleEl.textContent = 'Choose an Instrument';
    header.appendChild(this.titleEl);

    // Step dots
    const dots = document.createElement('div');
    dots.className = 'ie-step-dots';
    this.stepDots = [];
    for (let i = 0; i < 2; i++) {
      const dot = document.createElement('div');
      dot.className = 'ie-step-dot' + (i === 0 ? ' active' : '');
      dots.appendChild(dot);
      this.stepDots.push(dot);
    }
    header.appendChild(dots);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'ie-close';
    closeBtn.innerHTML = '&#10005;';
    closeBtn.title = 'Close (Esc)';
    closeBtn.setAttribute('aria-label', 'Close dialog');
    closeBtn.addEventListener('click', () => this.close(null));
    header.appendChild(closeBtn);

    modal.appendChild(header);

    // Step 1 container
    this.step1El = document.createElement('div');
    this.step1El.className = 'ie-step-container';
    this.buildStep1(this.step1El, composition);
    modal.appendChild(this.step1El);

    // Step 2 container (hidden initially)
    this.step2El = document.createElement('div');
    this.step2El.className = 'ie-step-container';
    this.step2El.style.display = 'none';
    modal.appendChild(this.step2El);

    this.overlay.appendChild(modal);
    document.body.appendChild(this.overlay);

    // Focus search
    if (this.searchInput) setTimeout(() => this.searchInput!.focus(), 100);

    // Global keyboard handler
    this.keyHandler = (e: KeyboardEvent) => this.handleKey(e);
    document.addEventListener('keydown', this.keyHandler);
  }

  private buildChangeMode(): void {
    this.overlay = document.createElement('div');
    this.overlay.className = 'ie-overlay';
    this.overlay.addEventListener('mousedown', (e) => {
      if (e.target === this.overlay) this.close(null);
    });

    const modal = document.createElement('div');
    modal.className = 'ie-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Change Instrument');

    const header = document.createElement('div');
    header.className = 'ie-header';
    this.titleEl = document.createElement('div');
    this.titleEl.className = 'ie-title';
    this.titleEl.textContent = 'Change Instrument';
    header.appendChild(this.titleEl);

    const closeBtn = document.createElement('button');
    closeBtn.className = 'ie-close';
    closeBtn.innerHTML = '&#10005;';
    closeBtn.title = 'Close (Esc)';
    closeBtn.setAttribute('aria-label', 'Close dialog');
    closeBtn.addEventListener('click', () => this.close(null));
    header.appendChild(closeBtn);
    modal.appendChild(header);

    this.step1El = document.createElement('div');
    this.step1El.className = 'ie-step-container';
    this.buildStep1(this.step1El, null);
    modal.appendChild(this.step1El);

    this.overlay.appendChild(modal);
    document.body.appendChild(this.overlay);

    if (this.searchInput) setTimeout(() => this.searchInput!.focus(), 100);

    this.keyHandler = (e: KeyboardEvent) => this.handleKey(e);
    document.addEventListener('keydown', this.keyHandler);
  }

  private buildStep1(container: HTMLElement, composition: Composition | null): void {
    container.innerHTML = '';

    // Search bar
    const searchBar = document.createElement('div');
    searchBar.className = 'ie-search-bar';
    this.searchInput = document.createElement('input');
    this.searchInput.className = 'ie-search';
    this.searchInput.type = 'text';
    this.searchInput.placeholder = 'Search instruments, genres, moods...';
    this.searchInput.value = this.searchQuery;
    this.searchInput.addEventListener('input', () => {
      this.searchQuery = this.searchInput!.value;
      this.renderGrid();
    });
    searchBar.appendChild(this.searchInput);
    container.appendChild(searchBar);

    // Category tabs with scroll indicator wrapper
    const catWrap = document.createElement('div');
    catWrap.className = 'ie-categories-wrap';

    const catBar = document.createElement('div');
    catBar.className = 'ie-categories';
    catBar.setAttribute('role', 'tablist');
    catBar.setAttribute('aria-label', 'Instrument categories');

    const allTab = document.createElement('button');
    allTab.className = 'ie-cat-tab' + (this.activeCategory === 'all' ? ' active' : '');
    allTab.setAttribute('role', 'tab');
    allTab.setAttribute('aria-selected', String(this.activeCategory === 'all'));
    allTab.innerHTML = `All<span class="ie-cat-count">${ALL_INSTRUMENTS.length}</span>`;
    allTab.addEventListener('click', () => {
      this.activeCategory = 'all';
      this.updateCategoryTabs(catBar);
      this.renderGrid();
    });
    catBar.appendChild(allTab);

    for (const cat of CATEGORY_ORDER) {
      const count = ALL_INSTRUMENTS.filter(i => INSTRUMENT_METADATA[i].category === cat).length;
      if (count === 0) continue;
      const tab = document.createElement('button');
      tab.className = 'ie-cat-tab' + (this.activeCategory === cat ? ' active' : '');
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-selected', String(this.activeCategory === cat));
      tab.dataset.cat = cat;
      tab.innerHTML = `${CATEGORY_LABELS[cat]}<span class="ie-cat-count">${count}</span>`;
      tab.addEventListener('click', () => {
        this.activeCategory = cat;
        this.updateCategoryTabs(catBar);
        this.renderGrid();
      });
      catBar.appendChild(tab);
    }

    // Scroll indicator logic
    const updateScrollFade = () => {
      const atEnd = catBar.scrollLeft + catBar.clientWidth >= catBar.scrollWidth - 5;
      catWrap.classList.toggle('ie-scroll-end', atEnd);
    };
    catBar.addEventListener('scroll', updateScrollFade);
    // Check on next frame after layout
    requestAnimationFrame(updateScrollFade);

    catWrap.appendChild(catBar);
    container.appendChild(catWrap);

    // Body
    this.bodyEl = document.createElement('div');
    this.bodyEl.className = 'ie-body';

    // Recently used row
    const recentInstruments = this.getRecentInstruments();
    if (recentInstruments.length > 0) {
      const recentLabel = document.createElement('div');
      recentLabel.className = 'ie-suggest-label';
      recentLabel.textContent = 'Recently Used';
      this.bodyEl.appendChild(recentLabel);

      const recentRow = document.createElement('div');
      recentRow.className = 'ie-suggest-row';
      for (const inst of recentInstruments) {
        const card = this.buildCard(inst, true);
        card.style.flexShrink = '0';
        card.style.width = '140px';
        recentRow.appendChild(card);
      }
      this.bodyEl.appendChild(recentRow);
    }

    // Suggestions row (only in add mode, only if composition has tracks)
    if (composition && composition.tracks.length > 0) {
      const suggestions = suggestInstruments(composition);
      if (suggestions.length > 0) {
        const sugLabel = document.createElement('div');
        sugLabel.className = 'ie-suggest-label';
        sugLabel.textContent = 'Suggested for your composition';
        this.bodyEl.appendChild(sugLabel);

        const sugRow = document.createElement('div');
        sugRow.className = 'ie-suggest-row';
        for (const inst of suggestions) {
          const card = this.buildCard(inst, true);
          card.style.flexShrink = '0';
          card.style.width = '140px';
          sugRow.appendChild(card);
        }
        this.bodyEl.appendChild(sugRow);
      }
    }

    // Grid area (rendered dynamically)
    this.renderGridInto(this.bodyEl);

    container.appendChild(this.bodyEl);

    // Footer
    const footer = document.createElement('div');
    footer.className = 'ie-footer';

    const info = document.createElement('div');
    info.className = 'ie-footer-info';
    info.textContent = this.mode === 'change'
      ? 'Click to select, double-click to confirm'
      : 'Click to select \u2022 Space to preview \u2022 Double-click to skip';
    footer.appendChild(info);

    const actions = document.createElement('div');
    actions.className = 'ie-footer-actions';

    if (this.mode === 'change') {
      const confirmBtn = document.createElement('button');
      confirmBtn.className = 'ie-btn primary';
      confirmBtn.textContent = 'Change';
      confirmBtn.disabled = !this.selectedInstrument;
      confirmBtn.addEventListener('click', () => {
        if (this.selectedInstrument) {
          this.close(this.selectedInstrument);
        }
      });
      this.nextBtn = confirmBtn;
      actions.appendChild(confirmBtn);
    } else {
      this.nextBtn = document.createElement('button');
      this.nextBtn.className = 'ie-btn primary';
      this.nextBtn.textContent = 'Next \u2192';
      this.nextBtn.disabled = !this.selectedInstrument;
      this.nextBtn.addEventListener('click', () => this.goToStep2());
      actions.appendChild(this.nextBtn);
    }

    footer.appendChild(actions);
    container.appendChild(footer);
  }

  private renderGrid(): void {
    if (!this.bodyEl) return;

    // Remove old grid content (keep suggestions and recently used rows)
    const toKeep = new Set<Node>();
    this.bodyEl.querySelectorAll('.ie-suggest-label, .ie-suggest-row').forEach(el => toKeep.add(el));

    const toRemove: Node[] = [];
    for (let i = 0; i < this.bodyEl.children.length; i++) {
      const child = this.bodyEl.children[i];
      if (!toKeep.has(child)) {
        toRemove.push(child);
      }
    }
    toRemove.forEach(n => n.remove());

    this.renderGridInto(this.bodyEl);
  }

  private renderGridInto(container: HTMLElement): void {
    this.cards.clear();

    // Filter instruments
    let instruments = filterInstruments(this.searchQuery);
    if (this.activeCategory !== 'all') {
      instruments = instruments.filter(i => INSTRUMENT_METADATA[i].category === this.activeCategory);
    }
    this.visibleInstruments = instruments;

    if (instruments.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'ie-empty';

      const icon = document.createElement('div');
      icon.className = 'ie-empty-icon';
      icon.textContent = '\uD83D\uDD0D';
      empty.appendChild(icon);

      const msg = document.createElement('div');
      msg.innerHTML = `No instruments match "<strong>${this.escapeHtml(this.searchQuery)}</strong>"`;
      empty.appendChild(msg);

      const hint = document.createElement('div');
      hint.className = 'ie-empty-hint';
      hint.textContent = 'Try searching by genre or mood';
      empty.appendChild(hint);

      const suggestions = document.createElement('div');
      suggestions.className = 'ie-empty-suggestions';
      for (const term of ['jazz', 'ambient', 'bright', 'warm', 'electronic', 'dreamy']) {
        const pill = document.createElement('button');
        pill.textContent = term;
        pill.addEventListener('click', () => {
          if (this.searchInput) {
            this.searchInput.value = term;
            this.searchQuery = term;
            this.renderGrid();
          }
        });
        suggestions.appendChild(pill);
      }
      empty.appendChild(suggestions);

      const clearBtn = document.createElement('button');
      clearBtn.className = 'ie-empty-clear';
      clearBtn.textContent = 'Clear search';
      clearBtn.addEventListener('click', () => {
        if (this.searchInput) {
          this.searchInput.value = '';
          this.searchQuery = '';
          this.renderGrid();
        }
      });
      empty.appendChild(clearBtn);

      container.appendChild(empty);
      return;
    }

    // If showing all categories, group by category
    if (this.activeCategory === 'all' && !this.searchQuery.trim()) {
      for (const cat of CATEGORY_ORDER) {
        const catInsts = instruments.filter(i => INSTRUMENT_METADATA[i].category === cat);
        if (catInsts.length === 0) continue;

        const label = document.createElement('div');
        label.className = 'ie-group-label';
        label.textContent = CATEGORY_LABELS[cat];
        container.appendChild(label);

        const grid = document.createElement('div');
        grid.className = 'ie-grid';
        grid.setAttribute('role', 'listbox');
        grid.setAttribute('aria-label', `${CATEGORY_LABELS[cat]} instruments`);
        for (const inst of catInsts) {
          const card = this.buildCard(inst, false);
          grid.appendChild(card);
        }
        container.appendChild(grid);
      }
    } else {
      // Flat grid for search results or single category
      const grid = document.createElement('div');
      grid.className = 'ie-grid';
      grid.setAttribute('role', 'listbox');
      grid.setAttribute('aria-label', 'Instruments');
      for (const inst of instruments) {
        const card = this.buildCard(inst, false);
        grid.appendChild(card);
      }
      container.appendChild(grid);
    }
  }

  private buildCard(inst: InstrumentType, isSuggestion: boolean): HTMLDivElement {
    const meta = INSTRUMENT_METADATA[inst];
    const card = document.createElement('div');
    card.className = 'ie-card' + (this.selectedInstrument === inst ? ' ie-selected' : '');
    card.dataset.instrument = inst;
    card.setAttribute('role', 'option');
    card.setAttribute('aria-selected', String(this.selectedInstrument === inst));
    card.setAttribute('aria-label', `${meta.name} - ${CATEGORY_LABELS[meta.category]} - ${meta.description}`);
    card.tabIndex = 0;

    // Selection dot
    const selDot = document.createElement('div');
    selDot.className = 'ie-sel-dot';
    card.appendChild(selDot);

    // Color header
    const hdr = document.createElement('div');
    hdr.className = 'ie-card-hdr';
    hdr.style.background = `linear-gradient(135deg, ${meta.color}cc, ${meta.color}88)`;
    const nameEl = document.createElement('div');
    nameEl.className = 'ie-card-name';
    nameEl.textContent = meta.name;
    hdr.appendChild(nameEl);
    card.appendChild(hdr);

    // Body
    const body = document.createElement('div');
    body.className = 'ie-card-body';

    const badge = document.createElement('span');
    badge.className = 'ie-card-badge';
    badge.textContent = CATEGORY_LABELS[meta.category];
    body.appendChild(badge);

    if (!isSuggestion) {
      const desc = document.createElement('div');
      desc.className = 'ie-card-desc';
      desc.textContent = meta.description;
      body.appendChild(desc);
    }

    card.appendChild(body);

    // Footer
    const foot = document.createElement('div');
    foot.className = 'ie-card-foot';

    // Particle shape icon instead of color dot
    const shapeIcon = document.createElement('div');
    shapeIcon.className = 'ie-shape-icon';
    shapeIcon.innerHTML = particleShapeIcon(meta.particleShape, meta.color);
    foot.appendChild(shapeIcon);

    const previewBtn = document.createElement('button');
    previewBtn.className = 'ie-preview-btn';
    previewBtn.textContent = 'Preview';
    previewBtn.setAttribute('aria-pressed', 'false');
    previewBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.playPreview(inst, previewBtn);
    });
    foot.appendChild(previewBtn);

    card.appendChild(foot);

    // Click to select only (no preview)
    card.addEventListener('click', () => {
      this.selectInstrument(inst);
    });

    // Double-click to advance
    card.addEventListener('dblclick', () => {
      this.selectInstrument(inst);
      if (this.mode === 'change') {
        this.close(inst);
      } else {
        this.goToStep2();
      }
    });

    if (!isSuggestion) {
      this.cards.set(inst, card);
    }

    return card;
  }

  private selectInstrument(inst: InstrumentType): void {
    // Deselect previous
    if (this.selectedInstrument) {
      const prev = this.cards.get(this.selectedInstrument);
      if (prev) {
        prev.classList.remove('ie-selected');
        prev.setAttribute('aria-selected', 'false');
      }
    }

    this.selectedInstrument = inst;
    const card = this.cards.get(inst);
    if (card) {
      card.classList.add('ie-selected');
      card.setAttribute('aria-selected', 'true');
    }

    // Also select in suggestion/recent rows
    const allCards = this.overlay?.querySelectorAll('.ie-card') ?? [];
    allCards.forEach(c => {
      const el = c as HTMLDivElement;
      if (el.dataset.instrument === inst) {
        el.classList.add('ie-selected');
        el.setAttribute('aria-selected', 'true');
      } else if (!this.cards.has(el.dataset.instrument as InstrumentType)) {
        el.classList.remove('ie-selected');
        el.setAttribute('aria-selected', 'false');
      }
    });

    // Enable next button
    if (this.nextBtn) this.nextBtn.disabled = false;

    // Update focused index
    this.focusedIndex = this.visibleInstruments.indexOf(inst);

    // Set default track name
    const meta = INSTRUMENT_METADATA[inst];
    this.trackName = `${meta.name} Track`;

    // Auto-set role based on category
    if (['percussion'].includes(meta.category) || inst === 'drums') {
      this.selectedRole = 'beat';
    } else if (['bass'].includes(meta.category) || inst === 'subbass') {
      this.selectedRole = 'beat';
    } else if (['synth', 'vocal'].includes(meta.category) && ['pad', 'choir', 'noise'].includes(inst)) {
      this.selectedRole = 'fill';
    } else if (['strings'].includes(meta.category) && ['strings', 'cello'].includes(inst)) {
      this.selectedRole = 'fill';
    } else {
      this.selectedRole = 'melody';
    }
  }

  // ── Step 2 ───────────────────────────────────────────────

  private goToStep2(): void {
    if (!this.selectedInstrument || !this.step1El || !this.step2El) return;

    this.step = 2;

    // Animate step 1 out to left
    this.step1El.classList.add('ie-slide-out-left');

    setTimeout(() => {
      this.step1El!.style.display = 'none';
      this.step1El!.classList.remove('ie-slide-out-left');

      // Prepare step 2 to slide in from right
      this.step2El!.style.display = '';
      this.step2El!.classList.add('ie-slide-in');

      if (this.titleEl) this.titleEl.textContent = 'Configure Track';
      this.stepDots[0]?.classList.remove('active');
      this.stepDots[1]?.classList.add('active');

      this.buildStep2Content(this.step2El!);

      // Trigger animation on next frame
      requestAnimationFrame(() => {
        this.step2El!.classList.remove('ie-slide-in');
      });
    }, 250);
  }

  private goToStep1(): void {
    if (!this.step1El || !this.step2El) return;
    this.step = 1;

    // Animate step 2 out to right
    this.step2El.classList.add('ie-slide-out-right');

    setTimeout(() => {
      this.step2El!.style.display = 'none';
      this.step2El!.classList.remove('ie-slide-out-right');

      // Prepare step 1 to slide in from left
      this.step1El!.style.display = '';
      this.step1El!.classList.add('ie-slide-in-left');

      if (this.titleEl) this.titleEl.textContent = 'Choose an Instrument';
      this.stepDots[1]?.classList.remove('active');
      this.stepDots[0]?.classList.add('active');

      requestAnimationFrame(() => {
        this.step1El!.classList.remove('ie-slide-in-left');
      });

      if (this.searchInput) this.searchInput.focus();
    }, 250);
  }

  private buildStep2Content(container: HTMLElement): void {
    container.innerHTML = '';
    const inst = this.selectedInstrument!;
    const meta = INSTRUMENT_METADATA[inst];

    const step2 = document.createElement('div');
    step2.className = 'ie-step2';

    // Selected instrument display
    const selected = document.createElement('div');
    selected.className = 'ie-s2-selected';

    const colorBlock = document.createElement('div');
    colorBlock.className = 'ie-s2-color';
    colorBlock.style.background = `linear-gradient(135deg, ${meta.color}cc, ${meta.color}88)`;
    colorBlock.style.borderRadius = '8px';

    // Particle shape icon in step 2 color block
    const s2ShapeIcon = document.createElement('div');
    s2ShapeIcon.innerHTML = particleShapeIcon(meta.particleShape, '#fff');
    s2ShapeIcon.style.opacity = '0.7';
    colorBlock.appendChild(s2ShapeIcon);
    selected.appendChild(colorBlock);

    const info = document.createElement('div');
    const nameEl = document.createElement('div');
    nameEl.className = 'ie-s2-name';
    nameEl.textContent = meta.name;
    info.appendChild(nameEl);
    const catEl = document.createElement('div');
    catEl.className = 'ie-s2-cat';
    catEl.textContent = CATEGORY_LABELS[meta.category];
    info.appendChild(catEl);
    selected.appendChild(info);

    const s2Preview = document.createElement('button');
    s2Preview.className = 'ie-preview-btn ie-s2-preview';
    s2Preview.textContent = 'Preview';
    s2Preview.setAttribute('aria-pressed', 'false');
    s2Preview.addEventListener('click', () => this.playPreview(inst, s2Preview));
    selected.appendChild(s2Preview);

    step2.appendChild(selected);

    // Track name
    const nameField = document.createElement('div');
    nameField.className = 'ie-field';
    const nameLabel = document.createElement('label');
    nameLabel.className = 'ie-label';
    nameLabel.textContent = 'Track Name';
    nameField.appendChild(nameLabel);
    const nameInput = document.createElement('input');
    nameInput.className = 'ie-input';
    nameInput.type = 'text';
    nameInput.value = this.trackName;
    nameInput.addEventListener('input', () => { this.trackName = nameInput.value; });
    nameField.appendChild(nameInput);
    step2.appendChild(nameField);

    // Role selector with help icon
    const roleField = document.createElement('div');
    roleField.className = 'ie-field';
    const roleLabel = document.createElement('label');
    roleLabel.className = 'ie-label';
    roleLabel.textContent = 'Role';
    roleLabel.appendChild(createHelpIcon('Melody = lead line, Beat = rhythm/bass, Fill = atmosphere & texture'));
    roleField.appendChild(roleLabel);
    const rolePills = document.createElement('div');
    rolePills.className = 'ie-pills';
    for (const [key, config] of Object.entries(ROLES) as [TrackRole, typeof ROLES[TrackRole]][]) {
      const pill = document.createElement('button');
      pill.className = 'ie-pill' + (key === this.selectedRole ? ' active' : '');
      pill.innerHTML = `<span class="ie-pill-icon">${config.icon}</span> ${config.label}`;
      pill.title = config.description;
      pill.addEventListener('click', () => {
        this.selectedRole = key;
        rolePills.querySelectorAll('.ie-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
      });
      rolePills.appendChild(pill);
    }
    roleField.appendChild(rolePills);
    step2.appendChild(roleField);

    // Groove template with help icon
    const grooveField = document.createElement('div');
    grooveField.className = 'ie-field';
    const grooveLabel = document.createElement('label');
    grooveLabel.className = 'ie-label';
    grooveLabel.textContent = 'Groove';
    grooveLabel.appendChild(createHelpIcon('Timing feel for generated notes. Swing delays offbeats, Funk adds syncopation.'));
    grooveField.appendChild(grooveLabel);
    const groovePills = document.createElement('div');
    groovePills.className = 'ie-pills';
    for (const gt of GROOVE_TEMPLATES) {
      const pill = document.createElement('button');
      pill.className = 'ie-pill' + (gt.value === this.selectedGroove ? ' active' : '');
      pill.textContent = gt.label;
      pill.addEventListener('click', () => {
        this.selectedGroove = gt.value;
        groovePills.querySelectorAll('.ie-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
      });
      groovePills.appendChild(pill);
    }
    grooveField.appendChild(groovePills);
    step2.appendChild(grooveField);

    // Density slider with help icon
    const densityField = document.createElement('div');
    densityField.className = 'ie-field';
    const densityLabel = document.createElement('label');
    densityLabel.className = 'ie-label';
    densityLabel.textContent = 'Density';
    densityLabel.appendChild(createHelpIcon('How many notes to generate. Sparse = minimal, Dense = busy.'));
    densityField.appendChild(densityLabel);
    const densityRow = document.createElement('div');
    densityRow.className = 'ie-density-row';
    const slider = document.createElement('input');
    slider.type = 'range';
    slider.className = 'ie-density-slider';
    slider.min = '0';
    slider.max = '100';
    slider.value = String(Math.round(this.density * 100));
    const densityVal = document.createElement('span');
    densityVal.className = 'ie-density-val';
    const densityLabels = ['Very Sparse', 'Sparse', 'Moderate', 'Dense', 'Very Dense'];
    densityVal.textContent = densityLabels[Math.min(4, Math.floor(this.density * 5))];
    slider.addEventListener('input', () => {
      this.density = parseInt(slider.value) / 100;
      const idx = Math.min(4, Math.floor(this.density * 5));
      densityVal.textContent = densityLabels[idx];
    });
    attachSliderFill(slider);
    densityRow.appendChild(slider);
    densityRow.appendChild(densityVal);
    densityField.appendChild(densityRow);
    step2.appendChild(densityField);

    container.appendChild(step2);

    // Footer
    const footer = document.createElement('div');
    footer.className = 'ie-footer';

    const backBtn = document.createElement('button');
    backBtn.className = 'ie-btn';
    backBtn.textContent = '\u2190 Back';
    backBtn.addEventListener('click', () => this.goToStep1());
    footer.appendChild(backBtn);

    const rightActions = document.createElement('div');
    rightActions.className = 'ie-footer-actions';

    const blankBtn = document.createElement('button');
    blankBtn.className = 'ie-btn';
    blankBtn.textContent = 'Create Blank';
    blankBtn.addEventListener('click', () => this.finishBlank());
    rightActions.appendChild(blankBtn);

    const generateBtn = document.createElement('button');
    generateBtn.className = 'ie-btn primary';
    generateBtn.textContent = 'Generate & Create';
    generateBtn.addEventListener('click', () => this.finishGenerate());
    rightActions.appendChild(generateBtn);

    footer.appendChild(rightActions);
    container.appendChild(footer);

    nameInput.focus();
    nameInput.select();
  }

  // ── Finish methods ───────────────────────────────────────

  private finishBlank(): void {
    if (!this.selectedInstrument) return;
    this.saveRecentInstrument(this.selectedInstrument);
    this.close({
      name: this.trackName || `${INSTRUMENT_METADATA[this.selectedInstrument].name} Track`,
      instrument: this.selectedInstrument,
      groove: this.selectedGroove,
      role: this.selectedRole,
      notes: [],
    });
  }

  private finishGenerate(): void {
    if (!this.selectedInstrument) return;
    this.saveRecentInstrument(this.selectedInstrument);
    const notes = this.generateNotes();
    this.close({
      name: this.trackName || `${INSTRUMENT_METADATA[this.selectedInstrument].name} Track`,
      instrument: this.selectedInstrument,
      groove: this.selectedGroove,
      role: this.selectedRole,
      notes,
    });
  }

  private composition: Composition | null = null;

  private generateNotes(): { pitch: number; startBeat: number; duration: number; velocity: number }[] {
    const comp = this.composition;
    if (!comp) return [];

    const inst = this.selectedInstrument!;
    const key = comp.metadata.key;
    const startBeat = 1;
    const totalBeats = this.getTotalBeats(comp);
    const harmonicRhythm = this.getHarmonicRhythm(comp, startBeat, totalBeats);

    switch (this.selectedRole) {
      case 'melody': {
        const contours: MelodyContour[] = ['arch', 'ascending', 'wave', 'plateau', 'descending', 'valley', 'random'];
        const contour = contours[Math.floor(Math.random() * contours.length)];
        const densities: RhythmDensity[] = ['sparse', 'moderate', 'dense', 'very-dense'];
        const densityIdx = Math.min(3, Math.floor(this.density * 4));
        const chordTones = harmonicRhythm.map(h => {
          const resolved = resolveChord(h.chord, key);
          const pitches = getChordPitches(resolved.root, resolved.quality, 4);
          return { startBeat: h.startBeat, pitches };
        });
        return generateMelody(key, {
          contour, startBeat, beats: totalBeats,
          rhythmDensity: densities[densityIdx],
          phraseLength: 4, octave: 4,
        }, chordTones);
      }
      case 'beat': {
        if (inst === 'drums' || inst === 'timpani' || inst === 'tabla') {
          const genres: DrumGenre[] = ['rock', 'jazz', 'funk', 'electronic', 'hip-hop', 'latin'];
          const genre = genres[Math.floor(Math.random() * genres.length)];
          const energy = 0.3 + this.density * 0.6;
          return generateDrumPattern({ genre, startBeat, beats: totalBeats, energy, swing: 0 });
        }
        const styles: BassStyle[] = ['root-fifth', 'walking', 'arpeggio', 'pedal', 'octave'];
        const styleIdx = Math.min(4, Math.floor(this.density * 5));
        return generateBassLine(key, harmonicRhythm, {
          style: styles[styleIdx], startBeat, beats: totalBeats, octave: 2,
        });
      }
      case 'fill': {
        const types: TextureType[] = ['pad-sustain', 'drone', 'shimmer', 'evolving-chord', 'granular'];
        const typeIdx = Math.min(4, Math.floor(this.density * 5));
        return generateTexture(key, harmonicRhythm, {
          type: types[typeIdx], startBeat, beats: totalBeats, octave: 3,
        });
      }
    }
  }

  private getTotalBeats(comp: Composition): number {
    let max = 32;
    for (const track of comp.tracks) {
      for (const note of track.notes) {
        max = Math.max(max, note.startBeat + note.duration);
      }
    }
    return Math.ceil(max / 8) * 8;
  }

  private getHarmonicRhythm(comp: Composition, startBeat: number, beats: number): HarmonicEvent[] {
    if (comp.blueprint?.harmonicRhythm?.length) {
      return comp.blueprint.harmonicRhythm;
    }
    return this.buildDefaultHarmonicRhythm(comp.metadata.key, startBeat, beats);
  }

  private buildDefaultHarmonicRhythm(key: KeySignature, startBeat: number, beats: number): HarmonicEvent[] {
    const numerals = key.mode === 'major'
      ? ['I', 'IV', 'V', 'I'] as const
      : ['i', 'iv', 'v', 'i'] as const;
    const chordDuration = Math.max(1, Math.floor(beats / 4));
    const events: HarmonicEvent[] = [];
    for (let i = 0; i < 4; i++) {
      const sb = startBeat + i * chordDuration;
      if (sb >= startBeat + beats) break;
      const resolved = resolveRomanNumeral(numerals[i], key);
      events.push({ chord: { root: resolved.root, quality: resolved.quality }, startBeat: sb, duration: chordDuration });
    }
    return events;
  }

  // ── Preview with effects ───────────────────────────────

  async playPreview(inst: InstrumentType, btn: HTMLButtonElement): Promise<void> {
    this.stopPreview();

    const meta = INSTRUMENT_METADATA[inst];
    btn.classList.add('playing');
    btn.textContent = 'Playing';
    btn.setAttribute('aria-pressed', 'true');

    // Store cleanup callback
    this.previewCallback = () => {
      btn.classList.remove('playing');
      btn.textContent = 'Preview';
      btn.setAttribute('aria-pressed', 'false');
    };

    try {
      await Tone.start();

      // Create a lightweight reverb for preview
      const reverb = new Tone.Reverb({ decay: 1.5, wet: 0.3 });
      reverb.toDestination();
      this.previewReverb = reverb;

      const instrument = createInstrument(inst);

      if (isDrumKit(instrument)) {
        instrument.membrane.connect(reverb);
        instrument.noise.connect(reverb);
        instrument.metal.connect(reverb);
        instrument.membrane.volume.value = -12;
        instrument.noise.volume.value = -15;
        instrument.metal.volume.value = -18;

        this.previewInstrument = {
          dispose: () => {
            try { instrument.membrane.dispose(); } catch { /* */ }
            try { instrument.noise.dispose(); } catch { /* */ }
            try { instrument.metal.dispose(); } catch { /* */ }
          },
        };

        const now = Tone.now();
        instrument.membrane.triggerAttackRelease('C2', '8n', now);
        instrument.metal.triggerAttackRelease('C4', '16n', now + 0.25);
        instrument.noise.triggerAttackRelease('8n', now + 0.5);
        instrument.metal.triggerAttackRelease('C4', '16n', now + 0.75);
        instrument.membrane.triggerAttackRelease('C2', '8n', now + 1.0);
        instrument.noise.triggerAttackRelease('8n', now + 1.0);

        this.previewTimeout = setTimeout(() => this.stopPreview(), 2000);

      } else if (instrument instanceof Tone.PluckSynth) {
        instrument.connect(reverb);
        instrument.volume.value = -12;
        this.previewInstrument = instrument;

        const now = Tone.now();
        let offset = 0;
        for (let i = 0; i < meta.previewNotes.length; i++) {
          const freq = Tone.Frequency(meta.previewNotes[i], 'midi').toFrequency();
          instrument.triggerAttack(freq, now + offset);
          offset += meta.previewDurations[i];
        }

        const total = meta.previewDurations.reduce((a, b) => a + b, 0);
        this.previewTimeout = setTimeout(() => this.stopPreview(), (total + 0.5) * 1000);

      } else if (instrument instanceof Tone.MonoSynth) {
        instrument.connect(reverb);
        instrument.volume.value = -12;
        this.previewInstrument = instrument;

        const now = Tone.now();
        let offset = 0;
        for (let i = 0; i < meta.previewNotes.length; i++) {
          const freq = Tone.Frequency(meta.previewNotes[i], 'midi').toFrequency();
          const dur = meta.previewDurations[i];
          instrument.triggerAttackRelease(freq, dur * 0.9, now + offset, 0.6);
          offset += dur;
        }

        const total = meta.previewDurations.reduce((a, b) => a + b, 0);
        this.previewTimeout = setTimeout(() => this.stopPreview(), (total + 0.5) * 1000);

      } else {
        // PolySynth
        const synth = instrument as Tone.PolySynth;
        synth.connect(reverb);
        synth.volume.value = -12;
        this.previewInstrument = synth;

        const now = Tone.now();
        let offset = 0;
        for (let i = 0; i < meta.previewNotes.length; i++) {
          const freq = Tone.Frequency(meta.previewNotes[i], 'midi').toFrequency();
          const dur = meta.previewDurations[i];
          synth.triggerAttackRelease(freq, dur * 0.9, now + offset, 0.6);
          offset += dur;
        }

        const total = meta.previewDurations.reduce((a, b) => a + b, 0);
        this.previewTimeout = setTimeout(() => this.stopPreview(), (total + 0.5) * 1000);
      }
    } catch {
      btn.classList.remove('playing');
      btn.textContent = 'Preview';
      btn.setAttribute('aria-pressed', 'false');
    }
  }

  private stopPreview(): void {
    if (this.previewTimeout) {
      clearTimeout(this.previewTimeout);
      this.previewTimeout = null;
    }
    if (this.previewInstrument) {
      try { this.previewInstrument.dispose(); } catch { /* */ }
      this.previewInstrument = null;
    }
    if (this.previewReverb) {
      try { this.previewReverb.dispose(); } catch { /* */ }
      this.previewReverb = null;
    }
    if (this.previewCallback) {
      this.previewCallback();
      this.previewCallback = null;
    }
  }

  // ── Keyboard navigation ──────────────────────────────────

  private handleKey(e: KeyboardEvent): void {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (this.step === 2) {
        this.goToStep1();
      } else {
        this.close(null);
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (this.step === 2) {
        this.finishGenerate();
      } else if (this.selectedInstrument) {
        if (this.mode === 'change') {
          this.close(this.selectedInstrument);
        } else {
          this.goToStep2();
        }
      }
      return;
    }

    // Spacebar to preview selected instrument (step 1 only, not when typing)
    if (e.key === ' ' && this.step === 1) {
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;
      e.preventDefault();
      if (this.selectedInstrument) {
        const card = this.cards.get(this.selectedInstrument);
        const previewBtn = card?.querySelector('.ie-preview-btn') as HTMLButtonElement | null;
        if (previewBtn) this.playPreview(this.selectedInstrument, previewBtn);
      }
      return;
    }

    // Focus trap: Tab/Shift+Tab wrapping
    if (e.key === 'Tab' && this.overlay) {
      const modal = this.overlay.querySelector('.ie-modal');
      if (!modal) return;
      const focusable = modal.querySelectorAll<HTMLElement>('button:not([disabled]), input, [tabindex="0"]');
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
      return;
    }

    // Arrow navigation only on step 1, and only when not typing in search
    if (this.step !== 1) return;
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;

    if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      const cols = this.getGridCols();
      let newIndex = this.focusedIndex;

      switch (e.key) {
        case 'ArrowRight': newIndex++; break;
        case 'ArrowLeft': newIndex--; break;
        case 'ArrowDown': newIndex += cols; break;
        case 'ArrowUp': newIndex -= cols; break;
      }

      if (newIndex >= 0 && newIndex < this.visibleInstruments.length) {
        this.focusedIndex = newIndex;
        const inst = this.visibleInstruments[newIndex];
        this.selectInstrument(inst);

        // Update visual focus
        this.cards.forEach(c => c.classList.remove('ie-focused'));
        const card = this.cards.get(inst);
        if (card) {
          card.classList.add('ie-focused');
          card.scrollIntoView({ block: 'nearest' });
        }
      }
    }
  }

  private getGridCols(): number {
    const w = window.innerWidth;
    if (w <= 500) return 2;
    if (w <= 700) return 3;
    return 4;
  }

  // ── Category tabs helper ─────────────────────────────────

  private updateCategoryTabs(catBar: HTMLElement): void {
    catBar.querySelectorAll('.ie-cat-tab').forEach(tab => {
      const el = tab as HTMLElement;
      const cat = el.dataset.cat || 'all';
      const isActive = (cat === 'all' && this.activeCategory === 'all')
        || cat === this.activeCategory;
      el.classList.toggle('active', isActive);
      el.setAttribute('aria-selected', String(isActive));
    });
  }

  // ── Recently used ────────────────────────────────────────

  private getRecentInstruments(): InstrumentType[] {
    try {
      const data = localStorage.getItem(RECENT_KEY);
      if (!data) return [];
      const arr = JSON.parse(data) as string[];
      // Validate each entry is a real instrument
      return arr.filter(inst => ALL_INSTRUMENTS.includes(inst as InstrumentType)).slice(0, MAX_RECENT) as InstrumentType[];
    } catch {
      return [];
    }
  }

  private saveRecentInstrument(inst: InstrumentType): void {
    try {
      const recent = this.getRecentInstruments().filter(i => i !== inst);
      recent.unshift(inst);
      localStorage.setItem(RECENT_KEY, JSON.stringify(recent.slice(0, MAX_RECENT)));
    } catch { /* localStorage unavailable */ }
  }

  // ── HTML escape helper ──────────────────────────────────

  private escapeHtml(str: string): string {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ── Close ────────────────────────────────────────────────

  private close(result: InstrumentExplorerResult | InstrumentType | null): void {
    this.stopPreview();

    if (this.keyHandler) {
      document.removeEventListener('keydown', this.keyHandler);
      this.keyHandler = null;
    }

    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }

    this.cards.clear();
    this.bodyEl = null;
    this.step1El = null;
    this.step2El = null;
    this.nextBtn = null;
    this.titleEl = null;
    this.searchInput = null;

    if (this.resolve) {
      this.resolve(result);
      this.resolve = null;
    }
  }
}
