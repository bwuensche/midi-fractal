import { z } from 'zod';
const sectionTypeEnum = z.enum([
    'intro', 'verse', 'chorus', 'bridge',
    'outro', 'drop', 'breakdown', 'buildup', 'solo',
]);
const visualModeEnum = z.enum([
    'julia', 'mandelbrot', 'domain-warp', 'voronoi',
    'flow-field', 'kaleidoscope', 'reaction-diffusion',
    'constellation', 'eq-landscape',
]);
const transitionTypeEnum = z.enum([
    'crossfade', 'hard-cut', 'zoom-punch', 'pull-back',
    'flash-white', 'flash-black', 'bloom-burst', 'ripple',
]);
export function registerSectionTools(server, state, bridge) {
    server.tool('add_section', 'Add a song section with optional visual mode, theme, and transition overrides. Sections define the structure of the composition and can automatically switch visuals at section boundaries.', {
        name: z.string().describe('Display name for the section (e.g. "Verse 1", "Big Drop")'),
        type: sectionTypeEnum.describe('Section type'),
        startBeat: z.number().positive().describe('Start beat (1-based, inclusive)'),
        endBeat: z.number().positive().describe('End beat (exclusive)'),
        energyLevel: z.number().min(0).max(1).describe('Energy level 0.0-1.0 (drives post-processing intensity)'),
        visualMode: visualModeEnum.optional().describe('Override visualization mode for this section'),
        visualTheme: z.string().optional().describe('Override visual theme ID for this section'),
        transitionIn: transitionTypeEnum.optional().describe('Visual transition type when entering this section (e.g. flash-white, zoom-punch, ripple)'),
    }, async (args) => {
        if (args.endBeat <= args.startBeat) {
            return {
                content: [{ type: 'text', text: JSON.stringify({ error: 'endBeat must be greater than startBeat' }) }],
                isError: true,
            };
        }
        if (args.startBeat < 1) {
            return {
                content: [{ type: 'text', text: JSON.stringify({ error: 'startBeat must be >= 1' }) }],
                isError: true,
            };
        }
        const section = state.addSection(args);
        return {
            content: [{ type: 'text', text: JSON.stringify({ sectionId: section.id, name: section.name, type: section.type, beats: `${section.startBeat}-${section.endBeat}` }) }],
        };
    });
    server.tool('remove_section', 'Remove a section by ID', {
        sectionId: z.string().describe('ID of the section to remove'),
    }, async (args) => {
        state.removeSection(args.sectionId);
        return {
            content: [{ type: 'text', text: JSON.stringify({ success: true, sectionId: args.sectionId }) }],
        };
    });
    server.tool('list_sections', 'List all sections sorted by start beat', {}, async () => {
        const sections = state.getSections();
        return {
            content: [{ type: 'text', text: JSON.stringify({ sections, count: sections.length }) }],
        };
    });
    server.tool('get_section_at_beat', 'Get the section active at a given beat position', {
        beat: z.number().positive().describe('Beat position to query'),
    }, async (args) => {
        const section = state.getSectionAtBeat(args.beat);
        return {
            content: [{ type: 'text', text: JSON.stringify({ section: section ?? null }) }],
        };
    });
    server.tool('trigger_transition', 'Trigger a one-shot visual transition effect (e.g., flash, ripple, zoom punch). Use this for dramatic moments within a section.', {
        type: transitionTypeEnum.describe('Transition type to trigger'),
        duration: z.number().positive().optional().describe('Duration in seconds (default varies by type)'),
    }, async (args) => {
        bridge.broadcast({
            type: 'transition_trigger',
            transitionType: args.type,
            duration: args.duration,
        });
        return {
            content: [{ type: 'text', text: JSON.stringify({ triggered: args.type, duration: args.duration ?? 'default' }) }],
        };
    });
}
//# sourceMappingURL=section-tools.js.map