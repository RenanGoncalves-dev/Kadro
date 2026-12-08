import {
  createEdge,
  createNode,
  type DiagramEdge,
  type DiagramNode,
  type DiagramPage,
} from '@kadro/core';
import { extractDbTables, type DbColumnDef } from '@kadro/diagrams';

export type SqlDialect = 'postgresql' | 'mysql' | 'mariadb' | 'sqlite' | 'sqlserver';

export interface InteropResult<T> {
  output: T;
  warnings: string[];
}

function quoteIdent(name: string, dialect: SqlDialect): string {
  const clean = name.replace(/[^a-zA-Z0-9_]/g, '_');
  if (dialect === 'mysql' || dialect === 'mariadb') return `\`${clean}\``;
  if (dialect === 'sqlserver') return `[${clean}]`;
  return `"${clean}"`;
}

function mapColumnType(
  col: DbColumnDef,
  dialect: SqlDialect,
  warnings: string[],
  tableName: string
): string {
  const raw = (col.dataType || 'VARCHAR(255)').trim().toUpperCase();

  if (dialect === 'sqlite') {
    if (col.pk && (raw.includes('INT') || raw === 'SERIAL')) {
      return 'INTEGER PRIMARY KEY AUTOINCREMENT';
    }
    if (raw === 'JSONB' || raw === 'JSON' || raw === 'UUID') {
      warnings.push(
        `SQLite: tipo "${raw}" em ${tableName}.${col.name} convertido para TEXT (sem tipo nativo).`
      );
      return 'TEXT';
    }
    if (raw === 'BOOLEAN' || raw === 'BOOL') return 'INTEGER';
    return raw;
  }

  if (dialect === 'postgresql') {
    if (col.pk && raw === 'BIGINT') return 'BIGINT GENERATED ALWAYS AS IDENTITY';
    if (col.pk && raw === 'INT') return 'INTEGER GENERATED ALWAYS AS IDENTITY';
    if (raw === 'DATETIME') return 'TIMESTAMP';
    return raw;
  }

  if (dialect === 'mysql' || dialect === 'mariadb') {
    if (raw === 'JSONB') {
      warnings.push(
        `${dialect.toUpperCase()}: tipo JSONB em ${tableName}.${col.name} convertido para JSON.`
      );
      return 'JSON';
    }
    if (raw === 'UUID') return 'CHAR(36)';
    return raw;
  }

  if (dialect === 'sqlserver') {
    if (raw === 'BOOLEAN' || raw === 'BOOL') return 'BIT';
    if (raw === 'TIMESTAMP') return 'DATETIME2';
    if (raw === 'TEXT') return 'NVARCHAR(MAX)';
    if (raw === 'UUID') return 'UNIQUEIDENTIFIER';
    if (raw === 'JSONB' || raw === 'JSON') {
      warnings.push(
        `SQL Server: tipo "${raw}" em ${tableName}.${col.name} convertido para NVARCHAR(MAX).`
      );
      return 'NVARCHAR(MAX)';
    }
    return raw;
  }

  return raw;
}

export function generateSql(page: DiagramPage, dialect: SqlDialect): InteropResult<string> {
  const tables = extractDbTables(page);
  const warnings: string[] = [];

  if (tables.length === 0) {
    return {
      output: `-- Nenhuma tabela (db-table) encontrada na página "${page.name}".`,
      warnings: ['Adicione elementos "Tabela SQL" para gerar DDL.'],
    };
  }

  const statements: string[] = [
    `-- Gerado pelo Kadro | Dialeto: ${dialect.toUpperCase()}`,
    `-- Atenção: revise índices, schemas e restrições específicas do seu SGBD antes de executar em produção.`,
    '',
  ];

  for (const table of tables) {
    const qTable = quoteIdent(table.tableName, dialect);
    const lines: string[] = [];
    const pkCols = table.columns.filter((c) => c.pk);
    const inlineSqlitePk =
      dialect === 'sqlite' &&
      pkCols.length === 1 &&
      (pkCols[0]!.dataType.toUpperCase().includes('INT') ||
        pkCols[0]!.dataType.toUpperCase() === 'SERIAL');

    for (const col of table.columns) {
      const qCol = quoteIdent(col.name, dialect);
      const mappedType = mapColumnType(col, dialect, warnings, table.tableName);
      const parts = [`  ${qCol} ${mappedType}`];

      if ((dialect === 'mysql' || dialect === 'mariadb') && col.pk && pkCols.length === 1 && mappedType.includes('INT')) {
        parts.push('AUTO_INCREMENT');
      }
      if (dialect === 'sqlserver' && col.pk && pkCols.length === 1 && mappedType.includes('INT')) {
        parts.push('IDENTITY(1,1)');
      }
      if (col.notNull && !inlineSqlitePk) parts.push('NOT NULL');
      if (col.unique && !col.pk) parts.push('UNIQUE');
      if (col.defaultValue) parts.push(`DEFAULT ${col.defaultValue}`);

      lines.push(parts.join(' '));
    }

    if (pkCols.length > 0 && !inlineSqlitePk) {
      const pkList = pkCols.map((c) => quoteIdent(c.name, dialect)).join(', ');
      lines.push(`  PRIMARY KEY (${pkList})`);
    }

    for (const col of table.columns) {
      if (col.fk && col.references && col.references.includes('.')) {
        const [refTable, refCol] = col.references.split('.');
        if (refTable && refCol) {
          lines.push(
            `  FOREIGN KEY (${quoteIdent(col.name, dialect)}) REFERENCES ${quoteIdent(refTable, dialect)} (${quoteIdent(refCol, dialect)})`
          );
        }
      }
    }

    statements.push(`CREATE TABLE ${qTable} (\n${lines.join(',\n')}\n);`);
    statements.push('');
  }

  return { output: statements.join('\n').trim(), warnings };
}

