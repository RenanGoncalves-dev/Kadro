import { useEffect, useState } from 'react';
import { AlertTriangle, Play, RefreshCw } from 'lucide-react';
import { selectActivePage, useEditorStore } from '@kadro/engine';
import {
  generateDbml,
  generateMermaid,
  generatePlantUml,
  generateSql,
  parseDbmlToDiagram,
  parseMermaidToDiagram,
  parseSqlToDiagram,
  type SqlDialect,
} from '@kadro/interop';

type CodeFormat = 'mermaid' | 'dbml' | 'sql' | 'plantuml';

export function CodeSyncPanel() {
  const page = useEditorStore(selectActivePage);
  const replaceActivePageGraph = useEditorStore((s) => s.replaceActivePageGraph);

  const [format, setFormat] = useState<CodeFormat>('mermaid');
  const [sqlDialect, setSqlDialect] = useState<SqlDialect>('postgresql');
  const [code, setCode] = useState('');
  const [warnings, setWarnings] = useState<string[]>([]);

  const syncFromCanvas = () => {
    if (!page) return;
    if (format === 'mermaid') {
      const r = generateMermaid(page);
      setCode(r.output);
      setWarnings(r.warnings);
    } else if (format === 'dbml') {
      const r = generateDbml(page);
      setCode(r.output);
      setWarnings(r.warnings);
    } else if (format === 'sql') {
      const r = generateSql(page, sqlDialect);
      setCode(r.output);
      setWarnings(r.warnings);
    } else {
      const r = generatePlantUml(page);
      setCode(r.output);
      setWarnings(r.warnings);
    }
  };

  useEffect(() => {
    syncFromCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [format, sqlDialect, page?.id]);

  const applyToCanvas = () => {
    if (!page) return;
    const layerId = page.layers[0]!.id;
    if (format === 'mermaid') {
      const r = parseMermaidToDiagram(code, layerId);
      setWarnings(r.warnings);
      if (r.output.nodes.length > 0) {
        replaceActivePageGraph(r.output.nodes, r.output.edges, 'Aplicar Mermaid');
      }
    } else if (format === 'dbml') {
      const r = parseDbmlToDiagram(code, layerId);
      setWarnings(r.warnings);
      if (r.output.nodes.length > 0) {
        replaceActivePageGraph(r.output.nodes, r.output.edges, 'Aplicar DBML');
      }
    } else if (format === 'sql') {
      const r = parseSqlToDiagram(code, layerId);
      setWarnings(r.warnings);
      if (r.output.nodes.length > 0) {
        replaceActivePageGraph(r.output.nodes, r.output.edges, 'Importar SQL');
      }
    }
  };

  return (
    <section
      className="flex h-full flex-col border-r"
      style={{
        backgroundColor: 'var(--kadro-surface)',
        borderColor: 'var(--kadro-border)',
        color: 'var(--kadro-text)',
      }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 text-xs"
        style={{ borderColor: 'var(--kadro-border)' }}
      >
        <div className="flex items-center gap-1.5">
          <select
            aria-label="Linguagem textual"
            value={format}
            onChange={(e) => setFormat(e.target.value as CodeFormat)}
            className="rounded border px-2 py-1 text-xs outline-none"
            style={{
              backgroundColor: 'var(--kadro-elevated)',
              borderColor: 'var(--kadro-border)',
            }}
          >
            <option value="mermaid">Mermaid</option>
            <option value="dbml">DBML</option>
            <option value="sql">SQL (DDL)</option>
            <option value="plantuml">PlantUML (exportação)</option>
          </select>

          {format === 'sql' && (
            <select
              aria-label="Dialeto SQL"
              value={sqlDialect}
              onChange={(e) => setSqlDialect(e.target.value as SqlDialect)}
              className="rounded border px-2 py-1 text-xs outline-none"
              style={{
                backgroundColor: 'var(--kadro-elevated)',
                borderColor: 'var(--kadro-border)',
              }}
            >
              <option value="postgresql">PostgreSQL</option>
              <option value="mysql">MySQL</option>
              <option value="mariadb">MariaDB</option>
              <option value="sqlite">SQLite</option>
              <option value="sqlserver">SQL Server</option>
            </select>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={syncFromCanvas}
            className="flex items-center gap-1 rounded border px-2 py-1 text-xs hover:opacity-85"
            style={{ borderColor: 'var(--kadro-border)' }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Do Canvas</span>
          </button>

          {format !== 'plantuml' && (
            <button
              type="button"
              onClick={applyToCanvas}
              className="flex items-center gap-1 rounded px-2.5 py-1 text-xs font-medium text-white"
              style={{ backgroundColor: 'var(--kadro-accent)' }}
            >
              <Play className="h-3.5 w-3.5" />
              <span>Aplicar ao Canvas</span>
            </button>
          )}
        </div>
      </div>

      {warnings.length > 0 && (
        <div className="border-b bg-amber-500/10 px-3 py-2 text-[11px] text-amber-700 dark:text-amber-300">
          {warnings.map((w, i) => (
            <div key={i} className="flex items-start gap-1.5">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}

      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        spellCheck={false}
        className="flex-1 resize-none p-3 font-mono text-xs leading-relaxed outline-none"
        style={{
          backgroundColor: 'var(--kadro-canvas-bg)',
          color: 'var(--kadro-text)',
        }}
        placeholder="Escreva Mermaid, DBML ou SQL CREATE TABLE..."
      />
    </section>
  );
}
