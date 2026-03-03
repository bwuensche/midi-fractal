import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  resolveChord,
  getChordPitches,
  getScalePitches,
  DEFAULT_VELOCITY,
  DEFAULT_OCTAVE,
} from '@midi-fractal/shared';
import type { ChordQuality, RomanNumeral, ChordSpec, Articulation } from '@midi-fractal/shared';
import type { CompositionState } from '../state.js';
import type { WebSocketBridge } from '../ws-bridge.js';
import { MAX_BEAT, MAX_DURATION, MAX_NOTES, MAX_ARRAY } from './validation-constants.js';

export function registerNoteTools(
  server: McpServer,
  state: CompositionState,
  bridge: WebSocketBridge,
): void {
  server.tool(
    'add_notes',
    'Add individual notes to a track. Pitches are MIDI values (0-127), startBeat is 1-based.',
    {
      trackId: z.string().describe('ID of the track'),
      notes: z.array(z.object({
        pitch: z.number().int().min(0).max(127).describe('MIDI pitch 0-127'),
        startBeat: z.number().positive().max(MAX_BEAT).describe('Beat position (1-based)'),
        duration: z.number().positive().max(MAX_DURATION).describe('Duration in beats'),
        velocity: z.number().int().min(0).max(127).optional().describe('Velocity 0-127, default 80'),
        articulation: z.enum(['normal', 'staccato', 'legato', 'accent', 'tenuto', 'ghost']).optional().describe('Articulation style'),
      })).max(MAX_NOTES).describe('Array of notes to add'),
    },
    async (args: { trackId: string; notes: Array<{ pitch: number; startBeat: number; duration: number; velocity?: number; articulation?: Articulation }> }) => {
      const fullNotes = args.notes.map((n) => ({
        pitch: n.pitch,
        startBeat: n.startBeat,
        duration: n.duration,
        velocity: n.velocity ?? DEFAULT_VELOCITY,
        ...(n.articulation ? { articulation: n.articulation } : {}),
      }));
      const added = state.addNotes(args.trackId, fullNotes);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ added: added.length, trackId: args.trackId }) }],
      };
    },
  );

  server.tool(
    'add_chord_progression',
    'Add a chord progression to a track. Chords can be Roman numerals (I, ii, V, etc.) resolved against the current key, or explicit {root, quality} objects.',
    {
      trackId: z.string().describe('ID of the track'),
      chords: z.array(z.object({
        chord: z.union([
          z.string().describe('Roman numeral (I, ii, IV, V, vi, etc.)'),
          z.object({
            root: z.string().describe('Root note name (C, F#, Bb, etc.)'),
            quality: z.enum([
              'major', 'minor', 'diminished', 'augmented',
              'major7', 'minor7', 'dominant7', 'sus2', 'sus4',
            ]).describe('Chord quality'),
          }),
        ]).describe('Chord as Roman numeral string or {root, quality} object'),
        startBeat: z.number().positive().max(MAX_BEAT).describe('Beat position (1-based)'),
        duration: z.number().positive().max(MAX_DURATION).describe('Duration in beats'),
        velocity: z.number().int().min(0).max(127).optional().describe('Velocity 0-127, default 80'),
        octave: z.number().int().min(0).max(9).optional().describe('Octave, default 4'),
      })).max(MAX_ARRAY).describe('Array of chord entries'),
    },
    async (args: {
      trackId: string;
      chords: Array<{
        chord: string | { root: string; quality: ChordQuality };
        startBeat: number;
        duration: number;
        velocity?: number;
        octave?: number;
      }>;
    }) => {
      const key = state.getComposition().metadata.key;
      const notes: { pitch: number; startBeat: number; duration: number; velocity: number }[] = [];

      for (const entry of args.chords) {
        const resolved: ChordSpec = resolveChord(
          entry.chord as ChordSpec | RomanNumeral,
          key,
        );
        const octave = entry.octave ?? DEFAULT_OCTAVE;
        const velocity = entry.velocity ?? DEFAULT_VELOCITY;
        const pitches = getChordPitches(resolved.root, resolved.quality, octave);

        for (const pitch of pitches) {
          notes.push({
            pitch,
            startBeat: entry.startBeat,
            duration: entry.duration,
            velocity,
          });
        }
      }

      const added = state.addNotes(args.trackId, notes);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ added: added.length, trackId: args.trackId, chordCount: args.chords.length }) }],
      };
    },
  );

  // ── Compositional Intelligence Tools ────────────────────────

  server.tool(
    'get_scale_pitches',
    'Get MIDI pitches for a scale. Modes: major, minor, harmonicMinor, melodicMinor, dorian, mixolydian, pentatonicMajor, pentatonicMinor, blues.',
    {
      root: z.string().describe('Root note name (C, F#, Bb, etc.)'),
      mode: z.enum(['major', 'minor', 'harmonicMinor', 'melodicMinor', 'dorian', 'mixolydian', 'pentatonicMajor', 'pentatonicMinor', 'blues']).describe('Scale mode'),
      octave: z.number().int().min(0).max(9).optional().describe('Octave, default 4'),
    },
    async (args: { root: string; mode: string; octave?: number }) => {
      const pitches = getScalePitches(args.root, args.mode, args.octave ?? DEFAULT_OCTAVE);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ root: args.root, mode: args.mode, octave: args.octave ?? DEFAULT_OCTAVE, pitches }) }],
      };
    },
  );

  server.tool(
    'clone_notes',
    'Copy notes from one beat range to another with optional transposition. Great for repeating patterns across sections.',
    {
      trackId: z.string().describe('Source track ID'),
      sourceStart: z.number().positive().max(MAX_BEAT).describe('Start beat of source range (inclusive)'),
      sourceEnd: z.number().positive().max(MAX_BEAT).describe('End beat of source range (exclusive)'),
      targetStart: z.number().positive().max(MAX_BEAT).describe('Start beat of target range'),
      transpose: z.number().int().min(-48).max(48).optional().describe('Semitones to transpose (default 0)'),
      targetTrackId: z.string().optional().describe('Target track ID (default: same track)'),
    },
    async (args: {
      trackId: string;
      sourceStart: number;
      sourceEnd: number;
      targetStart: number;
      transpose?: number;
      targetTrackId?: string;
    }) => {
      const composition = state.getComposition();
      const sourceTrack = composition.tracks.find(t => t.id === args.trackId);
      if (!sourceTrack) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: `Source track not found: ${args.trackId}` }) }],
          isError: true,
        };
      }

      const destTrackId = args.targetTrackId ?? args.trackId;
      if (args.targetTrackId) {
        const destTrack = composition.tracks.find(t => t.id === args.targetTrackId);
        if (!destTrack) {
          return {
            content: [{ type: 'text' as const, text: JSON.stringify({ error: `Destination track not found: ${args.targetTrackId}` }) }],
            isError: true,
          };
        }
      }
      const transpose = args.transpose ?? 0;
      const beatOffset = args.targetStart - args.sourceStart;

      const sourceNotes = sourceTrack.notes.filter(
        n => n.startBeat >= args.sourceStart && n.startBeat < args.sourceEnd
      );

      if (sourceNotes.length === 0) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ cloned: 0, message: 'No notes found in source range' }) }],
        };
      }

      let clampedCount = 0;
      const clonedNotes = sourceNotes.map(n => {
        const rawPitch = n.pitch + transpose;
        const clampedPitch = Math.max(0, Math.min(127, rawPitch));
        if (clampedPitch !== rawPitch) clampedCount++;
        return {
          pitch: clampedPitch,
          startBeat: n.startBeat + beatOffset,
          duration: n.duration,
          velocity: n.velocity,
          ...(n.articulation ? { articulation: n.articulation } : {}),
        };
      });

      const added = state.addNotes(destTrackId, clonedNotes);
      const result: Record<string, unknown> = { cloned: added.length, sourceTrackId: args.trackId, targetTrackId: destTrackId, transpose };
      if (clampedCount > 0) {
        result.warning = `${clampedCount} note(s) had pitch clamped to 0-127 range after transposition`;
      }
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(result) }],
      };
    },
  );

  server.tool(
    'add_arpeggio',
    'Generate arpeggiated notes from a chord. Patterns: up, down, updown, random. The chord can be a Roman numeral (resolved against the current key) or an explicit {root, quality} object.',
    {
      trackId: z.string().describe('Track ID'),
      chord: z.union([
        z.string().describe('Roman numeral (I, ii, IV, V, vi, etc.)'),
        z.object({
          root: z.string().describe('Root note name'),
          quality: z.enum([
            'major', 'minor', 'diminished', 'augmented',
            'major7', 'minor7', 'dominant7', 'sus2', 'sus4',
          ]).describe('Chord quality'),
        }),
      ]).describe('Chord as Roman numeral or {root, quality}'),
      startBeat: z.number().positive().max(MAX_BEAT).describe('Start beat (1-based)'),
      beats: z.number().positive().max(MAX_DURATION).describe('Total duration in beats for the arpeggio'),
      pattern: z.enum(['up', 'down', 'updown', 'random']).describe('Arpeggio pattern'),
      noteDuration: z.number().positive().max(MAX_DURATION).optional().describe('Duration of each arp note in beats (default 0.25)'),
      octave: z.number().int().min(0).max(9).optional().describe('Base octave (default 4)'),
      velocity: z.number().int().min(0).max(127).optional().describe('Velocity (default 80)'),
      octaveSpan: z.number().int().min(1).max(4).optional().describe('Number of octaves to span (default 1)'),
    },
    async (args: {
      trackId: string;
      chord: string | { root: string; quality: ChordQuality };
      startBeat: number;
      beats: number;
      pattern: 'up' | 'down' | 'updown' | 'random';
      noteDuration?: number;
      octave?: number;
      velocity?: number;
      octaveSpan?: number;
    }) => {
      const key = state.getComposition().metadata.key;
      const resolved: ChordSpec = resolveChord(
        args.chord as ChordSpec | RomanNumeral,
        key,
      );

      const baseOctave = args.octave ?? DEFAULT_OCTAVE;
      const velocity = args.velocity ?? DEFAULT_VELOCITY;
      const noteDuration = args.noteDuration ?? 0.25;
      const octaveSpan = args.octaveSpan ?? 1;

      // Build pitch pool across octave span
      const pitchPool: number[] = [];
      for (let oct = 0; oct < octaveSpan; oct++) {
        const chordPitches = getChordPitches(resolved.root, resolved.quality, baseOctave + oct);
        pitchPool.push(...chordPitches);
      }

      // Build sequence based on pattern
      let sequence: number[];
      switch (args.pattern) {
        case 'up':
          sequence = [...pitchPool];
          break;
        case 'down':
          sequence = [...pitchPool].reverse();
          break;
        case 'updown': {
          const up = [...pitchPool];
          const down = [...pitchPool].reverse().slice(1, -1);
          sequence = [...up, ...down];
          break;
        }
        case 'random':
          sequence = [...pitchPool];
          // Shuffle
          for (let i = sequence.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [sequence[i], sequence[j]] = [sequence[j], sequence[i]];
          }
          break;
      }

      if (sequence.length === 0) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: 'Empty chord pitch pool' }) }],
          isError: true,
        };
      }

      // Generate notes filling the beat range
      const notes: { pitch: number; startBeat: number; duration: number; velocity: number }[] = [];
      let beat = args.startBeat;
      let seqIdx = 0;
      const endBeat = args.startBeat + args.beats;

      while (beat < endBeat) {
        notes.push({
          pitch: sequence[seqIdx % sequence.length],
          startBeat: beat,
          duration: Math.min(noteDuration, endBeat - beat),
          velocity,
        });
        beat += noteDuration;
        seqIdx++;
      }

      const added = state.addNotes(args.trackId, notes);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify({ added: added.length, trackId: args.trackId, chord: `${resolved.root} ${resolved.quality}`, pattern: args.pattern }) }],
      };
    },
  );
}