export function parseSqlToDiagram(
  sqlText: string,
  layerId: string
): InteropResult<{ nodes: DiagramNode[]; edges: DiagramEdge[] }> {
  const warnings: string[] = [];
  const nodes: DiagramNode[] = [];
  const edges: DiagramEdge[] = [];
  const tableNodeByName = new Map<string, DiagramNode>();
  const pendingRefs: Array<{ fromTable: string; fromCol: string; toTable: string }> = [];

  const tableRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?["`[\]]?([a-zA-Z0-9_]+)["`[\]]?\s*\(([\s\S]*?)\)\s*;/gi;
  let match: RegExpExecArray | null;
  let index = 0;

  while ((match = tableRegex.exec(sqlText)) !== null) {
    const tableName = match[1]!;
    const body = match[2]!;
    const rawLines = body
      .split(/,(?![^(]*\))/)
      .map((l) => l.trim())
      .filter(Boolean);

    const columns: DbColumnDef[] = [];
    const pkNames = new Set<string>();

    for (const line of rawLines) {
      const upper = line.toUpperCase();
      if (upper.startsWith('PRIMARY KEY')) {
        const inner = line.match(/\(([^)]+)\)/)?.[1];
        if (inner) {
          inner.split(',').forEach((c) => pkNames.add(c.replace(/["`[\]\s]/g, '')));
        }
        continue;
      }
      if (upper.startsWith('FOREIGN KEY')) {
        const fkMatch = line.match(
          /FOREIGN\s+KEY\s*\(["`[\]]?([a-zA-Z0-9_]+)["`[\]]?\)\s*REFERENCES\s+["`[\]]?([a-zA-Z0-9_]+)["`[\]]?/i
        );
        if (fkMatch) {
          pendingRefs.push({
            fromTable: tableName,
            fromCol: fkMatch[1]!,
            toTable: fkMatch[2]!,
          });
        }
        continue;
      }
      if (upper.startsWith('CONSTRAINT') || upper.startsWith('UNIQUE') || upper.startsWith('CHECK')) {
        continue;
      }

      const colMatch = line.match(/^["`[\]]?([a-zA-Z0-9_]+)["`[\]]?\s+([a-zA-Z0-9_(),]+)(.*)$/i);
      if (!colMatch) {
        warnings.push(`Cláusula SQL não interpretada em "${tableName}": ${line.slice(0, 60)}`);
        continue;
      }
      const colName = colMatch[1]!;
      const colType = colMatch[2]!.toUpperCase();
      const rest = (colMatch[3] ?? '').toUpperCase();

      const inlineRef = line.match(/REFERENCES\s+["`[\]]?([a-zA-Z0-9_]+)["`[\]]?\s*\(["`[\]]?([a-zA-Z0-9_]+)["`[\]]?\)/i);
      if (inlineRef) {
        pendingRefs.push({ fromTable: tableName, fromCol: colName, toTable: inlineRef[1]! });
      }

      columns.push({
        name: colName,
        dataType: colType,
        pk: rest.includes('PRIMARY KEY'),
        fk: Boolean(inlineRef),
        notNull: rest.includes('NOT NULL') || rest.includes('PRIMARY KEY'),
        unique: rest.includes('UNIQUE'),
        references: inlineRef ? `${inlineRef[1]}.${inlineRef[2]}` : undefined,
      });
    }

    for (const col of columns) {
      if (pkNames.has(col.name)) col.pk = true;
    }

    const colX = 80 + (index % 3) * 300;
    const colY = 80 + Math.floor(index / 3) * 240;
    const node = createNode({
      type: 'db-table',
      x: colX,
      y: colY,
      width: 240,
      height: Math.max(120, 44 + columns.length * 22),
      layerId,
      label: tableName,
      semantic: { kind: 'db-table', payload: { columns } },
    });
    nodes.push(node);
    tableNodeByName.set(tableName.toLowerCase(), node);
    index++;
  }

  for (const ref of pendingRefs) {
    const src = tableNodeByName.get(ref.toTable.toLowerCase());
    const tgt = tableNodeByName.get(ref.fromTable.toLowerCase());
    if (src && tgt) {
      const targetCols = (tgt.semantic?.payload?.columns ?? []) as DbColumnDef[];
      const fkCol = targetCols.find((c) => c.name === ref.fromCol);
      if (fkCol) {
        fkCol.fk = true;
        fkCol.references = `${ref.toTable}.id`;
      }
      const edge = createEdge({
        sourceNodeId: src.id,
        targetNodeId: tgt.id,
        layerId,
        label: ref.fromCol,
      });
      edge.sourceLabel = '1';
      edge.targetLabel = '0..*';
      edges.push(edge);
    }
  }

  if (nodes.length === 0) {
    warnings.push('Nenhuma instrução CREATE TABLE ... ; encontrada no SQL informado.');
  } else {
    warnings.push('Layout gerado automaticamente em grade. Ajuste as posições no canvas conforme necessário.');
  }

  return { output: { nodes, edges }, warnings };
}
