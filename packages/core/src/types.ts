export const KADRO_SCHEMA_VERSION = 1 as const;

export type EntityId = string;

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Rect extends Point, Size {}

export type GridMode = 'dots' | 'lines' | 'none';

export interface GridSettings {
  mode: GridMode;
  size: number;
  snapToGrid: boolean;
}

export interface ViewportState {
  x: number;
  y: number;
  zoom: number;
}

export type DiagramCategory =
  | 'general'
  | 'flowchart'
  | 'uml'
  | 'er-database'
  | 'software-architecture'
  | 'bpmn'
  | 'mindmap';

export type NodeShapeType =
  // Basic & Flowchart
  | 'rectangle'
  | 'rounded-rectangle'
  | 'ellipse'
  | 'diamond'
  | 'parallelogram'
  | 'cylinder'
  | 'document'
  | 'text'
  // UML
  | 'uml-class'
  | 'uml-interface'
  | 'uml-actor'
  | 'uml-usecase'
  | 'uml-component'
  | 'uml-package'
  | 'uml-node'
  | 'uml-lifeline'
  // Database / ER
  | 'db-table'
  | 'er-entity'
  // Software Architecture / Network
  | 'arch-service'
  | 'arch-cloud'
  | 'arch-queue'
  // BPMN 2.0
  | 'bpmn-start-event'
  | 'bpmn-intermediate-event'
  | 'bpmn-end-event'
  | 'bpmn-task'
  | 'bpmn-gateway-xor'
  | 'bpmn-gateway-and'
  | 'bpmn-pool';

export type AnchorSide = 'top' | 'right' | 'bottom' | 'left';

export interface NodeGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export interface NodeStyle {
  fill: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
  textColor: string;
  fontSize: number;
  fontWeight: 'normal' | 'medium' | 'semibold' | 'bold';
  borderRadius?: number;
}

export interface SemanticData {
  kind: string;
  payload: Record<string, unknown>;
}

export interface NodeComment {
  id: EntityId;
  author: string;
  text: string;
  createdAt: string;
  resolved: boolean;
}

export interface DiagramNode {
  id: EntityId;
  type: NodeShapeType;
  label: string;
  geometry: NodeGeometry;
  style: NodeStyle;
  layerId: EntityId;
  groupId?: EntityId;
  locked: boolean;
  zIndex: number;
  semantic?: SemanticData;
  comments?: NodeComment[];
}

export type EdgeRoutingType = 'straight' | 'orthogonal' | 'curved';
export type EdgeMarkerType =
  | 'none'
  | 'arrow'
  | 'open-arrow'
  | 'hollow-triangle'
  | 'diamond'
  | 'hollow-diamond'
  | 'circle';

export interface EdgeStyle {
  stroke: string;
  strokeWidth: number;
  dashed: boolean;
  startMarker: EdgeMarkerType;
  endMarker: EdgeMarkerType;
}

export interface DiagramEdge {
  id: EntityId;
  sourceNodeId: EntityId;
  targetNodeId: EntityId;
  sourceAnchor?: AnchorSide;
  targetAnchor?: AnchorSide;
  label?: string;
  sourceLabel?: string;
  targetLabel?: string;
  routing: EdgeRoutingType;
  waypoints: Point[];
  style: EdgeStyle;
  layerId: EntityId;
  semantic?: SemanticData;
}

export interface DiagramLayer {
  id: EntityId;
  name: string;
  visible: boolean;
  locked: boolean;
  order: number;
}

export interface DiagramPage {
  id: EntityId;
  name: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  layers: DiagramLayer[];
  viewport: ViewportState;
  grid: GridSettings;
}

export interface DocumentSnapshot {
  id: EntityId;
  name: string;
  createdAt: string;
  pages: DiagramPage[];
}

export interface CustomComponentTemplate {
  id: EntityId;
  name: string;
  category: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  createdAt: string;
}

export interface KadroDocument {
  schemaVersion: typeof KADRO_SCHEMA_VERSION;
  id: EntityId;
  projectId: EntityId;
  name: string;
  category: DiagramCategory;
  tags: string[];
  pages: DiagramPage[];
  activePageId: EntityId;
  snapshots?: DocumentSnapshot[];
  createdAt: string;
  updatedAt: string;
}

export interface KadroProject {
  schemaVersion: typeof KADRO_SCHEMA_VERSION;
  id: EntityId;
  name: string;
  description: string;
  tags: string[];
  favorite: boolean;
  folder: string;
  createdAt: string;
  updatedAt: string;
}
