import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type {
  CompositionBlueprint,
  HarmonicEvent,
  Motif,
  ArrangementDirective,
  EnergyPoint,
  VisualDirective,
  MotifVariation,
  AutomatableParam,
  ChordQuality,
  ChordSpec,
  RomanNumeral,
  PhraseSpec,
  EmotionalIntent,
} from '@midi-fractal/shared';
import {
  applyMotifVariation,
  getEnergyAtBeat,
  resolveChord,
  getChordPitches,
  pitchClass,
} from '@midi-fractal/shared';
import type { CompositionState } from '../state.js';
import type { WebSocketBridge } from '../ws-bridge.js';
import { MAX_BEAT, MAX_DURATION, MAX_STRING, MAX_ARRAY } from './validation-constants.js';

const chordSchema = z.union([
  z.string().describe('Roman numeral (I, ii, IV, V, vi, etc.)'),
  z.object({
    root: z.string().describe('Root note name'),
    quality: z.enum([
      'major', 'minor', 'diminished', 'augmented',
      'major7', 'minor7', 'dominant7', 'sus2', 'sus4',
    ]).describe('Chord quality'),
  }),
]);

const instrumentTypeEnum = z.enum([
  'piano', 'strings', 'bass', 'synth', 'drums',
  'organ', 'bells', 'pluck', 'pad', 'lead',
  'brass', 'woodwind', 'marimba', 'harp',
  'guitar', 'sitar', 'kalimba',
  'cello', 'flute', 'choir', 'subbass', 'wobble',
  'timpani', 'tabla', 'vibraphone', 'clavinet',
  'harpsichord', 'steelpan', 'noise', 'accordion',
  'glockenspiel', 'rain', 'wind', 'ocean',
  'musicbox', 'rhodes', 'supersaw', 'didgeridoo',
]);

const visualModeEnum = z.enum([
  'julia', 'mandelbrot', 'domain-warp', 'voronoi',
  'flow-field', 'kaleidoscope', 'reaction-diffusion',
  'constellation', 'eq-landscape',
]);

const interpolationEnum = z.enum(['linear', 'exponential', 'step', 'smooth']);

const automatableParamEnum = z.enum([
  'volume', 'pan', 'filterCutoff', 'filterResonance',
  'reverbWet', 'delayWet', 'delayFeedback', 'distortion',
  'chorusWet', 'tempo',
]);

