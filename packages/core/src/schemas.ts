import { z } from 'zod';
import { KADRO_SCHEMA_VERSION, type KadroDocument, type KadroProject } from './types';

export const PointSchema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
});

export const GridSettingsSchema = z.object({
  mode: z.enum(['dots', 'lines', 'none']),
  size: z.number().min(4).max(200),
  snapToGrid: z.boolean(),
});

export const ViewportStateSchema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
  zoom: z.number().min(0.1).max(8),
});

export const NodeGeometrySchema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
  width: z.number().positive().max(20000),
  height: z.number().positive().max(20000),
  rotation: z.number().finite(),
});

export const NodeStyleSchema = z.object({
  fill: z.string().max(64),
  stroke: z.string().max(64),
  strokeWidth: z.number().min(0).max(32),
  opacity: z.number().min(0).max(1),
  textColor: z.string().max(64),
  fontSize: z.number().min(6).max(144),
  fontWeight: z.enum(['normal', 'medium', 'semibold', 'bold']),
  borderRadius: z.number().min(0).max(500).optional(),
});

export const SemanticDataSchema = z.object({
  kind: z.string().min(1).max(128),
  payload: z.record(z.string(), z.unknown()),
});

export const NodeCommentSchema = z.object({
  id: z.string().min(1).max(128),
  author: z.string().min(1).max(128),
  text: z.string().max(4000),
  createdAt: z.string(),
  resolved: z.boolean(),
});

export const NodeShapeTypeSchema = z.enum([
  'rectangle',
  'rounded-rectangle',
  'ellipse',
  'diamond',
  'parallelogram',
  'cylinder',
  'document',
  'text',
  'uml-class',
  'uml-interface',
  'uml-actor',
  'uml-usecase',
  'uml-component',
  'uml-package',
  'uml-node',
  'uml-lifeline',
  'db-table',
  'er-entity',
  'arch-service',
  'arch-cloud',
  'arch-queue',
  'bpmn-start-event',
  'bpmn-intermediate-event',
  'bpmn-end-event',
  'bpmn-task',
  'bpmn-gateway-xor',
  'bpmn-gateway-and',
  'bpmn-pool',
]);

export const DiagramNodeSchema = z.object({
  id: z.string().min(1).max(128),
  type: NodeShapeTypeSchema,
  label: z.string().max(10000),
  geometry: NodeGeometrySchema,
  style: NodeStyleSchema,
  layerId: z.string().min(1).max(128),
  groupId: z.string().min(1).max(128).optional(),
  locked: z.boolean(),
  zIndex: z.number().int(),
  semantic: SemanticDataSchema.optional(),
  comments: z.array(NodeCommentSchema).optional(),
});

export const EdgeMarkerSchema = z.enum([
  'none',
  'arrow',
  'open-arrow',
  'hollow-triangle',
  'diamond',
  'hollow-diamond',
  'circle',
]);

export const EdgeStyleSchema = z.object({
  stroke: z.string().max(64),
  strokeWidth: z.number().min(0.5).max(24),
  dashed: z.boolean(),
  startMarker: EdgeMarkerSchema,
  endMarker: EdgeMarkerSchema,
});

export const DiagramEdgeSchema = z.object({
  id: z.string().min(1).max(128),
  sourceNodeId: z.string().min(1).max(128),
  targetNodeId: z.string().min(1).max(128),
  sourceAnchor: z.enum(['top', 'right', 'bottom', 'left']).optional(),
  targetAnchor: z.enum(['top', 'right', 'bottom', 'left']).optional(),
  label: z.string().max(2000).optional(),
  sourceLabel: z.string().max(64).optional(),
  targetLabel: z.string().max(64).optional(),
  routing: z.enum(['straight', 'orthogonal', 'curved']),
  waypoints: z.array(PointSchema).max(500),
  style: EdgeStyleSchema,
  layerId: z.string().min(1).max(128),
  semantic: SemanticDataSchema.optional(),
});

export const DiagramLayerSchema = z.object({
  id: z.string().min(1).max(128),
  name: z.string().min(1).max(128),
  visible: z.boolean(),
  locked: z.boolean(),
  order: z.number().int(),
});

export const DiagramPageSchema = z.object({
  id: z.string().min(1).max(128),
  name: z.string().min(1).max(200),
  nodes: z.array(DiagramNodeSchema),
  edges: z.array(DiagramEdgeSchema),
  layers: z.array(DiagramLayerSchema).min(1),
  viewport: ViewportStateSchema,
  grid: GridSettingsSchema,
});

export const DocumentSnapshotSchema = z.object({
  id: z.string().min(1).max(128),
  name: z.string().min(1).max(200),
  createdAt: z.string(),
  pages: z.array(DiagramPageSchema).min(1),
});

export const KadroDocumentSchema = z.object({
  schemaVersion: z.literal(KADRO_SCHEMA_VERSION),
  id: z.string().min(1).max(128),
  projectId: z.string().min(1).max(128),
  name: z.string().min(1).max(200),
  category: z.enum([
    'general',
    'flowchart',
    'uml',
    'er-database',
    'software-architecture',
    'bpmn',
    'mindmap',
  ]),
  tags: z.array(z.string().max(64)).max(50),
  pages: z.array(DiagramPageSchema).min(1),
  activePageId: z.string().min(1).max(128),
  snapshots: z.array(DocumentSnapshotSchema).optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const KadroProjectSchema = z.object({
  schemaVersion: z.literal(KADRO_SCHEMA_VERSION),
  id: z.string().min(1).max(128),
  name: z.string().min(1).max(200),
  description: z.string().max(2000),
  tags: z.array(z.string().max(64)).max(50),
  favorite: z.boolean(),
  folder: z.string().max(256),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export function parseKadroDocument(input: unknown): ValidationResult<KadroDocument> {
  const result = KadroDocumentSchema.safeParse(input);
  if (!result.success) {
    return {
      ok: false,
      error: result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
    };
  }
  return { ok: true, data: result.data };
}

export function parseKadroProject(input: unknown): ValidationResult<KadroProject> {
  const result = KadroProjectSchema.safeParse(input);
  if (!result.success) {
    return {
      ok: false,
      error: result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
    };
  }
  return { ok: true, data: result.data };
}
