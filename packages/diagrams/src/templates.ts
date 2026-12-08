import {
  createEdge,
  createNode,
  type DiagramCategory,
  type DiagramEdge,
  type DiagramNode,
} from '@kadro/core';

export interface DiagramTemplate {
  id: string;
  name: string;
  description: string;
  category: DiagramCategory;
  build: (layerId: string) => { nodes: DiagramNode[]; edges: DiagramEdge[] };
}

export const DIAGRAM_TEMPLATES: DiagramTemplate[] = [
  {
    id: 'tpl-flowchart-approval',
    name: 'Fluxograma de Aprovação',
    description: 'Fluxo condicional clássico com início, análise, decisão e encerramento.',
    category: 'flowchart',
    build: (layerId) => {
      const start = createNode({ type: 'ellipse', x: 80, y: 140, layerId, label: 'Solicitação Recebida' });
      const review = createNode({ type: 'rounded-rectangle', x: 280, y: 140, layerId, label: 'Analisar Requisitos' });
      const decision = createNode({ type: 'diamond', x: 500, y: 130, layerId, label: 'Aprovado?' });
      const exec = createNode({ type: 'rounded-rectangle', x: 720, y: 80, layerId, label: 'Executar Entrega' });
      const reject = createNode({ type: 'rounded-rectangle', x: 720, y: 220, layerId, label: 'Solicitar Ajustes' });
      return {
        nodes: [start, review, decision, exec, reject],
        edges: [
          createEdge({ sourceNodeId: start.id, targetNodeId: review.id, layerId }),
          createEdge({ sourceNodeId: review.id, targetNodeId: decision.id, layerId }),
          createEdge({ sourceNodeId: decision.id, targetNodeId: exec.id, layerId, label: 'Sim' }),
          createEdge({ sourceNodeId: decision.id, targetNodeId: reject.id, layerId, label: 'Não', dashed: true }),
        ],
      };
    },
  },
  {
    id: 'tpl-db-orders',
    name: 'Modelo ER / Banco de Dados — Pedidos',
    description: 'Tabelas clientes, pedidos e itens com chaves primárias e estrangeiras prontas para gerar SQL.',
    category: 'er-database',
    build: (layerId) => {
      const clientes = createNode({
        type: 'db-table',
        x: 60,
        y: 100,
        width: 240,
        height: 150,
        layerId,
        label: 'clientes',
        semantic: {
          kind: 'db-table',
          payload: {
            columns: [
              { name: 'id', dataType: 'BIGINT', pk: true, fk: false, notNull: true, unique: true },
              { name: 'nome', dataType: 'VARCHAR(120)', pk: false, fk: false, notNull: true, unique: false },
              { name: 'email', dataType: 'VARCHAR(180)', pk: false, fk: false, notNull: true, unique: true },
              { name: 'criado_em', dataType: 'TIMESTAMP', pk: false, fk: false, notNull: true, unique: false },
            ],
          },
        },
      });
      const pedidos = createNode({
        type: 'db-table',
        x: 380,
        y: 100,
        width: 250,
        height: 150,
        layerId,
        label: 'pedidos',
        semantic: {
          kind: 'db-table',
          payload: {
            columns: [
              { name: 'id', dataType: 'BIGINT', pk: true, fk: false, notNull: true, unique: true },
              { name: 'cliente_id', dataType: 'BIGINT', pk: false, fk: true, notNull: true, unique: false, references: 'clientes.id' },
              { name: 'total', dataType: 'DECIMAL(10,2)', pk: false, fk: false, notNull: true, unique: false },
              { name: 'status', dataType: 'VARCHAR(32)', pk: false, fk: false, notNull: true, unique: false },
            ],
          },
        },
      });
      const e1 = createEdge({
        sourceNodeId: clientes.id,
        targetNodeId: pedidos.id,
        layerId,
        label: 'possui',
      });
      e1.sourceLabel = '1';
      e1.targetLabel = '0..*';
      return { nodes: [clientes, pedidos], edges: [e1] };
    },
  },
  {
    id: 'tpl-uml-classes',
    name: 'UML — Diagrama de Classes',
    description: 'Interface de repositório, entidade de domínio e serviço com herança e dependência.',
    category: 'uml',
    build: (layerId) => {
      const repo = createNode({
        type: 'uml-interface',
        x: 80,
        y: 80,
        layerId,
        label: 'IUsuarioRepositorio',
        semantic: {
          kind: 'uml-class',
          payload: {
            stereotype: 'interface',
            attributes: [],
            methods: ['+ buscarPorId(id): Usuario', '+ salvar(u: Usuario): void'],
          },
        },
      });
      const service = createNode({
        type: 'uml-class',
        x: 380,
        y: 80,
        layerId,
        label: 'AutenticacaoService',
        semantic: {
          kind: 'uml-class',
          payload: {
            stereotype: '',
            attributes: ['- repo: IUsuarioRepositorio'],
            methods: ['+ autenticar(email, senha): Token'],
          },
        },
      });
      return {
        nodes: [repo, service],
        edges: [
          createEdge({
            sourceNodeId: service.id,
            targetNodeId: repo.id,
            layerId,
            label: 'usa',
            dashed: true,
            endMarker: 'open-arrow',
          }),
        ],
      };
    },
  },
  {
    id: 'tpl-bpmn-support',
    name: 'BPMN 2.0 — Fluxo de Atendimento',
    description: 'Processo BPMN com evento inicial, triagem, gateway exclusivo e evento final.',
    category: 'bpmn',
    build: (layerId) => {
      const start = createNode({ type: 'bpmn-start-event', x: 80, y: 150, layerId, label: 'Chamado Aberto' });
      const triage = createNode({ type: 'bpmn-task', x: 200, y: 136, layerId, label: 'Triagem Técnica' });
      const gw = createNode({ type: 'bpmn-gateway-xor', x: 430, y: 144, layerId, label: 'Crítico?' });
      const n2 = createNode({ type: 'bpmn-task', x: 560, y: 60, layerId, label: 'Escalar Nível 2' });
      const n1 = createNode({ type: 'bpmn-task', x: 560, y: 210, layerId, label: 'Resolver Nível 1' });
      const end = createNode({ type: 'bpmn-end-event', x: 800, y: 150, layerId, label: 'Encerrado' });
      return {
        nodes: [start, triage, gw, n2, n1, end],
        edges: [
          createEdge({ sourceNodeId: start.id, targetNodeId: triage.id, layerId }),
          createEdge({ sourceNodeId: triage.id, targetNodeId: gw.id, layerId }),
          createEdge({ sourceNodeId: gw.id, targetNodeId: n2.id, layerId, label: 'Sim' }),
          createEdge({ sourceNodeId: gw.id, targetNodeId: n1.id, layerId, label: 'Não' }),
          createEdge({ sourceNodeId: n2.id, targetNodeId: end.id, layerId }),
          createEdge({ sourceNodeId: n1.id, targetNodeId: end.id, layerId }),
        ],
      };
    },
  },
];
