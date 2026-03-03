/**
 * Tests for Automation Lane Editor:
 * - AutomationEditor component (data contracts, parameter info, curve types)
 * - Protocol: SetAutomationCommand / ClearAutomationCommand types
 * - WS validation: zod schemas for automation commands
 * - WS bridge: handler switch cases
 * - EditorPage integration: Automation tab
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';

function readFile(path: string): string {
  return readFileSync(resolve(__dirname, path), 'utf-8');
}

// ── AutomationEditor Component ───────────────────────────────

describe('AutomationEditor (automation-editor.ts)', () => {
  const src = readFile('automation-editor.ts');

  it('exports AutomationEditor class', () => {
    expect(src).toContain('export class AutomationEditor');
  });

  it('imports evaluateAutomation from @midi-fractal/shared', () => {
    expect(src).toContain('evaluateAutomation');
    expect(src).toContain('@midi-fractal/shared');
  });

  it('defines parameter info for all 10 automatable params', () => {
    const params = [
      'volume', 'pan', 'filterCutoff', 'filterResonance',
      'reverbWet', 'delayWet', 'delayFeedback', 'distortion',
      'chorusWet', 'tempo',
    ];
    for (const param of params) {
      expect(src).toContain(`${param}:`);
    }
  });

  it('has correct range for filterCutoff (20-20000)', () => {
    expect(src).toContain('min: 20');
    expect(src).toContain('max: 20000');
  });

  it('has correct range for tempo (20-300)', () => {
    expect(src).toContain('max: 300');
  });

  it('has correct range for pan (-1 to 1)', () => {
    expect(src).toContain('min: -1');
  });

  it('has correct range for delayFeedback (0-0.95)', () => {
    expect(src).toContain('max: 0.95');
  });

  it('supports all 4 interpolation curve types', () => {
    expect(src).toContain("'linear'");
    expect(src).toContain("'smooth'");
    expect(src).toContain("'exponential'");
    expect(src).toContain("'step'");
  });

  it('has CURVE_CYCLE for right-click cycling', () => {
    expect(src).toContain('CURVE_CYCLE');
  });

  it('has setLane method to load automation data', () => {
    expect(src).toContain('setLane(');
  });

  it('has setParam method', () => {
    expect(src).toContain('setParam(');
  });

  it('has setPlayhead method', () => {
    expect(src).toContain('setPlayhead(');
  });

  it('has setViewRange method', () => {
    expect(src).toContain('setViewRange(');
  });

  it('has onChange callback for edits', () => {
    expect(src).toContain('onChange(');
    expect(src).toContain('changeCallback');
  });

  it('has resize method', () => {
    expect(src).toContain('resize()');
  });

  it('has destroy method for cleanup', () => {
    expect(src).toContain('destroy()');
    expect(src).toContain('removeEventListener');
  });

  // Canvas interaction handlers
  it('handles mouse click to add points', () => {
    expect(src).toContain('onMouseDown');
  });

  it('handles mouse drag to move points', () => {
    expect(src).toContain('onMouseMove');
    expect(src).toContain('isDragging');
  });

  it('handles double-click to delete points', () => {
    expect(src).toContain('onDblClick');
    expect(src).toContain('splice');
  });

  it('handles right-click to cycle curve type', () => {
    expect(src).toContain('onContextMenu');
    expect(src).toContain('preventDefault');
  });

  it('snaps new points to 16th note grid', () => {
    // Should round beat to nearest 0.25
    expect(src).toContain('* 4) / 4');
  });

  it('sorts points by beat after edit', () => {
    expect(src).toContain('sort((a, b) => a.beat - b.beat)');
  });

  it('clamps values within parameter range', () => {
    expect(src).toContain('Math.max(this.info.min');
    expect(src).toContain('Math.min(this.info.max');
  });

  // Drawing
  it('draws beat grid lines', () => {
    expect(src).toContain('GRID_LINE');
    expect(src).toContain('GRID_BAR');
  });

  it('draws the interpolated curve using evaluateAutomation', () => {
    expect(src).toContain('evaluateAutomation(lane, beat)');
  });

  it('draws control points with curve type indicators', () => {
    expect(src).toContain('CURVE_SYMBOLS');
    expect(src).toContain('POINT_RADIUS');
  });

  it('shows value tooltip on hover', () => {
    expect(src).toContain('formatValue');
    expect(src).toContain('isHovered');
  });

  it('draws playhead line', () => {
    expect(src).toContain('playheadBeat');
  });

  it('shows helpful empty state text', () => {
    expect(src).toContain('Click to add automation points');
    expect(src).toContain('Double-click to delete');
    expect(src).toContain('Right-click to change curve');
  });

  // ── Phase C: Scroll Wheel Zoom (1.9) ──────────────────────

  it('has scroll wheel zoom handler', () => {
    expect(src).toContain('onWheel');
    expect(src).toContain('boundWheel');
  });

  it('defines zoom constants', () => {
    expect(src).toContain('MIN_VIEW_RANGE');
    expect(src).toContain('MAX_VIEW_RANGE');
    expect(src).toContain('ZOOM_FACTOR');
  });

  it('zooms around cursor position', () => {
    // Zoom computes beat-under-cursor and maintains it stationary
    expect(src).toContain('e.deltaY');
    expect(src).toContain('viewStart');
    expect(src).toContain('viewEnd');
  });

  // ── Phase C: Preset Curves Toolbar (3.3) ──────────────────

  it('has preset curves toolbar', () => {
    expect(src).toContain('toolbar');
    expect(src).toContain('Presets:');
  });

  it('includes Ramp Up preset', () => {
    expect(src).toContain('generateRampUp');
  });

  it('includes Ramp Down preset', () => {
    expect(src).toContain('generateRampDown');
  });

  it('includes Triangle preset', () => {
    expect(src).toContain('Triangle');
  });

  it('includes S-Curve preset', () => {
    expect(src).toContain('S-Curve');
  });

  it('includes Sawtooth preset', () => {
    expect(src).toContain('Sawtooth');
  });

  it('uses flex column layout for toolbar + canvas stacking', () => {
    expect(src).toContain('flexDirection');
    expect(src).toContain("'column'");
  });

  it('defines TOOLBAR_HEIGHT constant', () => {
    expect(src).toContain('TOOLBAR_HEIGHT');
  });

  // ── Phase B: Enhanced Curve Visualization (2.6) ───────────

  it('draws glow pass on curve', () => {
    // Glow pass: wider lineWidth with lower alpha
    expect(src).toContain('lineWidth');
  });

  it('uses gradient fill under curve', () => {
    expect(src).toContain('createLinearGradient');
  });

  // ── Phase D: Touch Support (4.3) ─────────────────────────

  it('has touch event handlers', () => {
    expect(src).toContain('onTouchStart');
    expect(src).toContain('onTouchMove');
    expect(src).toContain('onTouchEnd');
  });

  it('binds touch handlers', () => {
    expect(src).toContain('boundTouchStart');
    expect(src).toContain('boundTouchMove');
    expect(src).toContain('boundTouchEnd');
  });

  it('adds touch event listeners to canvas', () => {
    expect(src).toContain("addEventListener('touchstart'");
    expect(src).toContain("addEventListener('touchmove'");
    expect(src).toContain("addEventListener('touchend'");
  });

  it('removes touch event listeners in destroy', () => {
    expect(src).toContain("removeEventListener('touchstart'");
    expect(src).toContain("removeEventListener('touchmove'");
    expect(src).toContain("removeEventListener('touchend'");
  });
});

// ── Protocol: ClientMessage Types ─────────────────────────────

describe('Automation ClientMessage types', () => {
  describe('web-frontend/src/types.ts', () => {
    const src = readFile('../types.ts');

    it('defines SetAutomationCommand interface', () => {
      expect(src).toContain('export interface SetAutomationCommand');
      expect(src).toContain("type: 'set_automation'");
    });

    it('defines ClearAutomationCommand interface', () => {
      expect(src).toContain('export interface ClearAutomationCommand');
      expect(src).toContain("type: 'clear_automation'");
    });

    it('SetAutomationCommand has trackId, param, and points', () => {
      // Check fields exist between SetAutomationCommand and its closing brace
      const match = src.match(/export interface SetAutomationCommand[\s\S]*?\}/);
      expect(match).not.toBeNull();
      const body = match![0];
      expect(body).toContain('trackId: string');
      expect(body).toContain('param: AutomatableParam');
      expect(body).toContain('points: AutomationPoint[]');
    });

    it('ClearAutomationCommand has trackId and param', () => {
      const match = src.match(/export interface ClearAutomationCommand[\s\S]*?\}/);
      expect(match).not.toBeNull();
      const body = match![0];
      expect(body).toContain('trackId: string');
      expect(body).toContain('param: AutomatableParam');
    });

    it('ClientMessage union includes SetAutomationCommand', () => {
      expect(src).toContain('| SetAutomationCommand');
    });

    it('ClientMessage union includes ClearAutomationCommand', () => {
      expect(src).toContain('| ClearAutomationCommand');
    });
  });

  describe('shared/src/types.ts', () => {
    const sharedSrc = readFileSync(resolve(__dirname, '../../../shared/src/types.ts'), 'utf-8');

    it('mirrors SetAutomationCommand', () => {
      expect(sharedSrc).toContain('export interface SetAutomationCommand');
      expect(sharedSrc).toContain("type: 'set_automation'");
    });

    it('mirrors ClearAutomationCommand', () => {
      expect(sharedSrc).toContain('export interface ClearAutomationCommand');
      expect(sharedSrc).toContain("type: 'clear_automation'");
    });

    it('ClientMessage union includes both automation commands', () => {
      expect(sharedSrc).toContain('| SetAutomationCommand');
      expect(sharedSrc).toContain('| ClearAutomationCommand');
    });
  });
});

// ── WS Validation Schemas ─────────────────────────────────────

describe('Automation WS validation (ws-validation.ts)', () => {
  const src = readFileSync(resolve(__dirname, '../../../mcp-server/src/ws-validation.ts'), 'utf-8');

  it('defines AutomatableParamSchema', () => {
    expect(src).toContain('AutomatableParamSchema');
    expect(src).toContain("'volume'");
    expect(src).toContain("'filterCutoff'");
    expect(src).toContain("'tempo'");
  });

  it('defines SetAutomationSchema', () => {
    expect(src).toContain('SetAutomationSchema');
    expect(src).toContain("z.literal('set_automation')");
  });

  it('defines ClearAutomationSchema', () => {
    expect(src).toContain('ClearAutomationSchema');
    expect(src).toContain("z.literal('clear_automation')");
  });

  it('SetAutomation schema validates points array', () => {
    expect(src).toContain('z.array(');
    expect(src).toContain('beat: z.number()');
    expect(src).toContain('value: z.number()');
    expect(src).toContain("curve: z.enum(['linear', 'exponential', 'step', 'smooth'])");
  });

  it('includes automation schemas in discriminated union', () => {
    expect(src).toContain('SetAutomationSchema,');
    expect(src).toContain('ClearAutomationSchema,');
  });

  it('limits points array to 1000 elements', () => {
    expect(src).toContain('.max(1000)');
  });

  it('requires at least 1 point for set_automation', () => {
    expect(src).toContain('.min(1)');
  });
});

// ── WS Bridge Handler ────────────────────────────────────────

describe('Automation WS bridge handler (ws-bridge.ts)', () => {
  const src = readFileSync(resolve(__dirname, '../../../mcp-server/src/ws-bridge.ts'), 'utf-8');

  it('handles set_automation message', () => {
    expect(src).toContain("case 'set_automation'");
    expect(src).toContain('this.state.addAutomation');
  });

  it('handles clear_automation message', () => {
    expect(src).toContain("case 'clear_automation'");
    expect(src).toContain('this.state.clearAutomation');
  });

  it('passes trackId, param, and points to addAutomation', () => {
    expect(src).toContain('message.trackId, message.param, message.points');
  });

  it('passes trackId and param to clearAutomation', () => {
    expect(src).toContain('message.trackId, message.param');
  });
});

// ── EditorPage Integration ────────────────────────────────────

describe('EditorPage automation integration (editor-page.ts)', () => {
  const src = readFile('editor-page.ts');

  it('imports AutomationEditor', () => {
    expect(src).toContain("import { AutomationEditor } from './automation-editor'");
  });

  it('imports AutomatableParam type', () => {
    expect(src).toContain('AutomatableParam');
  });

  it('imports AutomationPoint type', () => {
    expect(src).toContain('AutomationPoint');
  });

  it('defines AUTOMATABLE_PARAMS list with labels', () => {
    expect(src).toContain('AUTOMATABLE_PARAMS');
    expect(src).toContain("value: 'volume'");
    expect(src).toContain("label: 'Volume'");
    expect(src).toContain("value: 'filterCutoff'");
    expect(src).toContain("label: 'Filter Cutoff'");
  });

  it('has all 10 automatable params in the dropdown list', () => {
    const params = ['volume', 'pan', 'filterCutoff', 'filterResonance',
      'reverbWet', 'delayWet', 'delayFeedback', 'distortion', 'chorusWet', 'tempo'];
    for (const p of params) {
      expect(src).toContain(`value: '${p}'`);
    }
  });

  it('adds Automation tab to right panel', () => {
    expect(src).toContain("'automation'");
    expect(src).toContain("'Automation'");
  });

  it('has parameter selector dropdown', () => {
    expect(src).toContain('automationParamSelect');
    expect(src).toContain("createElement('select')");
  });

  it('has clear automation button', () => {
    expect(src).toContain('clear_automation');
    expect(src).toContain('Clear');
  });

  it('wires onChange to send SetAutomationCommand', () => {
    expect(src).toContain('set_automation');
  });

  it('has loadAutomationLane method', () => {
    expect(src).toContain('loadAutomationLane');
  });

  it('loads automation data on track selection', () => {
    expect(src).toContain('loadAutomationLane()');
  });

  it('loads automation data on tab change to automation', () => {
    expect(src).toContain("tabId === 'automation'");
    expect(src).toContain('loadAutomationLane');
  });

  it('resizes automation canvas on tab switch', () => {
    expect(src).toContain('automationEditor.resize()');
  });

  it('syncs playhead to automation editor', () => {
    expect(src).toContain('automationEditor?.setPlayhead');
  });

  it('refreshes automation on composition update', () => {
    expect(src).toContain("getActiveTabId() === 'automation'");
  });

  it('does not auto-switch to piano-roll when automation tab is active', () => {
    expect(src).toContain("activeTab !== 'automation'");
  });
});
