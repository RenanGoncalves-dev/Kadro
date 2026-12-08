import { describe, expect, it } from 'vitest';
import { createDefaultPage } from '@kadro/core';
import { DIAGRAM_TEMPLATES } from '@kadro/diagrams';
import {
  generateDbml,
  generateMermaid,
  generatePlantUml,
  generateSql,
  parseDbmlToDiagram,
  parseMermaidToDiagram,
  parseSqlToDiagram,
  sanitizeSvgMarkup,
} from '../index';

describe('@kadro/interop — SQL, DBML, Mermaid, PlantUML & SVG sanitization', () => {
  it('generates dialect-specific SQL for PostgreSQL, MySQL, SQLite and SQL Server', () => {
    const page = createDefaultPage('ER');
    const built = DIAGRAM_TEMPLATES.find((t) => t.id === 'tpl-db-orders')!.build(
      page.layers[0]!.id
    );
    page.nodes = built.nodes;
    page.edges = built.edges;

    const pg = generateSql(page, 'postgresql');
    expect(pg.output).toContain('GENERATED ALWAYS AS IDENTITY');
    expect(pg.output).toContain('FOREIGN KEY ("cliente_id") REFERENCES "clientes" ("id")');

    const mysql = generateSql(page, 'mysql');
    expect(mysql.output).toContain('AUTO_INCREMENT');
    expect(mysql.output).toContain('`clientes`');

    const sqlite = generateSql(page, 'sqlite');
    expect(sqlite.output).toContain('INTEGER PRIMARY KEY AUTOINCREMENT');

    const mssql = generateSql(page, 'sqlserver');
    expect(mssql.output).toContain('IDENTITY(1,1)');
    expect(mssql.output).toContain('[clientes]');
  });

  it('parses SQL CREATE TABLE statements into tables and foreign key edges', () => {
    const sql = `
      CREATE TABLE usuarios (
        id BIGINT PRIMARY KEY,
        email VARCHAR(180) NOT NULL UNIQUE
      );
      CREATE TABLE posts (
        id BIGINT PRIMARY KEY,
        usuario_id BIGINT NOT NULL,
        FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
      );
    `;
    const parsed = parseSqlToDiagram(sql, 'layer_1');
    expect(parsed.output.nodes).toHaveLength(2);
    expect(parsed.output.edges).toHaveLength(1);
  });

  it('round-trips DBML and Mermaid flowcharts', () => {
    const dbml = `
      Table contas {
        id bigint [pk]
        saldo decimal [not null]
      }
      Table lancamentos {
        id bigint [pk]
        conta_id bigint [not null]
      }
      Ref: lancamentos.conta_id > contas.id
    `;
    const parsedDbml = parseDbmlToDiagram(dbml, 'layer_1');
    expect(parsedDbml.output.nodes).toHaveLength(2);
    expect(parsedDbml.output.edges).toHaveLength(1);

    const page = createDefaultPage('DBML');
    page.nodes = parsedDbml.output.nodes;
    page.edges = parsedDbml.output.edges;
    const regen = generateDbml(page);
    expect(regen.output).toContain('Table contas');
    expect(regen.output).toContain('Ref: lancamentos.conta_id > contas.id');

    const mermaid = `
      flowchart TD
      A(["Início"]) --> B["Validar"]
      B --> C{"OK?"}
      C -->|"Sim"| D["Concluir"]
    `;
    const parsedMermaid = parseMermaidToDiagram(mermaid, 'layer_1');
    expect(parsedMermaid.output.nodes).toHaveLength(4);
    expect(parsedMermaid.output.edges).toHaveLength(3);

    const flowPage = createDefaultPage('Flow');
    flowPage.nodes = parsedMermaid.output.nodes;
    flowPage.edges = parsedMermaid.output.edges;
    expect(generateMermaid(flowPage).output).toContain('flowchart TD');
    expect(generatePlantUml(flowPage).output).toContain('@startuml');
  });

  it('strips malicious script tags and event handlers from SVG markup', () => {
    const dirty = `<svg><script>alert(1)</script><rect onclick="evil()" width="10" height="10"/></svg>`;
    const clean = sanitizeSvgMarkup(dirty);
    expect(clean).not.toContain('<script>');
    expect(clean).not.toContain('onclick=');
  });
});
