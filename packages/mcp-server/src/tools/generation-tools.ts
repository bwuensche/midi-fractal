import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type {
  ChordQuality,
  ChordSpec,
  RomanNumeral,
  VoicingType,
  TextureType,
  HarmonicEvent,
  MelodyContour,
  RhythmDensity,
  BassStyle,
  CountermelodyTechnique,
  DrumGenre,
  FillType,
  GeneratedNote,
} from '@midi-fractal/shared';
import {
  generateVoicing,
  analyzeHarmony,
  suggestArrangement,
  generateTexture,
  generateMelody,
  generateBassLine,
  generateCountermelody,
  generateDrumPattern,
  applyGroove,
  generateFill,
  resolveChord,
  getChordPitches,
} from '@midi-fractal/shared';
import type { CompositionState } from '../state.js';
import type { WebSocketBridge } from '../ws-bridge.js';
import { MAX_BEAT, MAX_DURATION } from './validation-constants.js';

const chordSchema = z.union([
  z.string().describe('Roman numeral (I, ii, IV, V, vi, etc.)'),
  z.object({
    root: z.string().describe('Root note name (C, F#, Bb, etc.)'),
    quality: z.enum([
      'major', 'minor', 'diminished', 'augmented',
      'major7', 'minor7', 'dominant7', 'sus2', 'sus4',
    ]).describe('Chord quality'),
  }),
]);

