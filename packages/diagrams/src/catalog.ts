import type { DiagramCategory, NodeShapeType } from '@kadro/core';

export interface ShapeCatalogItem {
  type: NodeShapeType;
  label: string;
  description: string;
}

export interface ShapeCatalogCategory {
  id: string;
  title: string;
  category: DiagramCategory;
  items: ShapeCatalogItem[];
}

export const SHAPE_CATALOG: ShapeCatalogCategory[] = [
  {
    id: 'flowchart',
    title: 'Fluxogramas',
    category: 'flowchart',
    items: [
      { type: 'ellipse', label: 'Início / Fim', description: 'Terminal de início ou término de fluxo' },
      { type: 'rounded-rectangle', label: 'Processo', description: 'Etapa ou operação sequencial' },
      { type: 'diamond', label: 'Decisão', description: 'Desvio condicional (Sim/Não)' },
      { type: 'parallelogram', label: 'Entrada / Saída', description: 'Leitura ou escrita de dados' },
      { type: 'document', label: 'Documento', description: 'Relatório ou artefato gerado' },
      { type: 'cylinder', label: 'Armazenamento', description: 'Base de dados ou repositório' },
      { type: 'rectangle', label: 'Bloco', description: 'Retângulo padrão' },
      { type: 'text', label: 'Texto', description: 'Anotação textual livre' },
    ],
  },
  {
    id: 'uml',
    title: 'UML',
    category: 'uml',
    items: [
      { type: 'uml-class', label: 'Classe', description: 'Classe com atributos e métodos' },
      { type: 'uml-interface', label: 'Interface', description: 'Contrato «interface»' },
      { type: 'uml-actor', label: 'Ator', description: 'Usuário ou sistema externo (Use Case)' },
      { type: 'uml-usecase', label: 'Caso de Uso', description: 'Funcionalidade do sistema' },
      { type: 'uml-component', label: 'Componente', description: 'Módulo ou biblioteca de software' },
      { type: 'uml-package', label: 'Pacote', description: 'Agrupamento lógico de módulos' },
      { type: 'uml-node', label: 'Implantação', description: 'Nó físico ou container (Deployment)' },
      { type: 'uml-lifeline', label: 'Linha de Vida', description: 'Participante de diagrama de sequência' },
    ],
  },
  {
    id: 'database',
    title: 'Banco de Dados & ER',
    category: 'er-database',
    items: [
      { type: 'db-table', label: 'Tabela SQL', description: 'Tabela física/lógica com colunas PK/FK' },
      { type: 'er-entity', label: 'Entidade ER', description: 'Entidade do modelo conceitual' },
      { type: 'diamond', label: 'Relacionamento', description: 'Relacionamento ER (1:1, 1:N, N:N)' },
      { type: 'cylinder', label: 'SGBD / Storage', description: 'Instância de banco de dados' },
    ],
  },
  {
    id: 'architecture',
    title: 'Arquitetura & Redes',
    category: 'software-architecture',
    items: [
      { type: 'arch-service', label: 'Microsserviço', description: 'Serviço ou API independente' },
      { type: 'arch-queue', label: 'Fila / Broker', description: 'Mensageria assíncrona (Kafka/RabbitMQ)' },
      { type: 'arch-cloud', label: 'Nuvem / Rede', description: 'Infraestrutura de rede ou VPC' },
      { type: 'uml-node', label: 'Servidor / VM', description: 'Host, container ou cluster' },
    ],
  },
  {
    id: 'bpmn',
    title: 'BPMN 2.0 (Progressivo)',
    category: 'bpmn',
    items: [
      { type: 'bpmn-start-event', label: 'Evento Inicial', description: 'Gatilho de início de processo' },
      { type: 'bpmn-task', label: 'Atividade / Tarefa', description: 'Unidade de trabalho executada' },
      { type: 'bpmn-gateway-xor', label: 'Gateway Exclusivo', description: 'Decisão XOR (apenas um caminho)' },
      { type: 'bpmn-gateway-and', label: 'Gateway Paralelo', description: 'Execução paralela AND' },
      { type: 'bpmn-intermediate-event', label: 'Evento Intermed.', description: 'Evento durante o fluxo' },
      { type: 'bpmn-end-event', label: 'Evento Final', description: 'Encerramento do processo' },
      { type: 'bpmn-pool', label: 'Pool', description: 'Participante ou organização BPMN' },
    ],
  },
];
