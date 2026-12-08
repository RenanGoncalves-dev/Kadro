import { describe, expect, it } from 'vitest';
import {
  HistoryManager,
  clampZoom,
  createDefaultDocument,
  createDefaultProject,
  createNode,
  getNodesBoundingBox,
  parseKadroDocument,
  parseKadroProject,
  rectsIntersect,
  screenToWorld,
  snapPoint,
  worldToScreen,
  zoomAroundPoint,
} from '../index';

describe('@kadro/core — factories & schema validation', () => {
  it('creates a valid default project and validates with Zod', () => {
    const project = createDefaultProject('Arquitetura Core', 'Projeto inicial', 'engenharia');
    const parsed = parseKadroProject(project);
    expect(parsed.ok).toBe(true);
    expect(parsed.data?.name).toBe('Arquitetura Core');
    expect(parsed.data?.folder).toBe('engenharia');
  });

  it('creates a valid default document with one page and one layer', () => {
    const doc = createDefaultDocument('proj_1', 'Fluxo de Login', 'flowchart');
    const parsed = parseKadroDocument(doc);
    expect(parsed.ok).toBe(true);
    expect(doc.pages).toHaveLength(1);
    expect(doc.pages[0]?.layers).toHaveLength(1);
    expect(doc.activePageId).toBe(doc.pages[0]?.id);
  });

  it('rejects malformed or incompatible document payloads', () => {
    const invalid = { schemaVersion: 99, id: '', pages: [] };
    const parsed = parseKadroDocument(invalid);
    expect(parsed.ok).toBe(false);
    expect(parsed.error).toBeTruthy();
  });

  it('creates typed nodes with valid defaults', () => {
    const node = createNode({
      type: 'diamond',
      x: 100,
      y: 200,
      layerId: 'layer_1',
      label: 'Aprovado?',
    });
    expect(node.type).toBe('diamond');
    expect(node.label).toBe('Aprovado?');
    expect(node.geometry.width).toBe(140);
    expect(node.geometry.height).toBe(100);
  });
});

describe('@kadro/core — geometry', () => {
  it('converts coordinates accurately between screen and world space', () => {
    const viewport = { x: 120, y: -40, zoom: 2 };
    const world = screenToWorld({ x: 320, y: 160 }, viewport);
    expect(world).toEqual({ x: 100, y: 100 });
    const screen = worldToScreen(world, viewport);
    expect(screen).toEqual({ x: 320, y: 160 });
  });

  it('keeps the world point under cursor stationary when zooming', () => {
    const viewport = { x: 50, y: 80, zoom: 1 };
    const cursor = { x: 250, y: 180 };
    const worldBefore = screenToWorld(cursor, viewport);
    const zoomed = zoomAroundPoint(viewport, cursor, 2);
    const worldAfter = screenToWorld(cursor, zoomed);
    expect(worldAfter.x).toBeCloseTo(worldBefore.x, 6);
    expect(worldAfter.y).toBeCloseTo(worldBefore.y, 6);
  });

  it('clamps zoom and snaps points to grid', () => {
    expect(clampZoom(0.01)).toBe(0.1);
    expect(clampZoom(50)).toBe(8);
    expect(snapPoint({ x: 33, y: 47 }, 20, true)).toEqual({ x: 40, y: 40 });
    expect(snapPoint({ x: 33, y: 47 }, 20, false)).toEqual({ x: 33, y: 47 });
  });

  it('computes bounding boxes and rect intersections', () => {
    const a = createNode({ type: 'rectangle', x: 0, y: 0, width: 100, height: 50, layerId: 'l1' });
    const b = createNode({ type: 'rectangle', x: 80, y: 40, width: 100, height: 60, layerId: 'l1' });
    const box = getNodesBoundingBox([a, b]);
    expect(box).toEqual({ x: 0, y: 0, width: 180, height: 100 });
    expect(rectsIntersect(a.geometry, b.geometry)).toBe(true);
  });
});

describe('@kadro/core — HistoryManager', () => {
  it('supports undo, redo, branch invalidation and max depth', () => {
    const history = new HistoryManager<number>(2);
    expect(history.canUndo()).toBe(false);

    history.record('step 1', 0, 1);
    history.record('step 2', 1, 2);
    history.record('step 3', 2, 3); // drops step 1 due to maxDepth=2

    expect(history.getUndoCount()).toBe(2);
    expect(history.getLastActionLabel()).toBe('step 3');

    expect(history.undo()).toBe(2);
    expect(history.undo()).toBe(1);
    expect(history.undo()).toBeNull();

    expect(history.redo()).toBe(2);
    history.record('branch', 2, 99);
    expect(history.canRedo()).toBe(false);
    expect(history.undo()).toBe(2);
  });
});