export function registerGenerationTools(
  server: McpServer,
  state: CompositionState,
  bridge: WebSocketBridge,
): void {

  // ── 1. generate_voicing ───────────────────────────────────

  server.tool(
    'generate_voicing',
    'Generate a chord voicing in the current key. Voicing types: close, open, drop-2, drop-3, spread, shell. Optionally provide previousPitches for smooth voice leading between chords.',
    {
      chord: chordSchema.describe('Chord as Roman numeral or {root, quality}'),
      voicingType: z.enum(['close', 'open', 'drop-2', 'drop-3', 'spread', 'shell'])
        .describe('Voicing style'),
      octave: z.number().int().min(0).max(9).optional()
        .describe('Base octave (default 4)'),
      previousPitches: z.array(z.number().int().min(0).max(127)).optional()
        .describe('Previous chord pitches for voice leading'),
    },
    async (args: {
      chord: string | { root: string; quality: ChordQuality };
      voicingType: VoicingType;
      octave?: number;
      previousPitches?: number[];
    }) => {
      const key = state.getComposition().metadata.key;

      try {
        const pitches = generateVoicing(key, {
          voicingType: args.voicingType,
          chord: args.chord as ChordSpec | RomanNumeral,
          octave: args.octave,
          previousPitches: args.previousPitches,
        });

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify({
              pitches,
              voicingType: args.voicingType,
              key: `${key.root} ${key.mode}`,
              noteCount: pitches.length,
            }),
          }],
        };
      } catch (err) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: String(err) }) }],
          isError: true,
        };
      }
    },
  );

  // ── 2. analyze_harmony ────────────────────────────────────

  server.tool(
    'analyze_harmony',
    'Analyze the harmony of existing notes. Detects chords, cadences (authentic, plagal, deceptive, half), and computes a tension curve. Optionally filter by trackId.',
    {
      trackId: z.string().optional()
        .describe('Track ID to analyze (omit for all tracks)'),
      startBeat: z.number().positive().max(MAX_BEAT).optional()
        .describe('Start beat to filter notes (inclusive)'),
      endBeat: z.number().positive().max(MAX_BEAT).optional()
        .describe('End beat to filter notes (exclusive)'),
    },
    async (args: {
      trackId?: string;
      startBeat?: number;
      endBeat?: number;
    }) => {
      const composition = state.getComposition();
      const key = composition.metadata.key;

      // Gather notes from the specified track or all tracks
      let notes = args.trackId
        ? composition.tracks
            .filter(t => t.id === args.trackId)
            .flatMap(t => t.notes)
        : composition.tracks.flatMap(t => t.notes);

      // Filter by beat range if specified
      if (args.startBeat !== undefined) {
        notes = notes.filter(n => n.startBeat >= args.startBeat!);
      }
      if (args.endBeat !== undefined) {
        notes = notes.filter(n => n.startBeat < args.endBeat!);
      }

      if (notes.length === 0) {
        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify({
              error: 'No notes found in the specified range',
              trackId: args.trackId ?? 'all',
            }),
          }],
        };
      }

      const result = analyzeHarmony(notes, key);

      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify({
            key: `${key.root} ${key.mode}`,
            notesAnalyzed: notes.length,
            detectedChords: result.detectedChords,
            cadences: result.cadences,
            tensionCurve: result.tensionCurve,
          }),
        }],
      };
    },
  );

  // ── 3. suggest_arrangement ────────────────────────────────

  server.tool(
    'suggest_arrangement',
    'Get a genre-based arrangement suggestion with instruments, sections, tempo, key, visual theme, and visualization mode. Genres: jazz, electronic, ambient, rock, classical, hip-hop, world.',
    {
      genre: z.string()
        .describe('Genre (jazz, electronic, ambient, rock, classical, hip-hop, world)'),
      duration: z.number().positive().max(MAX_DURATION)
        .describe('Duration in beats'),
      mood: z.string()
        .describe('Mood descriptor (e.g. "energetic", "calm", "dark", "uplifting")'),
    },
    async (args: { genre: string; duration: number; mood: string }) => {
      const suggestion = suggestArrangement(args.genre, args.duration, args.mood);

      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify(suggestion),
        }],
      };
    },
  );

  // ── 4. generate_texture ───────────────────────────────────

  server.tool(
    'generate_texture',
    'Generate textural notes for atmospheric layers. Types: pad-sustain (long held chords), drone (sustained root), shimmer (high-register sparse arpeggios), evolving-chord (voice-led chord changes), granular (many tiny notes). Reads harmonic rhythm from the blueprint if available.',
    {
      trackId: z.string().describe('Target track ID'),
      type: z.enum(['pad-sustain', 'drone', 'shimmer', 'evolving-chord', 'granular'])
        .describe('Texture type'),
      startBeat: z.number().positive().max(MAX_BEAT).describe('Start beat (1-based)'),
      beats: z.number().positive().max(MAX_DURATION).describe('Duration in beats'),
      octave: z.number().int().min(0).max(9).optional()
        .describe('Base octave (default 4)'),
      density: z.number().min(0).max(1).optional()
        .describe('Note density 0-1 (default 0.5)'),
    },
    async (args: {
      trackId: string;
      type: TextureType;
      startBeat: number;
      beats: number;
      octave?: number;
      density?: number;
    }) => {
      const composition = state.getComposition();
      const key = composition.metadata.key;

      // Get harmonic rhythm from blueprint if available
      const blueprint = state.getBlueprint();
      let harmonicRhythm: HarmonicEvent[] = [];
      if (blueprint) {
        // Filter harmonic events that overlap our beat range
        const endBeat = args.startBeat + args.beats;
        harmonicRhythm = blueprint.harmonicRhythm.filter(
          h => h.startBeat < endBeat && (h.startBeat + h.duration) > args.startBeat
        );
      }

      try {
        const generatedNotes = generateTexture(key, harmonicRhythm, {
          type: args.type,
          startBeat: args.startBeat,
          beats: args.beats,
          octave: args.octave,
          density: args.density,
        });

        if (generatedNotes.length === 0) {
          return {
            content: [{
              type: 'text' as const,
              text: JSON.stringify({
                added: 0,
                message: 'No notes generated. Try a different texture type or ensure harmonic rhythm is set via blueprint.',
              }),
            }],
          };
        }

        // Add notes to the track
        const notesForTrack = generatedNotes.map(n => ({
          pitch: n.pitch,
          startBeat: n.startBeat,
          duration: n.duration,
          velocity: n.velocity,
          ...(n.articulation ? { articulation: n.articulation } : {}),
        }));

        const added = state.addNotes(args.trackId, notesForTrack);

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify({
              added: added.length,
              trackId: args.trackId,
              textureType: args.type,
              beatRange: `${args.startBeat}-${args.startBeat + args.beats}`,
              density: args.density ?? 0.5,
              usedBlueprint: harmonicRhythm.length > 0,
            }),
          }],
        };
      } catch (err) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: String(err) }) }],
          isError: true,
        };
      }
    },
  );

  // ── 5. generate_melody ──────────────────────────────────────

  server.tool(
    'generate_melody',
    'Generate a melodic line using contour shapes and scale pitches. Contours: arch, ascending, descending, wave, plateau, valley, random. Auto-reads key from composition. If a blueprint exists, chord tones from harmonic rhythm are emphasized on strong beats.',
    {
      trackId: z.string().describe('Target track ID'),
      contour: z.enum(['arch', 'ascending', 'descending', 'wave', 'plateau', 'valley', 'random'])
        .describe('Melodic contour shape'),
      startBeat: z.number().positive().max(MAX_BEAT).describe('Start beat (1-based)'),
      beats: z.number().positive().max(MAX_DURATION).describe('Duration in beats'),
      rhythmDensity: z.enum(['sparse', 'moderate', 'dense', 'very-dense']).optional()
        .describe('Note density (default: moderate)'),
      octave: z.number().int().min(0).max(9).optional()
        .describe('Base octave (default 4)'),
      scaleMode: z.string().optional()
        .describe('Scale mode override (major, minor, dorian, pentatonicMinor, blues, etc.)'),
      phraseLength: z.number().positive().optional()
        .describe('Beats per phrase (default 4)'),
      restProbability: z.number().min(0).max(1).optional()
        .describe('Chance of rest instead of note, 0-1 (default 0.1)'),
    },
    async (args: {
      trackId: string;
      contour: MelodyContour;
      startBeat: number;
      beats: number;
      rhythmDensity?: RhythmDensity;
      octave?: number;
      scaleMode?: string;
      phraseLength?: number;
      restProbability?: number;
    }) => {
      const composition = state.getComposition();
      const key = composition.metadata.key;

      // Build chord tones from blueprint harmonic rhythm if available
      let chordTones: { startBeat: number; pitches: number[] }[] | undefined;
      const blueprint = state.getBlueprint();
      if (blueprint && blueprint.harmonicRhythm.length > 0) {
        const endBeat = args.startBeat + args.beats;
        const relevantChords = blueprint.harmonicRhythm.filter(
          h => h.startBeat < endBeat && (h.startBeat + h.duration) > args.startBeat
        );
        chordTones = relevantChords.map(h => {
          const resolved = resolveChord(h.chord, key);
          const pitches = getChordPitches(resolved.root, resolved.quality, args.octave ?? 4);
          return { startBeat: h.startBeat, pitches };
        });
      }

      try {
        const generatedNotes = generateMelody(key, {
          contour: args.contour,
          startBeat: args.startBeat,
          beats: args.beats,
          rhythmDensity: args.rhythmDensity,
          octave: args.octave,
          scaleMode: args.scaleMode,
          phraseLength: args.phraseLength,
          restProbability: args.restProbability,
        }, chordTones);

        if (generatedNotes.length === 0) {
          return {
            content: [{ type: 'text' as const, text: JSON.stringify({ added: 0, message: 'No notes generated' }) }],
          };
        }

        const added = state.addNotes(args.trackId, generatedNotes.map(n => ({
          pitch: n.pitch,
          startBeat: n.startBeat,
          duration: n.duration,
          velocity: n.velocity,
        })));

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify({
              added: added.length,
              trackId: args.trackId,
              contour: args.contour,
              beatRange: `${args.startBeat}-${args.startBeat + args.beats}`,
              usedChordTones: !!chordTones && chordTones.length > 0,
            }),
          }],
        };
      } catch (err) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: String(err) }) }],
          isError: true,
        };
      }
    },
  );

  // ── 6. generate_bass_line ───────────────────────────────────

  server.tool(
    'generate_bass_line',
    'Generate a bass line in the current key. Styles: walking (quarter note jazz walking bass), root-fifth (alternating root and fifth), arpeggio (arpeggiated chord tones), pedal (sustained root), octave (alternating octaves). Reads harmonic rhythm from the blueprint.',
    {
      trackId: z.string().describe('Target track ID'),
      style: z.enum(['walking', 'root-fifth', 'arpeggio', 'pedal', 'octave'])
        .describe('Bass line style'),
      startBeat: z.number().positive().max(MAX_BEAT).describe('Start beat (1-based)'),
      beats: z.number().positive().max(MAX_DURATION).describe('Duration in beats'),
      octave: z.number().int().min(0).max(9).optional()
        .describe('Base octave (default 2)'),
    },
    async (args: {
      trackId: string;
      style: BassStyle;
      startBeat: number;
      beats: number;
      octave?: number;
    }) => {
      const composition = state.getComposition();
      const key = composition.metadata.key;

      // Get harmonic rhythm from blueprint
      const blueprint = state.getBlueprint();
      let harmonicRhythm: HarmonicEvent[] = [];
      if (blueprint) {
        const endBeat = args.startBeat + args.beats;
        harmonicRhythm = blueprint.harmonicRhythm.filter(
          h => h.startBeat < endBeat && (h.startBeat + h.duration) > args.startBeat
        );
      }

      try {
        const generatedNotes = generateBassLine(key, harmonicRhythm, {
          style: args.style,
          startBeat: args.startBeat,
          beats: args.beats,
          octave: args.octave,
        });

        if (generatedNotes.length === 0) {
          return {
            content: [{ type: 'text' as const, text: JSON.stringify({ added: 0, message: 'No notes generated' }) }],
          };
        }

        const added = state.addNotes(args.trackId, generatedNotes.map(n => ({
          pitch: n.pitch,
          startBeat: n.startBeat,
          duration: n.duration,
          velocity: n.velocity,
        })));

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify({
              added: added.length,
              trackId: args.trackId,
              style: args.style,
              beatRange: `${args.startBeat}-${args.startBeat + args.beats}`,
              usedBlueprint: harmonicRhythm.length > 0,
            }),
          }],
        };
      } catch (err) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: String(err) }) }],
          isError: true,
        };
      }
    },
  );

  // ── 7. add_countermelody ────────────────────────────────────

  server.tool(
    'add_countermelody',
    'Generate a countermelody based on existing notes in a source track. Techniques: contrary-motion (mirrors source direction), oblique (holds while source moves), rhythmic-complement (fills gaps in source), imitation (delayed canon with interval offset).',
    {
      trackId: z.string().describe('Target track ID for the countermelody'),
      sourceTrackId: z.string().describe('Source track ID to base the countermelody on'),
      technique: z.enum(['contrary-motion', 'oblique', 'rhythmic-complement', 'imitation'])
        .describe('Countermelody technique'),
      startBeat: z.number().positive().max(MAX_BEAT).describe('Start beat (1-based)'),
      beats: z.number().positive().max(MAX_DURATION).describe('Duration in beats'),
      interval: z.number().int().min(-24).max(24).optional()
        .describe('Semitone offset (default varies by technique)'),
      octave: z.number().int().min(0).max(9).optional()
        .describe('Base octave for scale pitches (default 4)'),
    },
    async (args: {
      trackId: string;
      sourceTrackId: string;
      technique: CountermelodyTechnique;
      startBeat: number;
      beats: number;
      interval?: number;
      octave?: number;
    }) => {
      const composition = state.getComposition();
      const key = composition.metadata.key;

      // Get notes from the source track
      const sourceTrack = composition.tracks.find(t => t.id === args.sourceTrackId);
      if (!sourceTrack) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: `Source track not found: ${args.sourceTrackId}` }) }],
          isError: true,
        };
      }

      try {
        const generatedNotes = generateCountermelody(sourceTrack.notes, key, {
          technique: args.technique,
          sourceTrackId: args.sourceTrackId,
          startBeat: args.startBeat,
          beats: args.beats,
          interval: args.interval,
          octave: args.octave,
        });

        if (generatedNotes.length === 0) {
          return {
            content: [{
              type: 'text' as const,
              text: JSON.stringify({
                added: 0,
                message: 'No countermelody notes generated. Ensure the source track has notes in the specified beat range.',
              }),
            }],
          };
        }

        const added = state.addNotes(args.trackId, generatedNotes.map(n => ({
          pitch: n.pitch,
          startBeat: n.startBeat,
          duration: n.duration,
          velocity: n.velocity,
        })));

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify({
              added: added.length,
              trackId: args.trackId,
              sourceTrackId: args.sourceTrackId,
              technique: args.technique,
              beatRange: `${args.startBeat}-${args.startBeat + args.beats}`,
            }),
          }],
        };
      } catch (err) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: String(err) }) }],
          isError: true,
        };
      }
    },
  );

  // ── 8. generate_drum_pattern ────────────────────────────────

  server.tool(
    'generate_drum_pattern',
    'Generate a drum pattern using GM drum mapping. Genres: rock, jazz, funk, latin, electronic, hip-hop, reggae, bossa-nova, halftime. Energy controls complexity and ghost notes. Swing shifts offbeats. FillFrequency adds fills at phrase boundaries.',
    {
      trackId: z.string().describe('Target track ID (must be a drums track)'),
      genre: z.enum(['rock', 'jazz', 'funk', 'latin', 'electronic', 'hip-hop', 'reggae', 'bossa-nova', 'halftime'])
        .describe('Drum genre preset'),
      startBeat: z.number().positive().max(MAX_BEAT).describe('Start beat (1-based)'),
      beats: z.number().positive().max(MAX_DURATION).describe('Duration in beats'),
      energy: z.number().min(0).max(1).optional()
        .describe('Complexity/intensity 0-1 (default 0.5)'),
      swing: z.number().min(0).max(100).optional()
        .describe('Swing amount 0-100 (default 0, 50=light shuffle, 100=full triplet)'),
      fillFrequency: z.number().min(0).max(1).optional()
        .describe('Probability of fills at phrase boundaries, 0-1 (default 0)'),
    },
    async (args: {
      trackId: string;
      genre: DrumGenre;
      startBeat: number;
      beats: number;
      energy?: number;
      swing?: number;
      fillFrequency?: number;
    }) => {
      try {
        const generatedNotes = generateDrumPattern({
          genre: args.genre,
          startBeat: args.startBeat,
          beats: args.beats,
          energy: args.energy,
          swing: args.swing,
          fillFrequency: args.fillFrequency,
        });

        if (generatedNotes.length === 0) {
          return {
            content: [{ type: 'text' as const, text: JSON.stringify({ added: 0, message: 'No drum notes generated' }) }],
          };
        }

        const added = state.addNotes(args.trackId, generatedNotes.map(n => ({
          pitch: n.pitch,
          startBeat: n.startBeat,
          duration: n.duration,
          velocity: n.velocity,
        })));

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify({
              added: added.length,
              trackId: args.trackId,
              genre: args.genre,
              beatRange: `${args.startBeat}-${args.startBeat + args.beats}`,
              energy: args.energy ?? 0.5,
              swing: args.swing ?? 0,
            }),
          }],
        };
      } catch (err) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: String(err) }) }],
          isError: true,
        };
      }
    },
  );

  // ── 9. apply_groove ─────────────────────────────────────────

  server.tool(
    'apply_groove',
    'Apply swing and syncopation to existing notes in a beat range. Reads notes from the track, adjusts timing, and replaces them. Does not change pitches or velocities.',
    {
      trackId: z.string().describe('Track ID'),
      startBeat: z.number().positive().max(MAX_BEAT).describe('Start of beat range (inclusive)'),
      endBeat: z.number().positive().max(MAX_BEAT).describe('End of beat range (exclusive)'),
      swing: z.number().min(0).max(100).describe('Swing amount 0-100 (0=straight, 50=light, 100=full triplet)'),
      syncopation: z.number().min(0).max(1).optional()
        .describe('Timing randomization 0-1 (default 0)'),
    },
    async (args: {
      trackId: string;
      startBeat: number;
      endBeat: number;
      swing: number;
      syncopation?: number;
    }) => {
      const composition = state.getComposition();
      const track = composition.tracks.find(t => t.id === args.trackId);
      if (!track) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: `Track not found: ${args.trackId}` }) }],
          isError: true,
        };
      }

      // Get notes in the beat range
      const notesInRange = track.notes.filter(
        n => n.startBeat >= args.startBeat && n.startBeat < args.endBeat
      );

      if (notesInRange.length === 0) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ modified: 0, message: 'No notes found in the specified range' }) }],
        };
      }

      // Convert Note[] to GeneratedNote[] for applyGroove
      const generatedNotes: GeneratedNote[] = notesInRange.map(n => ({
        pitch: n.pitch,
        startBeat: n.startBeat,
        duration: n.duration,
        velocity: n.velocity,
      }));

      try {
        const groovedNotes = applyGroove(generatedNotes, {
          swing: args.swing,
          syncopation: args.syncopation,
        });

        // Replace notes in the range with grooved versions
        const replaced = state.replaceNotesInRange(
          args.trackId,
          args.startBeat,
          args.endBeat,
          groovedNotes.map(n => ({
            pitch: n.pitch,
            startBeat: n.startBeat,
            duration: n.duration,
            velocity: n.velocity,
          })),
        );

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify({
              modified: replaced.length,
              trackId: args.trackId,
              beatRange: `${args.startBeat}-${args.endBeat}`,
              swing: args.swing,
              syncopation: args.syncopation ?? 0,
            }),
          }],
        };
      } catch (err) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: String(err) }) }],
          isError: true,
        };
      }
    },
  );

  // ── 10. generate_fill ───────────────────────────────────────

  server.tool(
    'generate_fill',
    'Generate a drum fill for transitions. Types: crash (cymbal + kick), snare-roll (accelerating snare), tom-cascade (descending toms), buildup (increasing density), breakdown (sparse trailing off).',
    {
      trackId: z.string().describe('Target track ID (must be a drums track)'),
      type: z.enum(['crash', 'snare-roll', 'tom-cascade', 'buildup', 'breakdown'])
        .describe('Fill type'),
      startBeat: z.number().positive().max(MAX_BEAT).describe('Start beat (1-based)'),
      beats: z.number().positive().max(MAX_DURATION).describe('Duration in beats'),
      intensity: z.number().min(0).max(1).optional()
        .describe('Fill intensity 0-1 (default 0.7)'),
    },
    async (args: {
      trackId: string;
      type: FillType;
      startBeat: number;
      beats: number;
      intensity?: number;
    }) => {
      try {
        const generatedNotes = generateFill({
          type: args.type,
          startBeat: args.startBeat,
          beats: args.beats,
          intensity: args.intensity,
        });

        if (generatedNotes.length === 0) {
          return {
            content: [{ type: 'text' as const, text: JSON.stringify({ added: 0, message: 'No fill notes generated' }) }],
          };
        }

        const added = state.addNotes(args.trackId, generatedNotes.map(n => ({
          pitch: n.pitch,
          startBeat: n.startBeat,
          duration: n.duration,
          velocity: n.velocity,
        })));

        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify({
              added: added.length,
              trackId: args.trackId,
              fillType: args.type,
              beatRange: `${args.startBeat}-${args.startBeat + args.beats}`,
              intensity: args.intensity ?? 0.7,
            }),
          }],
        };
      } catch (err) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: String(err) }) }],
          isError: true,
        };
      }
    },
  );
}
