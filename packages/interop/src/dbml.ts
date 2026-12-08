import {
  createEdge,
  createNode,
  type DiagramEdge,
  type DiagramNode,
  type DiagramPage,
} from '@kadro/core';
import { extractDbTables, type DbColumnDef } from '@kadro/diagrams';
import type { InteropResult } from './sql';

export function generateDbml(page: DiagramPage): InteropResult<string> {
  const tables = extractDbTables(page);
  const warnings: string[] = [];

  if (tables.length === 0) {
    return {
      output: '// Nenhuma tabela (db-table) encontrada na página atual.',
      warnings: ['Adicione tabelas SQL para gerar código DBML.'],
    };
  }

  const lines: string[] = ['// Gerado pelo Kadro (DBML)', ''];
  const refs: string[] = [];

  for (const table of tables) {
    lines.push(`Table ${table.tableName} {`);
    for (const col of table.columns) {
      const attrs: string[] = [];
      if (col.pk) attrs.push('pk');
      if (col.notNull && !col.pk) attrs.push('not null');
      if (col.unique && !col.pk) attrs.push('unique');
      const attrStr = attrs.length > 0 ? ` [${attrs.join(', ')}]` : '';
      lines.push(`  ${col.name} ${col.dataType.toLowerCase()}${attrStr}`);

      if (col.fk && col.references && col.references.includes('.')) {
        refs.push(`Ref: ${table.tableName}.${col.name} > ${col.references}`);
      }
    }
    lines.push('}', '');
  }

  if (refs.length > 0) {
    lines.push(...refs);
  }

  return { output: lines.join('\n').trim(), warnings };
}

export function parseDbmlToDiagram(
  dbmlText: string,
  layerId: string
): InteropResult<{ nodes: DiagramNode[]; edges: DiagramEdge[] }> {
  const warnings: string[] = [];
  const nodes: DiagramNode[] = [];
  const edges: DiagramEdge[] = [];
  const tableMap = new Map<string, DiagramNode>();

  const tableRegex = /Table\s+([a-zA-Z0-9_]+)\s*\{([\s\S]*?)\}/gi;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = tableRegex.exec(dbmlText)) !== null) {
    const tableName = match[1]!;
    const body = match[2]!;
    const columns: DbColumnDef[] = [];

    for (const rawLine of body.split('\n')) {
      const line = rawLine.replace(/\/\/.*$/, '').trim();
      if (!line) continue;
      const colMatch = line.match(/^([a-zA-Z0-9_]+)\s+([a-zA-Z0-9_(),]+)(?:\s*\[([^\]]+)\])?/);
      if (!colMatch) {
        warnings.push(`Linha DBML ignorada em ${tableName}: ${line}`);
        continue;
      }
      const attrs = (colMatch[3] ?? '').toLowerCase();
      columns.push({
        name: colMatch[1]!,
        dataType: colMatch[2]!.toUpperCase(),
        pk: attrs.includes('pk') || attrs.includes('primary key'),
        fk: false,
        notNull: attrs.includes('not null') || attrs.includes('pk'),
        unique: attrs.includes('unique'),
      });
    }

    const node = createNode({
      type: 'db-table',
      x: 80 + (idx % 3) * 300,
      y: 80 + Math.floor(idx / 3) * 240,
      width: 240,
      height: Math.max(120, 44 + columns.length * 22),
      layerId,
      label: tableName,
      semantic: { kind: 'db-table', payload: { columns } },
    });
    nodes.push(node);
    tableMap.set(tableName.toLowerCase(), node);
    idx++;
  }

  const refRegex = /Ref\s*:\s*([a-zA-Z0-9_]+)\.([a-zA-Z0-9_]+)\s*([<>-])\s*([a-zA-Z0-9_]+)\.([a-zA-Z0-9_]+)/gi;
  let refMatch: RegExpExecArray | null;
  while ((refMatch = refRegex.exec(dbmlText)) !== null) {
    const leftTable = tableMap.get(refMatch[1]!.toLowerCase());
    const rightTable = tableMap.get(refMatch[4]!.toLowerCase());
    if (leftTable && rightTable) {
      const cols = (leftTable.semantic?.payload?.columns ?? []) as DbColumnDef[];
      const col = cols.find((c) => c.name === refMatch![2]);
      if (col) {
        col.fk = true;
        col.references = `${refMatch[4]}.${refMatch[5]}`;
      }
      const edge = createEdge({
        sourceNodeId: rightTable.id,
        targetNodeId: leftTable.id,
        layerId,
        label: refMatch[2],
      });
      edge.sourceLabel = '1';
      edge.targetLabel = '0..*';
      edges.push(edge);
    }
  }

  if (nodes.length === 0) {
    warnings.push('Nenhuma definição "Table Nome { ... }" encontrada no DBML.');
  }

  return { output: { nodes, edges }, warnings };
}
