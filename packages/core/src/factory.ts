import {
  KADRO_SCHEMA_VERSION,
  type AnchorSide,
  type DiagramCategory,
  type DiagramEdge,
  type DiagramLayer,
  type DiagramNode,
  type DiagramPage,
  type EdgeRoutingType,
  type EntityId,
  type KadroDocument,
  type KadroProject,
  type NodeShapeType,
  type SemanticData,
} from './types';

export function createId(prefix = 'id'): EntityId {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  const random = Math.random().toString(36).slice(2, 10);
  const stamp = Date.now().toString(36);
  return `${prefix}_${stamp}_${random}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function createDefaultLayer(name = 'Camada Principal', order = 0): DiagramLayer {
  return {
    id: createId('layer'),
    name,
    visible: true,
    locked: false,
    order,
  };
}

export function createDefaultPage(name = 'Página 1'): DiagramPage {
  const defaultLayer = createDefaultLayer();
  return {
    id: createId('page'),
    name,
    nodes: [],
    edges: [],
    layers: [defaultLayer],
    viewport: { x: 0, y: 0, zoom: 1 },
    grid: { mode: 'dots', size: 20, snapToGrid: true },
  };
}

export function createDefaultDocument(
  projectId: EntityId,
  name = 'Diagrama sem título',
  category: DiagramCategory = 'general'
): KadroDocument {
  const firstPage = createDefaultPage('Página 1');
  const timestamp = nowIso();
  return {
    schemaVersion: KADRO_SCHEMA_VERSION,
    id: createId('doc'),
    projectId,
    name,
    category,
    tags: [],
    pages: [firstPage],
    activePageId: firstPage.id,
    snapshots: [],
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function createDefaultProject(
  name = 'Meu Projeto',
  description = '',
  folder = ''
): KadroProject {
  const timestamp = nowIso();
  return {
    schemaVersion: KADRO_SCHEMA_VERSION,
    id: createId('proj'),
    name,
    description,
    tags: [],
    favorite: false,
    folder,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export interface CreateNodeOptions {
  type: NodeShapeType;
  x: number;
  y: number;
  layerId: EntityId;
  zIndex?: number;
  label?: string;
  width?: number;
  height?: number;
  semantic?: SemanticData;
}

const DEFAULT_SHAPE_LABELS: Record<NodeShapeType, string> = {
  rectangle: 'Retângulo',
  'rounded-rectangle': 'Processo',
  ellipse: 'Início / Fim',
  diamond: 'Decisão',
  parallelogram: 'Entrada / Saída',
  cylinder: 'Banco de Dados',
  document: 'Documento',
  text: 'Texto',
  'uml-class': 'MinhaClasse',
  'uml-interface': 'IMinhaInterface',
  'uml-actor': 'Usuário',
  'uml-usecase': 'Realizar Login',
  'uml-component': 'Componente',
  'uml-package': 'Pacote',
  'uml-node': 'Servidor App',
  'uml-lifeline': 'Serviço',
  'db-table': 'usuarios',
  'er-entity': 'Entidade',
  'arch-service': 'Microsserviço',
  'arch-cloud': 'Nuvem / Rede',
  'arch-queue': 'Fila de Eventos',
  'bpmn-start-event': 'Início',
  'bpmn-intermediate-event': 'Evento',
  'bpmn-end-event': 'Fim',
  'bpmn-task': 'Executar Tarefa',
  'bpmn-gateway-xor': 'XOR',
  'bpmn-gateway-and': 'AND',
  'bpmn-pool': 'Pool / Processo',
};

const DEFAULT_SHAPE_SIZES: Record<NodeShapeType, { width: number; height: number }> = {
  rectangle: { width: 160, height: 80 },
  'rounded-rectangle': { width: 160, height: 80 },
  ellipse: { width: 140, height: 76 },
  diamond: { width: 140, height: 100 },
  parallelogram: { width: 170, height: 76 },
  cylinder: { width: 140, height: 100 },
  document: { width: 160, height: 90 },
  text: { width: 160, height: 40 },
  'uml-class': { width: 220, height: 150 },
  'uml-interface': { width: 220, height: 130 },
  'uml-actor': { width: 80, height: 110 },
  'uml-usecase': { width: 170, height: 80 },
  'uml-component': { width: 180, height: 90 },
  'uml-package': { width: 220, height: 140 },
  'uml-node': { width: 180, height: 110 },
  'uml-lifeline': { width: 140, height: 240 },
  'db-table': { width: 240, height: 160 },
  'er-entity': { width: 160, height: 70 },
  'arch-service': { width: 180, height: 90 },
  'arch-cloud': { width: 190, height: 100 },
  'arch-queue': { width: 180, height: 70 },
  'bpmn-start-event': { width: 56, height: 56 },
  'bpmn-intermediate-event': { width: 56, height: 56 },
  'bpmn-end-event': { width: 56, height: 56 },
  'bpmn-task': { width: 170, height: 84 },
  'bpmn-gateway-xor': { width: 68, height: 68 },
  'bpmn-gateway-and': { width: 68, height: 68 },
  'bpmn-pool': { width: 520, height: 220 },
};

function defaultSemanticForType(type: NodeShapeType): SemanticData | undefined {
  if (type === 'uml-class' || type === 'uml-interface') {
    return {
      kind: 'uml-class',
      payload: {
        stereotype: type === 'uml-interface' ? 'interface' : '',
        attributes: ['- id: UUID', '- nome: string'],
        methods: ['+ salvar(): void', '+ validar(): boolean'],
      },
    };
  }
  if (type === 'db-table') {
    return {
      kind: 'db-table',
      payload: {
        columns: [
          { name: 'id', dataType: 'BIGINT', pk: true, fk: false, notNull: true, unique: true },
          { name: 'nome', dataType: 'VARCHAR(120)', pk: false, fk: false, notNull: true, unique: false },
          { name: 'criado_em', dataType: 'TIMESTAMP', pk: false, fk: false, notNull: true, unique: false },
        ],
      },
    };
  }
  if (type.startsWith('bpmn-')) {
    return {
      kind: 'bpmn',
      payload: {
        bpmnType: type.replace('bpmn-', ''),
      },
    };
  }
  return undefined;
}

function defaultStrokeForType(type: NodeShapeType): string {
  if (type === 'text') return 'transparent';
  if (type === 'bpmn-start-event') return '#16a34a';
  if (type === 'bpmn-intermediate-event') return '#d97706';
  if (type === 'bpmn-end-event') return '#dc2626';
  if (type.startsWith('bpmn-gateway')) return '#d97706';
  if (type === 'db-table' || type === 'er-entity') return '#0d9488';
  if (type.startsWith('uml-')) return '#7c3aed';
  if (type.startsWith('arch-')) return '#0284c7';
  return '#2563eb';
}

export function createNode(options: CreateNodeOptions): DiagramNode {
  const defaults = DEFAULT_SHAPE_SIZES[options.type];
  const isText = options.type === 'text';

  return {
    id: createId('node'),
    type: options.type,
    label: options.label ?? DEFAULT_SHAPE_LABELS[options.type],
    geometry: {
      x: options.x,
      y: options.y,
      width: options.width ?? defaults.width,
      height: options.height ?? defaults.height,
      rotation: 0,
    },
    style: {
      fill: isText ? 'transparent' : '#ffffff',
      stroke: defaultStrokeForType(options.type),
      strokeWidth: isText ? 0 : options.type === 'bpmn-end-event' ? 4 : 2,
      opacity: 1,
      textColor: '#0f172a',
      fontSize: 13,
      fontWeight: 'medium',
      borderRadius:
        options.type === 'rounded-rectangle' ||
        options.type === 'bpmn-task' ||
        options.type === 'arch-service'
          ? 12
          : 2,
    },
    layerId: options.layerId,
    locked: false,
    zIndex: options.zIndex ?? 0,
    semantic: options.semantic ?? defaultSemanticForType(options.type),
    comments: [],
  };
}

export interface CreateEdgeOptions {
  sourceNodeId: EntityId;
  targetNodeId: EntityId;
  layerId: EntityId;
  sourceAnchor?: AnchorSide;
  targetAnchor?: AnchorSide;
  label?: string;
  routing?: EdgeRoutingType;
  dashed?: boolean;
  endMarker?: DiagramEdge['style']['endMarker'];
  startMarker?: DiagramEdge['style']['startMarker'];
  semantic?: SemanticData;
}

export function createEdge(options: CreateEdgeOptions): DiagramEdge {
  return {
    id: createId('edge'),
    sourceNodeId: options.sourceNodeId,
    targetNodeId: options.targetNodeId,
    sourceAnchor: options.sourceAnchor,
    targetAnchor: options.targetAnchor,
    label: options.label ?? '',
    routing: options.routing ?? 'orthogonal',
    waypoints: [],
    style: {
      stroke: '#475569',
      strokeWidth: 2,
      dashed: options.dashed ?? false,
      startMarker: options.startMarker ?? 'none',
      endMarker: options.endMarker ?? 'arrow',
    },
    layerId: options.layerId,
    semantic: options.semantic,
  };
}