export function registerBlueprintTools(
  server: McpServer,
  state: CompositionState,
  bridge: WebSocketBridge,
): void {

  // ── 1. set_blueprint ──────────────────────────────────────

  server.tool(
    'set_blueprint',
    'Create the compositional blueprint — the master plan for the entire song. Auto-generates sections from arrangement directives + energy curve. Call this BEFORE writing any notes.',
    {
      description: z.string().max(MAX_STRING).describe('Brief description of the composition'),
      genre: z.string().max(MAX_STRING).describe('Genre (e.g. "ambient", "jazz", "electronic")'),
      mood: z.string().max(MAX_STRING).describe('Mood (e.g. "contemplative", "energetic", "dark")'),
      harmonicRhythm: z.array(z.object({
        chord: chordSchema.describe('Chord as Roman numeral or {root, quality}'),
        startBeat: z.number().positive().max(MAX_BEAT).describe('Start beat (1-based)'),
        duration: z.number().positive().max(MAX_DURATION).describe('Duration in beats'),
      })).max(MAX_ARRAY).describe('Harmonic rhythm — the chord progression over time'),
      energyCurve: z.array(z.object({
        beat: z.number().positive().max(MAX_BEAT).describe('Beat position'),
        energy: z.number().min(0).max(1).describe('Energy level 0.0-1.0'),
        curve: interpolationEnum.describe('Interpolation mode to this point'),
      })).max(MAX_ARRAY).describe('Energy arc — controls dynamics, post-processing, and automation'),
      motifs: z.array(z.object({
        id: z.string().max(MAX_STRING).describe('Unique motif ID'),
        name: z.string().max(MAX_STRING).describe('Motif name (e.g. "main-theme")'),
        intervals: z.array(z.number()).max(MAX_ARRAY).describe('Semitone intervals from root, e.g. [0, 2, 4, 7]'),
        rhythm: z.array(z.number().positive()).max(MAX_ARRAY).describe('Durations in beats, e.g. [0.5, 0.5, 1, 1]'),
        character: z.string().max(MAX_STRING).describe('Role: "main-theme", "counter-melody", "riff", "hook", "fill"'),
      })).max(MAX_ARRAY).describe('Musical motifs — reusable melodic fragments'),
      arrangement: z.array(z.object({
        startBeat: z.number().positive().max(MAX_BEAT).describe('Start beat'),
        endBeat: z.number().positive().max(MAX_BEAT).describe('End beat (exclusive)'),
        instruments: z.array(instrumentTypeEnum).describe('Active instruments in this section'),
        density: z.enum(['sparse', 'moderate', 'dense', 'tutti']).describe('Arrangement density'),
        dynamic: z.enum(['pp', 'p', 'mp', 'mf', 'f', 'ff']).describe('Dynamic marking'),
      })).max(MAX_ARRAY).describe('Arrangement directives — who plays when and how'),
      visualNarrative: z.array(z.object({
        startBeat: z.number().positive().max(MAX_BEAT).describe('Start beat'),
        endBeat: z.number().positive().max(MAX_BEAT).describe('End beat (exclusive)'),
        mode: visualModeEnum.optional().describe('Visualization mode override'),
        theme: z.string().max(MAX_STRING).optional().describe('Visual theme ID override'),
      })).max(MAX_ARRAY).describe('Visual narrative — mode and theme changes over time'),
    },
    async (args) => {
      const blueprint: CompositionBlueprint = {
        id: crypto.randomUUID(),
        description: args.description,
        genre: args.genre,
        mood: args.mood,
        harmonicRhythm: args.harmonicRhythm as HarmonicEvent[],
        energyCurve: args.energyCurve as EnergyPoint[],
        motifs: args.motifs as Motif[],
        arrangement: args.arrangement as ArrangementDirective[],
        visualNarrative: args.visualNarrative as VisualDirective[],
      };

      state.setBlueprint(blueprint);

      const sections = state.getSections();
      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify({
            blueprintId: blueprint.id,
            motifCount: blueprint.motifs.length,
            harmonicEvents: blueprint.harmonicRhythm.length,
            energyPoints: blueprint.energyCurve.length,
            arrangementSections: blueprint.arrangement.length,
            autoGeneratedSections: sections.length,
            sections: sections.map(s => ({ name: s.name, type: s.type, beats: `${s.startBeat}-${s.endBeat}`, energy: s.energyLevel.toFixed(2) })),
          }),
        }],
      };
    },
  );

  // ── 2. get_blueprint ──────────────────────────────────────

  server.tool(
    'get_blueprint',
    'Get the full compositional blueprint. Call this before writing any notes to understand the song plan, harmonic rhythm, motifs, and arrangement.',
    {},
    async () => {
      const blueprint = state.getBlueprint();
      if (!blueprint) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: 'No blueprint set. Ask the composer to call set_blueprint first.' }) }],
        };
      }
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(blueprint) }],
      };
    },
  );

  // ── 3. get_harmonic_context ───────────────────────────────

  server.tool(
    'get_harmonic_context',
    'Get the harmonic context for a beat range — chords, scale pitches, motifs, density, dynamic, and energy level. Essential for writing harmonically coherent parts.',
    {
      startBeat: z.number().positive().max(MAX_BEAT).describe('Start of beat range (inclusive)'),
      endBeat: z.number().positive().max(MAX_BEAT).describe('End of beat range (exclusive)'),
    },
    async (args: { startBeat: number; endBeat: number }) => {
      const context = state.getHarmonicContext(args.startBeat, args.endBeat);
      return {
        content: [{ type: 'text' as const, text: JSON.stringify(context) }],
      };
    },
  );

  // ── 4. add_notes_from_motif ───────────────────────────────

  server.tool(
    'add_notes_from_motif',
    'Generate notes from a blueprint motif with classical variation techniques. Velocity auto-scales by the energy curve.',
    {
      trackId: z.string().describe('Target track ID'),
      motifId: z.string().max(MAX_STRING).describe('Motif ID from the blueprint'),
      startBeat: z.number().positive().max(MAX_BEAT).describe('Start beat for the motif (1-based)'),
      rootPitch: z.number().int().min(0).max(127).describe('Root MIDI pitch for the motif'),
      variation: z.enum(['exact', 'augmented', 'diminished', 'retrograde', 'inverted'])
        .optional().describe('Variation technique (default: exact)'),
      velocityBase: z.number().int().min(1).max(127).optional()
        .describe('Base velocity (default: 80, auto-scaled by energy curve)'),
    },
    async (args: {
      trackId: string;
      motifId: string;
      startBeat: number;
      rootPitch: number;
      variation?: MotifVariation;
      velocityBase?: number;
    }) => {
      const blueprint = state.getBlueprint();
      if (!blueprint) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: 'No blueprint set' }) }],
          isError: true,
        };
      }

      const motif = blueprint.motifs.find(m => m.id === args.motifId);
      if (!motif) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: `Motif not found: ${args.motifId}`, available: blueprint.motifs.map(m => m.id) }) }],
          isError: true,
        };
      }

      const variation = args.variation ?? 'exact';
      const baseVelocity = args.velocityBase ?? 80;

      // Apply the motif variation
      const motifNotes = applyMotifVariation(motif, variation, args.rootPitch);

      // Build notes with energy-scaled velocity
      let currentBeat = args.startBeat;
      const notes = motifNotes.map(mn => {
        const energy = getEnergyAtBeat(blueprint.energyCurve, currentBeat);
        // Scale velocity: energy 0 = 60% of base, energy 1 = 120% of base
        const scaledVelocity = Math.max(1, Math.min(127,
          Math.round(baseVelocity * (0.6 + energy * 0.6))
        ));
        const note = {
          pitch: mn.pitch,
          startBeat: currentBeat,
          duration: mn.duration,
          velocity: scaledVelocity,
        };
        currentBeat += mn.duration;
        return note;
      });

      const added = state.addNotes(args.trackId, notes);
      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify({
            added: added.length,
            trackId: args.trackId,
            motif: motif.name,
            variation,
            beatRange: `${args.startBeat}-${currentBeat}`,
          }),
        }],
      };
    },
  );

  // ── 5. generate_section_automation ────────────────────────

  server.tool(
    'generate_section_automation',
    'Auto-generate automation by sampling the energy curve. Maps energy to parameter-appropriate ranges. Solves the problem of nobody using automation manually.',
    {
      trackId: z.string().describe('Track ID (use "global" for tempo)'),
      startBeat: z.number().positive().max(MAX_BEAT).describe('Start beat'),
      endBeat: z.number().positive().max(MAX_BEAT).describe('End beat'),
      params: z.array(automatableParamEnum).max(MAX_ARRAY).describe('Parameters to automate'),
      intensity: z.number().min(0).max(1).optional()
        .describe('How dramatic the automation (0=subtle, 1=full range). Default 0.7'),
    },
    async (args: {
      trackId: string;
      startBeat: number;
      endBeat: number;
      params: AutomatableParam[];
      intensity?: number;
    }) => {
      const blueprint = state.getBlueprint();
      if (!blueprint || blueprint.energyCurve.length === 0) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: 'No blueprint or energy curve set' }) }],
          isError: true,
        };
      }

      const intensity = args.intensity ?? 0.7;

      // Parameter ranges: [minAtEnergy0, maxAtEnergy1]
      const paramRanges: Record<string, { min: number; max: number; curve: 'linear' | 'exponential' | 'smooth' }> = {
        volume:           { min: 0.3, max: 1.0, curve: 'linear' },
        pan:              { min: 0.0, max: 0.0, curve: 'linear' }, // pan stays centered by default
        filterCutoff:     { min: 200, max: 18000, curve: 'exponential' },
        filterResonance:  { min: 0, max: 8, curve: 'linear' },
        reverbWet:        { min: 0.1, max: 0.8, curve: 'smooth' },
        delayWet:         { min: 0.0, max: 0.5, curve: 'smooth' },
        delayFeedback:    { min: 0.1, max: 0.7, curve: 'linear' },
        distortion:       { min: 0.0, max: 0.6, curve: 'linear' },
        chorusWet:        { min: 0.0, max: 0.5, curve: 'linear' },
        tempo:            { min: -6, max: 6, curve: 'smooth' }, // relative BPM offset
      };

      const lanesCreated: string[] = [];

      for (const param of args.params) {
        const range = paramRanges[param];
        if (!range) continue;

        // Sample energy curve at every 2 beats
        const points: { beat: number; value: number; curve: 'linear' | 'exponential' | 'smooth' }[] = [];
        const step = 2;

        for (let beat = args.startBeat; beat <= args.endBeat; beat += step) {
          const energy = getEnergyAtBeat(blueprint.energyCurve, beat);

          let value: number;
          if (param === 'tempo') {
            // Tempo: offset from current BPM based on energy
            const baseTempo = state.getComposition().metadata.tempo;
            const offset = range.min + (range.max - range.min) * energy * intensity;
            value = baseTempo + offset;
          } else {
            // Interpolate between min and max based on energy * intensity
            const effectiveRange = (range.max - range.min) * intensity;
            value = range.min + effectiveRange * energy;
          }

          points.push({ beat, value, curve: range.curve });
        }

        if (points.length > 0) {
          state.addAutomation(args.trackId, param, points);
          lanesCreated.push(param);
        }
      }

      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify({
            trackId: args.trackId,
            lanesCreated,
            beatRange: `${args.startBeat}-${args.endBeat}`,
            intensity,
            pointsPerLane: Math.ceil((args.endBeat - args.startBeat) / 2) + 1,
          }),
        }],
      };
    },
  );

  // ── 6. add_phrase ───────────────────────────────────────────

  server.tool(
    'add_phrase',
    'Add a phrase with emotional intent to the composition blueprint. Phrases guide melody generation with specific emotional character.',
    {
      startBeat: z.number().positive().max(MAX_BEAT),
      endBeat: z.number().positive().max(MAX_BEAT),
      intent: z.enum(['yearning', 'triumphant', 'melancholy', 'playful', 'mysterious', 'resolving', 'building', 'serene', 'urgent', 'contemplative']),
      tensionArc: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]),
      targetResolution: z.number().int().min(0).max(127).optional(),
      breathAfter: z.number().positive().optional(),
    },
    async (args: {
      startBeat: number;
      endBeat: number;
      intent: EmotionalIntent;
      tensionArc: [number, number];
      targetResolution?: number;
      breathAfter?: number;
    }) => {
      try {
        const phrase = state.addPhrase({
          startBeat: args.startBeat,
          endBeat: args.endBeat,
          intent: args.intent,
          tensionArc: args.tensionArc,
          targetResolution: args.targetResolution,
          breathAfter: args.breathAfter,
        });
        return {
          content: [{
            type: 'text' as const,
            text: JSON.stringify({
              phraseId: phrase.id,
              intent: phrase.intent,
              beatRange: `${phrase.startBeat}-${phrase.endBeat}`,
              tensionArc: phrase.tensionArc,
              targetResolution: phrase.targetResolution,
              breathAfter: phrase.breathAfter,
              totalPhrases: state.getPhrases().length,
            }),
          }],
        };
      } catch (e: unknown) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: (e as Error).message }) }],
          isError: true,
        };
      }
    },
  );

  // ── 7. validate_composition ───────────────────────────────

  server.tool(
    'validate_composition',
    'Check the composition against its blueprint. Reports missing instruments, empty sections, missing automation, missing avatars, and absent motifs.',
    {},
    async () => {
      const blueprint = state.getBlueprint();
      if (!blueprint) {
        return {
          content: [{ type: 'text' as const, text: JSON.stringify({ error: 'No blueprint set' }) }],
          isError: true,
        };
      }

      const composition = state.getComposition();
      const issues: { type: string; severity: 'error' | 'warning' | 'info'; message: string; beatRange?: string }[] = [];

      // Check for missing instruments from arrangement directives
      const existingInstruments = new Set(composition.tracks.map(t => t.instrument));
      for (const directive of blueprint.arrangement) {
        for (const inst of directive.instruments) {
          if (!existingInstruments.has(inst)) {
            issues.push({
              type: 'missing_instrument',
              severity: 'error',
              message: `Instrument "${inst}" specified in arrangement (beats ${directive.startBeat}-${directive.endBeat}) but no track exists`,
              beatRange: `${directive.startBeat}-${directive.endBeat}`,
            });
          }
        }
      }

      // Check for empty sections (sections with no notes)
      const sections = state.getSections();
      for (const section of sections) {
        const notesInSection = composition.tracks.some(t =>
          t.notes.some(n => n.startBeat >= section.startBeat && n.startBeat < section.endBeat)
        );
        if (!notesInSection) {
          issues.push({
            type: 'empty_section',
            severity: 'warning',
            message: `Section "${section.name}" (beats ${section.startBeat}-${section.endBeat}) has no notes`,
            beatRange: `${section.startBeat}-${section.endBeat}`,
          });
        }
      }

      // Check for missing automation
      const automationLanes = state.getAutomation();
      if (automationLanes.length === 0 && blueprint.energyCurve.length > 0) {
        issues.push({
          type: 'missing_automation',
          severity: 'warning',
          message: 'Blueprint has an energy curve but no automation lanes exist. Use generate_section_automation to add dynamic changes.',
        });
      }

      // Check for missing avatars
      const visuals = state.getAgentVisuals();
      for (const track of composition.tracks) {
        const hasAvatar = visuals.avatars.some(a => a.trackId === track.id);
        if (!hasAvatar) {
          issues.push({
            type: 'missing_avatar',
            severity: 'info',
            message: `Track "${track.name}" (${track.instrument}) has no avatar assigned`,
          });
        }
        const hasInfluence = visuals.fractalInfluences.some(f => f.trackId === track.id);
        if (!hasInfluence) {
          issues.push({
            type: 'missing_fractal_influence',
            severity: 'info',
            message: `Track "${track.name}" (${track.instrument}) has no fractal influence assigned`,
          });
        }
      }

      // Check that motifs are used (at least referenced in notes patterns)
      // Heuristic: check if any track contains a note sequence matching the motif's intervals
      for (const motif of blueprint.motifs) {
        const motifUsed = composition.tracks.some(t => {
          if (t.notes.length < motif.intervals.length) return false;
          const sorted = [...t.notes].sort((a, b) => a.startBeat - b.startBeat);
          for (let i = 0; i <= sorted.length - motif.intervals.length; i++) {
            const rootPitch = sorted[i].pitch;
            const matches = motif.intervals.every((interval: number, j: number) =>
              sorted[i + j].pitch === rootPitch + interval
            );
            if (matches) return true;
          }
          return false;
        });
        if (!motifUsed) {
          issues.push({
            type: 'unused_motif',
            severity: 'info',
            message: `Motif "${motif.name}" (${motif.id}) may not have been used — consider add_notes_from_motif`,
          });
        }
      }

      return {
        content: [{
          type: 'text' as const,
          text: JSON.stringify({
            valid: issues.filter(i => i.severity === 'error').length === 0,
            issueCount: issues.length,
            errors: issues.filter(i => i.severity === 'error').length,
            warnings: issues.filter(i => i.severity === 'warning').length,
            info: issues.filter(i => i.severity === 'info').length,
            issues,
          }),
        }],
      };
    },
  );
}
