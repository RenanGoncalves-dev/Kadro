import type {
  AnchorSide,
  DiagramEdge,
  DiagramNode,
  Point,
  Rect,
  ViewportState,
} from './types';

export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 8;

export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return 1;
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

export function snapValue(value: number, gridSize: number): number {
  if (gridSize <= 0) return value;
  return Math.round(value / gridSize) * gridSize;
}

export function snapPoint(point: Point, gridSize: number, enabled: boolean): Point {
  if (!enabled || gridSize <= 0) return point;
  return {
    x: snapValue(point.x, gridSize),
    y: snapValue(point.y, gridSize),
  };
}

export function screenToWorld(screenPoint: Point, viewport: ViewportState): Point {
  return {
    x: (screenPoint.x - viewport.x) / viewport.zoom,
    y: (screenPoint.y - viewport.y) / viewport.zoom,
  };
}

export function worldToScreen(worldPoint: Point, viewport: ViewportState): Point {
  return {
    x: worldPoint.x * viewport.zoom + viewport.x,
    y: worldPoint.y * viewport.zoom + viewport.y,
  };
}

export function zoomAroundPoint(
  viewport: ViewportState,
  screenPoint: Point,
  nextZoomRaw: number
): ViewportState {
  const nextZoom = clampZoom(nextZoomRaw);
  const worldBefore = screenToWorld(screenPoint, viewport);
  return {
    zoom: nextZoom,
    x: screenPoint.x - worldBefore.x * nextZoom,
    y: screenPoint.y - worldBefore.y * nextZoom,
  };
}

export function getNodeBounds(node: DiagramNode): Rect {
  return {
    x: node.geometry.x,
    y: node.geometry.y,
    width: node.geometry.width,
    height: node.geometry.height,
  };
}

export function getNodeCenter(node: DiagramNode): Point {
  return {
    x: node.geometry.x + node.geometry.width / 2,
    y: node.geometry.y + node.geometry.height / 2,
  };
}

export function getNodeAnchorPoint(node: DiagramNode, side: AnchorSide): Point {
  const { x, y, width, height } = node.geometry;
  switch (side) {
    case 'top':
      return { x: x + width / 2, y };
    case 'right':
      return { x: x + width, y: y + height / 2 };
    case 'bottom':
      return { x: x + width / 2, y: y + height };
    case 'left':
      return { x, y: y + height / 2 };
  }
}

export function pickBestAnchors(
  source: DiagramNode,
  target: DiagramNode
): { sourceAnchor: AnchorSide; targetAnchor: AnchorSide } {
  const sc = getNodeCenter(source);
  const tc = getNodeCenter(target);
  const dx = tc.x - sc.x;
  const dy = tc.y - sc.y;

  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0
      ? { sourceAnchor: 'right', targetAnchor: 'left' }
      : { sourceAnchor: 'left', targetAnchor: 'right' };
  }
  return dy >= 0
    ? { sourceAnchor: 'bottom', targetAnchor: 'top' }
    : { sourceAnchor: 'top', targetAnchor: 'bottom' };
}

export interface ComputedEdgePath {
  svgPath: string;
  start: Point;
  end: Point;
  labelPoint: Point;
}

export function computeEdgePath(
  edge: DiagramEdge,
  source: DiagramNode,
  target: DiagramNode
): ComputedEdgePath {
  const auto = pickBestAnchors(source, target);
  const srcSide = edge.sourceAnchor ?? auto.sourceAnchor;
  const tgtSide = edge.targetAnchor ?? auto.targetAnchor;

  const start = getNodeAnchorPoint(source, srcSide);
  const end = getNodeAnchorPoint(target, tgtSide);

  if (edge.routing === 'straight') {
    return {
      svgPath: `M ${start.x} ${start.y} L ${end.x} ${end.y}`,
      start,
      end,
      labelPoint: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
    };
  }

  if (edge.routing === 'curved') {
    const offset = Math.max(40, Math.hypot(end.x - start.x, end.y - start.y) * 0.35);
    const c1 = offsetFromAnchor(start, srcSide, offset);
    const c2 = offsetFromAnchor(end, tgtSide, offset);
    return {
      svgPath: `M ${start.x} ${start.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${end.x} ${end.y}`,
      start,
      end,
      labelPoint: {
        x: 0.125 * start.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * end.x,
        y: 0.125 * start.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * end.y,
      },
    };
  }

  // Orthogonal routing
  const isHorizontal = srcSide === 'left' || srcSide === 'right';
  if (isHorizontal) {
    const midX = (start.x + end.x) / 2;
    return {
      svgPath: `M ${start.x} ${start.y} L ${midX} ${start.y} L ${midX} ${end.y} L ${end.x} ${end.y}`,
      start,
      end,
      labelPoint: { x: midX, y: (start.y + end.y) / 2 },
    };
  }

  const midY = (start.y + end.y) / 2;
  return {
    svgPath: `M ${start.x} ${start.y} L ${start.x} ${midY} L ${end.x} ${midY} L ${end.x} ${end.y}`,
    start,
    end,
    labelPoint: { x: (start.x + end.x) / 2, y: midY },
  };
}

