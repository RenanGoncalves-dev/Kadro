import type { DiagramPage } from '@kadro/core';

export interface ValidationIssue {
  severity: 'error' | 'warning';
  code: string;
  message: string;
  nodeId?: string;
}

/**
 * Progressive BPMN 2.0 structural validator.
 */
export function validateBpmnPage(page: DiagramPage): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const bpmnNodes = page.nodes.filter((n) => n.type.startsWith('bpmn-'));
  if (bpmnNodes.length === 0) return issues;

  const hasStart = bpmnNodes.some((n) => n.type === 'bpmn-start-event');
  const hasEnd = bpmnNodes.some((n) => n.type === 'bpmn-end-event');

  if (!hasStart) {
    issues.push({
      severity: 'error',
      code: 'BPMN_NO_START',
      message: 'Processo BPMN não possui Evento Inicial.',
    });
  }
  if (!hasEnd) {
    issues.push({
      severity: 'error',
      code: 'BPMN_NO_END',
      message: 'Processo BPMN não possui Evento Final.',
    });
  }

  for (const node of bpmnNodes) {
    if (node.type === 'bpmn-pool') continue;
    const incoming = page.edges.filter((e) => e.targetNodeId === node.id).length;
    const outgoing = page.edges.filter((e) => e.sourceNodeId === node.id).length;

    if (node.type === 'bpmn-start-event' && incoming > 0) {
      issues.push({
        severity: 'error',
        code: 'BPMN_START_INCOMING',
        message: `Evento Inicial "${node.label}" não deve receber fluxos de sequência.`,
        nodeId: node.id,
      });
    }
    if (node.type === 'bpmn-end-event' && outgoing > 0) {
      issues.push({
        severity: 'error',
        code: 'BPMN_END_OUTGOING',
        message: `Evento Final "${node.label}" não deve possuir fluxos de saída.`,
        nodeId: node.id,
      });
    }
    if (node.type === 'bpmn-task' && (incoming === 0 || outgoing === 0)) {
      issues.push({
        severity: 'warning',
        code: 'BPMN_TASK_DISCONNECTED',
        message: `Atividade "${node.label}" está sem conexão de entrada ou saída.`,
        nodeId: node.id,
      });
    }
    if (
      (node.type === 'bpmn-gateway-xor' || node.type === 'bpmn-gateway-and') &&
      outgoing < 2 &&
      incoming < 2
    ) {
      issues.push({
        severity: 'warning',
        code: 'BPMN_GATEWAY_SINGLE_BRANCH',
        message: `Gateway "${node.label}" deveria bifurcar ou convergir pelo menos 2 fluxos.`,
        nodeId: node.id,
      });
    }
  }

  return issues;
}

export interface DbColumnDef {
  name: string;
  dataType: string;
  pk?: boolean;
  fk?: boolean;
  notNull?: boolean;
  unique?: boolean;
  defaultValue?: string;
  references?: string;
}

export function extractDbTables(page: DiagramPage): Array<{
  nodeId: string;
  tableName: string;
  columns: DbColumnDef[];
}> {
  return page.nodes
    .filter((n) => n.type === 'db-table')
    .map((n) => ({
      nodeId: n.id,
      tableName: n.label.trim() || 'tabela_sem_nome',
      columns: ((n.semantic?.payload?.columns ?? []) as DbColumnDef[]),
    }));
}

export function validateDatabasePage(page: DiagramPage): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const tables = extractDbTables(page);
  for (const t of tables) {
    if (t.columns.length === 0) {
      issues.push({
        severity: 'warning',
        code: 'DB_EMPTY_TABLE',
        message: `Tabela "${t.tableName}" não possui colunas definidas.`,
        nodeId: t.nodeId,
      });
    }
    if (!t.columns.some((c) => c.pk)) {
      issues.push({
        severity: 'warning',
        code: 'DB_NO_PK',
        message: `Tabela "${t.tableName}" não possui Chave Primária (PK) — recomendado para 1FN/2FN.`,
        nodeId: t.nodeId,
      });
    }
  }
  return issues;
}
