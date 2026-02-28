import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  resolveChord,
  getChordPitches,
  DEFAULT_VELOCITY,
  DEFAULT_OCTAVE,
} from '@midi-fractal/shared';
import type { ChordQuality, RomanNumeral, ChordSpec } from '@midi-fractal/shared';
import type { CompositionState } from '../state.js';
import type { WebSocketBridge } from '../ws-bridge.js';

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
        startBeat: z.number().positive().describe('Beat position (1-based)'),
        duration: z.number().positive().describe('Duration in beats'),
        velocity: z.number().int().min(0).max(127).optional().describe('Velocity 0-127, default 80'),
      })).describe('Array of notes to add'),
    },
    async (args: { trackId: string; notes: Array<{ pitch: number; startBeat: number; duration: number; velocity?: number }> }) => {
      const fullNotes = args.notes.map((n) => ({
        pitch: n.pitch,
        startBeat: n.startBeat,
        duration: n.duration,
        velocity: n.velocity ?? DEFAULT_VELOCITY,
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
        startBeat: z.number().positive().describe('Beat position (1-based)'),
        duration: z.number().positive().describe('Duration in beats'),
        velocity: z.number().int().min(0).max(127).optional().describe('Velocity 0-127, default 80'),
        octave: z.number().int().min(0).max(9).optional().describe('Octave, default 4'),
      })).describe('Array of chord entries'),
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
}