function offsetFromAnchor(pt: Point, side: AnchorSide, dist: number): Point {
  switch (side) {
    case 'top':
      return { x: pt.x, y: pt.y - dist };
    case 'right':
      return { x: pt.x + dist, y: pt.y };
    case 'bottom':
      return { x: pt.x, y: pt.y + dist };
    case 'left':
      return { x: pt.x - dist, y: pt.y };
  }
}

export interface SmartGuide {
  orientation: 'vertical' | 'horizontal';
  position: number;
}

export function computeSmartGuides(
  movingRect: Rect,
  otherNodes: DiagramNode[],
  threshold = 6
): { snappedPos: Point; guides: SmartGuide[] } {
  let snappedX = movingRect.x;
  let snappedY = movingRect.y;
  const guides: SmartGuide[] = [];

  const movingCenterX = movingRect.x + movingRect.width / 2;
  const movingRight = movingRect.x + movingRect.width;
  const movingCenterY = movingRect.y + movingRect.height / 2;
  const movingBottom = movingRect.y + movingRect.height;

  let bestDx = threshold + 1;
  let bestDy = threshold + 1;
  let guideX: number | null = null;
  let guideY: number | null = null;

  for (const other of otherNodes) {
    const oLeft = other.geometry.x;
    const oCenterX = other.geometry.x + other.geometry.width / 2;
    const oRight = other.geometry.x + other.geometry.width;
    const oTop = other.geometry.y;
    const oCenterY = other.geometry.y + other.geometry.height / 2;
    const oBottom = other.geometry.y + other.geometry.height;

    const xCandidates: Array<[number, number, number]> = [
      [movingRect.x, oLeft, oLeft],
      [movingCenterX, oCenterX, oCenterX - movingRect.width / 2],
      [movingRight, oRight, oRight - movingRect.width],
    ];
    for (const [mVal, oVal, targetX] of xCandidates) {
      const diff = Math.abs(mVal - oVal);
      if (diff <= threshold && diff < bestDx) {
        bestDx = diff;
        snappedX = targetX;
        guideX = oVal;
      }
    }

    const yCandidates: Array<[number, number, number]> = [
      [movingRect.y, oTop, oTop],
      [movingCenterY, oCenterY, oCenterY - movingRect.height / 2],
      [movingBottom, oBottom, oBottom - movingRect.height],
    ];
    for (const [mVal, oVal, targetY] of yCandidates) {
      const diff = Math.abs(mVal - oVal);
      if (diff <= threshold && diff < bestDy) {
        bestDy = diff;
        snappedY = targetY;
        guideY = oVal;
      }
    }
  }

  if (guideX !== null) guides.push({ orientation: 'vertical', position: guideX });
  if (guideY !== null) guides.push({ orientation: 'horizontal', position: guideY });

  return { snappedPos: { x: snappedX, y: snappedY }, guides };
}

export function getNodesBoundingBox(nodes: DiagramNode[]): Rect | null {
  if (nodes.length === 0) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const node of nodes) {
    minX = Math.min(minX, node.geometry.x);
    minY = Math.min(minY, node.geometry.y);
    maxX = Math.max(maxX, node.geometry.x + node.geometry.width);
    maxY = Math.max(maxY, node.geometry.y + node.geometry.height);
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

export function pointInRect(point: Point, rect: Rect): boolean {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  );
}

export function rectsIntersect(a: Rect, b: Rect): boolean {
  return (
    a.x <= b.x + b.width &&
    a.x + a.width >= b.x &&
    a.y <= b.y + b.height &&
    a.y + a.height >= b.y
  );
}
