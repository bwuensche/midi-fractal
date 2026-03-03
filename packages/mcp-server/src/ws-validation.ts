import { z } from 'zod';
import {
  MAX_BEAT,
  MAX_DURATION,
  MAX_STRING,
  MAX_NOTES,
  MAX_VELOCITY,
  MAX_PITCH,
  MAX_TEMPO,
  MIN_TEMPO,
} from './tools/validation-constants.js';
import type { ClientMessage } from '@midi-fractal/shared';

// ── Enum Schemas ─────────────────────────────────────────────

const InstrumentTypeSchema = z.enum([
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

const VisualizationModeSchema = z.enum([
  'julia', 'mandelbrot',
  'domain-warp', 'voronoi', 'flow-field',
  'kaleidoscope', 'reaction-diffusion',
  'constellation', 'eq-landscape',
]);

const SectionTypeSchema = z.enum([
  'intro', 'verse', 'chorus', 'bridge',
  'outro', 'drop', 'breakdown', 'buildup', 'solo',
]);

const VisualTransitionTypeSchema = z.enum([
  'crossfade', 'hard-cut', 'zoom-punch', 'pull-back',
  'flash-white', 'flash-black', 'bloom-burst', 'ripple',
]);

// ── Sub-Schemas ──────────────────────────────────────────────

const NoteSchema = z.object({
  pitch: z.number().int().min(0).max(MAX_PITCH),
  startBeat: z.number().min(0).max(MAX_BEAT),
  duration: z.number().min(0.01).max(MAX_DURATION),
  velocity: z.number().int().min(0).max(MAX_VELOCITY),
  articulation: z.enum(['normal', 'staccato', 'legato', 'accent', 'tenuto', 'ghost']).optional(),
});

const SectionSchema = z.object({
  name: z.string().max(MAX_STRING),
  type: SectionTypeSchema,
  startBeat: z.number().min(0).max(MAX_BEAT),
  endBeat: z.number().min(0).max(MAX_BEAT),
  energyLevel: z.number().min(0).max(1),
  visualMode: VisualizationModeSchema.optional(),
  visualTheme: z.string().max(MAX_STRING).optional(),
  transitionIn: VisualTransitionTypeSchema.optional(),
});

// ── Client Message Schemas (Discriminated Union) ─────────────

const SaveCompositionSchema = z.object({
  type: z.literal('save_composition'),
  name: z.string().min(1).max(MAX_STRING),
});

const LoadCompositionSchema = z.object({
  type: z.literal('load_composition'),
  name: z.string().min(1).max(MAX_STRING),
});

const DeleteCompositionSchema = z.object({
  type: z.literal('delete_composition'),
  name: z.string().min(1).max(MAX_STRING),
});

const ListCompositionsSchema = z.object({
  type: z.literal('list_compositions'),
});

const MuteTrackSchema = z.object({
  type: z.literal('mute_track'),
  trackId: z.string().min(1).max(MAX_STRING),
  muted: z.boolean(),
});

const SetTrackVolumeSchema = z.object({
  type: z.literal('set_track_volume'),
  trackId: z.string().min(1).max(MAX_STRING),
  volume: z.number().min(0).max(1),
});

const CreateTrackSchema = z.object({
  type: z.literal('create_track'),
  name: z.string().min(1).max(MAX_STRING),
  instrument: InstrumentTypeSchema,
});

const DeleteTrackSchema = z.object({
  type: z.literal('delete_track'),
  trackId: z.string().min(1).max(MAX_STRING),
});

const RenameTrackSchema = z.object({
  type: z.literal('rename_track'),
  trackId: z.string().min(1).max(MAX_STRING),
  name: z.string().min(1).max(MAX_STRING),
});

const ChangeInstrumentSchema = z.object({
  type: z.literal('change_instrument'),
  trackId: z.string().min(1).max(MAX_STRING),
  instrument: InstrumentTypeSchema,
});

const SetTempoSchema = z.object({
  type: z.literal('set_tempo'),
  bpm: z.number().min(MIN_TEMPO).max(MAX_TEMPO),
});

const SetKeySchema = z.object({
  type: z.literal('set_key'),
  root: z.string().min(1).max(10),
  mode: z.enum(['major', 'minor']),
});

const SetTimeSignatureSchema = z.object({
  type: z.literal('set_time_signature'),
  numerator: z.number().int().min(1).max(32),
  denominator: z.number().int().min(1).max(32),
});

const ClearTrackSchema = z.object({
  type: z.literal('clear_track'),
  trackId: z.string().min(1).max(MAX_STRING),
});

const AddNotesSchema = z.object({
  type: z.literal('add_notes'),
  trackId: z.string().min(1).max(MAX_STRING),
  notes: z.array(NoteSchema).max(MAX_NOTES),
});

const DeleteNotesSchema = z.object({
  type: z.literal('delete_notes'),
  trackId: z.string().min(1).max(MAX_STRING),
  startBeat: z.number().min(0).max(MAX_BEAT),
  endBeat: z.number().min(0).max(MAX_BEAT),
});

const AddSectionSchema = z.object({
  type: z.literal('add_section'),
  section: SectionSchema,
});

const RemoveSectionSchema = z.object({
  type: z.literal('remove_section'),
  sectionId: z.string().min(1).max(MAX_STRING),
});

const NewCompositionSchema = z.object({
  type: z.literal('new_composition'),
});

const SetTitleSchema = z.object({
  type: z.literal('set_title'),
  title: z.string().min(1).max(MAX_STRING),
});

const SetThemeSchema = z.object({
  type: z.literal('set_theme'),
  themeId: z.string().min(1).max(MAX_STRING),
});

const SetVisualizationModeSchema = z.object({
  type: z.literal('set_visualization_mode'),
  mode: VisualizationModeSchema,
});

const AutomatableParamSchema = z.enum([
  'volume', 'pan', 'filterCutoff', 'filterResonance',
  'reverbWet', 'delayWet', 'delayFeedback', 'distortion',
  'chorusWet', 'tempo',
]);

const SetAutomationSchema = z.object({
  type: z.literal('set_automation'),
  trackId: z.string().min(1).max(MAX_STRING),
  param: AutomatableParamSchema,
  points: z.array(z.object({
    beat: z.number().min(0).max(MAX_BEAT),
    value: z.number(),
    curve: z.enum(['linear', 'exponential', 'step', 'smooth']),
  })).min(1).max(1000),
});

const ClearAutomationSchema = z.object({
  type: z.literal('clear_automation'),
  trackId: z.string().min(1).max(MAX_STRING),
  param: AutomatableParamSchema,
});

const GrooveTemplateSchema = z.enum([
  'straight', 'jazz-swing', 'funk', 'rubato', 'push', 'drag',
]);

const SetTrackExpressionSchema = z.object({
  type: z.literal('set_track_expression'),
  trackId: z.string().min(1).max(MAX_STRING),
  expression: z.object({
    grooveTemplate: GrooveTemplateSchema.optional(),
    phraseShaping: z.boolean().optional(),
    dynamicSynthesis: z.boolean().optional(),
  }),
});

// ── Discriminated Union ──────────────────────────────────────

const ClientMessageSchema = z.discriminatedUnion('type', [
  SaveCompositionSchema,
  LoadCompositionSchema,
  DeleteCompositionSchema,
  ListCompositionsSchema,
  MuteTrackSchema,
  SetTrackVolumeSchema,
  CreateTrackSchema,
  DeleteTrackSchema,
  RenameTrackSchema,
  ChangeInstrumentSchema,
  SetTempoSchema,
  SetKeySchema,
  SetTimeSignatureSchema,
  ClearTrackSchema,
  AddNotesSchema,
  DeleteNotesSchema,
  AddSectionSchema,
  RemoveSectionSchema,
  NewCompositionSchema,
  SetTitleSchema,
  SetThemeSchema,
  SetVisualizationModeSchema,
  SetAutomationSchema,
  ClearAutomationSchema,
  SetTrackExpressionSchema,
]);

// ── Validation Function ──────────────────────────────────────

export function validateClientMessage(data: unknown): ClientMessage | null {
  const result = ClientMessageSchema.safeParse(data);
  if (!result.success) {
    console.warn('[ws-validation] Rejected message:', result.error.issues.map(i => i.message).join(', '));
    return null;
  }
  return result.data as ClientMessage;
}
