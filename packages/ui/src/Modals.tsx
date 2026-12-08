import type React from 'react';
import { useState } from 'react';
import { Download, History, Sparkles, X } from 'lucide-react';
import { DIAGRAM_TEMPLATES } from '@kadro/diagrams';
import {
  generateHtmlDocumentation,
  generateMarkdownDocumentation,
} from '@kadro/docs-gen';
import { selectActivePage, useEditorStore } from '@kadro/engine';
import {
  buildStandaloneSvgFromElement,
  exportSvgToPdfBlob,
  exportSvgToRasterDataUrl,
} from '@kadro/interop';
import {
  AI_ENGINEERING_DISCLAIMER,
  DEFAULT_AI_CONFIG,
  runOptionalAiPrompt,
  type AiProviderConfig,
} from '@kadro/plugins';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

interface ModalFrameProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

function ModalFrame({ title, onClose, children }: ModalFrameProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--kadro-surface)',
          borderColor: 'var(--kadro-border)',
          color: 'var(--kadro-text)',
        }}
      >
        <div
          className="flex items-center justify-between border-b px-4 py-3"
          style={{ borderColor: 'var(--kadro-border)' }}
        >
          <h3 className="text-sm font-semibold">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 hover:bg-black/10 dark:hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
      </div>
    </div>
  );
}

export function ExportModal({
  svgRef,
  onExportKadro,
  onClose,
}: {
  svgRef: React.RefObject<SVGSVGElement | null>;
  onExportKadro: () => void;
  onClose: () => void;
}) {
  const doc = useEditorStore((s) => s.document);
  const page = useEditorStore(selectActivePage);
  const [transparentBg, setTransparentBg] = useState(false);
  const [scale, setScale] = useState<1 | 2 | 3>(2);
  const [quality, setQuality] = useState(0.92);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!doc || !page) return null;
  const baseName = doc.name.toLowerCase().replace(/[^a-z0-9-_]+/gi, '-') || 'diagrama';

  const handleVisualExport = async (kind: 'svg' | 'png' | 'jpeg' | 'pdf') => {
    const svgEl = svgRef.current;
    if (!svgEl) {
      setError('Canvas SVG não está visível no modo atual. Mude para o modo Visual ou Dividido.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { svgString, width, height } = buildStandaloneSvgFromElement(svgEl, page, {
        transparentBackground: transparentBg && kind !== 'jpeg',
        backgroundColor: '#ffffff',
        padding: 32,
      });

      if (kind === 'svg') {
        triggerDownload(
          new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' }),
          `${baseName}.svg`
        );
      } else if (kind === 'png' || kind === 'jpeg') {
        const dataUrl = await exportSvgToRasterDataUrl(
          svgString,
          width,
          height,
          kind,
          scale,
          quality,
          '#ffffff'
        );
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `${baseName}.${kind === 'jpeg' ? 'jpg' : 'png'}`;
        a.click();
      } else {
        const pdfBlob = await exportSvgToPdfBlob(svgString, width, height, doc.name);
        triggerDownload(pdfBlob, `${baseName}.pdf`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao exportar.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ModalFrame title="Exportar Diagrama (Sem marca d'água)" onClose={onClose}>
      <div className="space-y-4 text-xs">
        <div className="grid grid-cols-2 gap-3">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={transparentBg}
              onChange={(e) => setTransparentBg(e.target.checked)}
            />
            <span>Fundo transparente (PNG / SVG)</span>
          </label>

          <label className="flex items-center justify-between gap-2">
            <span>Resolução:</span>
            <select
              value={scale}
              onChange={(e) => setScale(Number(e.target.value) as 1 | 2 | 3)}
              className="rounded border px-2 py-1"
              style={{
                backgroundColor: 'var(--kadro-elevated)',
                borderColor: 'var(--kadro-border)',
              }}
            >
              <option value={1}>1x (Padrão)</option>
              <option value={2}>2x (Alta definição)</option>
              <option value={3}>3x (Impressão)</option>
            </select>
          </label>
        </div>

        <label className="block space-y-1">
          <div className="flex justify-between">
            <span>Qualidade JPEG</span>
            <span className="font-mono">{Math.round(quality * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={1}
            step={0.05}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full"
          />
        </label>

        {error && (
          <div className="rounded bg-red-500/10 p-2 text-red-600">{error}</div>
        )}

        <div className="grid grid-cols-2 gap-2 pt-2 sm:grid-cols-3">
          {(['png', 'svg', 'jpeg', 'pdf'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              disabled={busy}
              onClick={() => void handleVisualExport(fmt)}
              className="flex items-center justify-center gap-1.5 rounded-lg border py-2.5 font-semibold uppercase hover:border-blue-500 disabled:opacity-40"
              style={{
                backgroundColor: 'var(--kadro-elevated)',
                borderColor: 'var(--kadro-border)',
              }}
            >
              <Download className="h-3.5 w-3.5" />
              <span>{fmt}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={onExportKadro}
            className="flex items-center justify-center gap-1.5 rounded-lg border py-2.5 font-semibold hover:border-blue-500"
            style={{
              backgroundColor: 'var(--kadro-elevated)',
              borderColor: 'var(--kadro-border)',
            }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>.kadro (JSON)</span>
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}

export function TemplatesAndVersionsModal({ onClose }: { onClose: () => void }) {
  const doc = useEditorStore((s) => s.document);
  const page = useEditorStore(selectActivePage);
  const replaceActivePageGraph = useEditorStore((s) => s.replaceActivePageGraph);
  const createSnapshot = useEditorStore((s) => s.createSnapshot);
  const restoreSnapshot = useEditorStore((s) => s.restoreSnapshot);
  const [snapName, setSnapName] = useState('');

  if (!doc || !page) return null;

  return (
    <ModalFrame title="Templates Prontos & Histórico de Versões" onClose={onClose}>
      <div className="space-y-6 text-xs">
        <div>
          <h4 className="mb-2 font-semibold uppercase tracking-wider opacity-70">
            Modelos Reutilizáveis (Templates)
          </h4>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {DIAGRAM_TEMPLATES.map((tpl) => (
              <div
                key={tpl.id}
                className="flex flex-col justify-between rounded-lg border p-3"
                style={{
                  backgroundColor: 'var(--kadro-elevated)',
                  borderColor: 'var(--kadro-border)',
                }}
              >
                <div>
                  <div className="font-semibold">{tpl.name}</div>
                  <p className="mt-1 opacity-75">{tpl.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const built = tpl.build(page.layers[0]!.id);
                    replaceActivePageGraph(built.nodes, built.edges, `Template: ${tpl.name}`);
                    onClose();
                  }}
                  className="mt-3 rounded px-2.5 py-1.5 font-medium text-white"
                  style={{ backgroundColor: 'var(--kadro-accent)' }}
                >
                  Aplicar na página atual
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t pt-4" style={{ borderColor: 'var(--kadro-border)' }}>
          <h4 className="mb-2 flex items-center gap-1.5 font-semibold uppercase tracking-wider opacity-70">
            <History className="h-3.5 w-3.5" />
            Snapshots de Versão ({doc.snapshots?.length ?? 0})
          </h4>
          <div className="mb-3 flex gap-2">
            <input
              value={snapName}
              onChange={(e) => setSnapName(e.target.value)}
              placeholder="Nome da versão (ex: v1.0 revisada)"
              className="flex-1 rounded border px-2.5 py-1.5 outline-none"
              style={{
                backgroundColor: 'var(--kadro-elevated)',
                borderColor: 'var(--kadro-border)',
              }}
            />
            <button
              type="button"
              onClick={() => {
                createSnapshot(snapName);
                setSnapName('');
              }}
              className="rounded px-3 py-1.5 font-medium text-white"
              style={{ backgroundColor: 'var(--kadro-accent)' }}
            >
              Salvar Versão
            </button>
          </div>
          <ul className="space-y-1.5">
            {(doc.snapshots ?? []).map((snap) => (
              <li
                key={snap.id}
                className="flex items-center justify-between rounded border px-3 py-2"
                style={{ borderColor: 'var(--kadro-border)' }}
              >
                <div>
                  <div className="font-medium">{snap.name}</div>
                  <div className="text-[10px] opacity-65">
                    {new Date(snap.createdAt).toLocaleString('pt-BR')}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    restoreSnapshot(snap.id);
                    onClose();
                  }}
                  className="rounded border px-2 py-1 hover:border-blue-500"
                  style={{ borderColor: 'var(--kadro-border)' }}
                >
                  Restaurar
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </ModalFrame>
  );
}

export function DocumentationModal({ onClose }: { onClose: () => void }) {
  const doc = useEditorStore((s) => s.document);
  if (!doc) return null;

  const markdown = generateMarkdownDocumentation(doc);
  const baseName = doc.name.toLowerCase().replace(/[^a-z0-9-_]+/gi, '-') || 'documentacao';

  return (
    <ModalFrame title="Documentação Técnica Automática" onClose={onClose}>
      <div className="space-y-3 text-xs">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              triggerDownload(
                new Blob([markdown], { type: 'text/markdown;charset=utf-8' }),
                `${baseName}.md`
              )
            }
            className="flex items-center gap-1.5 rounded px-3 py-1.5 font-medium text-white"
            style={{ backgroundColor: 'var(--kadro-accent)' }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Baixar Markdown (.md)</span>
          </button>
          <button
            type="button"
            onClick={() =>
              triggerDownload(
                new Blob([generateHtmlDocumentation(doc)], {
                  type: 'text/html;charset=utf-8',
                }),
                `${baseName}.html`
              )
            }
            className="flex items-center gap-1.5 rounded border px-3 py-1.5 font-medium"
            style={{ borderColor: 'var(--kadro-border)' }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Baixar HTML (.html / Imprimir PDF)</span>
          </button>
        </div>

        <pre
          className="max-h-96 overflow-auto rounded-lg border p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap"
          style={{
            backgroundColor: 'var(--kadro-canvas-bg)',
            borderColor: 'var(--kadro-border)',
          }}
        >
          {markdown}
        </pre>
      </div>
    </ModalFrame>
  );
}

export function OptionalAiModal({ onClose }: { onClose: () => void }) {
  const [config, setConfig] = useState<AiProviderConfig>(() => {
    try {
      const saved = window.localStorage.getItem('kadro-ai-config');
      return saved ? (JSON.parse(saved) as AiProviderConfig) : DEFAULT_AI_CONFIG;
    } catch {
      return DEFAULT_AI_CONFIG;
    }
  });
  const [prompt, setPrompt] = useState(
    'Gere um diagrama Mermaid flowchart TD para um processo de cadastro e validação de e-mail.'
  );
  const [response, setResponse] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const saveConfig = (next: AiProviderConfig) => {
    setConfig(next);
    window.localStorage.setItem('kadro-ai-config', JSON.stringify(next));
  };

  const handleRun = async () => {
    setLoading(true);
    setError(null);
    setResponse(null);
    const res = await runOptionalAiPrompt(config, prompt);
    setLoading(false);
    if (res.ok && res.content) {
      setResponse(res.content);
    } else {
      setError(res.error ?? 'Não foi possível obter resposta.');
    }
  };

  return (
    <ModalFrame title="Assistente de IA Opcional (100% Opt-in / Local First)" onClose={onClose}>
      <div className="space-y-3 text-xs">
        <div className="rounded-md bg-amber-500/10 p-2.5 text-amber-700 dark:text-amber-300">
          {AI_ENGINEERING_DISCLAIMER} Nenhuma API paga é obrigatória; você pode usar modelos locais via Ollama.
        </div>

        <label className="flex items-center gap-2 font-medium">
          <input
            type="checkbox"
            checked={config.enabled}
            onChange={(e) => saveConfig({ ...config, enabled: e.target.checked })}
          />
          <span>Habilitar chamadas ao provedor configurado</span>
        </label>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="space-y-1">
            <span>Provedor</span>
            <select
              value={config.provider}
              onChange={(e) =>
                saveConfig({
                  ...config,
                  provider: e.target.value as AiProviderConfig['provider'],
                  endpoint:
                    e.target.value === 'ollama-local'
                      ? 'http://localhost:11434/api/generate'
                      : 'http://localhost:1234/v1/chat/completions',
                })
              }
              className="w-full rounded border px-2 py-1"
              style={{
                backgroundColor: 'var(--kadro-elevated)',
                borderColor: 'var(--kadro-border)',
              }}
            >
              <option value="ollama-local">Ollama Local (Gratuito)</option>
              <option value="openai-compatible">Endpoint OpenAI-compatible (LM Studio / etc.)</option>
            </select>
          </label>

          <label className="space-y-1">
            <span>Modelo</span>
            <input
              value={config.model}
              onChange={(e) => saveConfig({ ...config, model: e.target.value })}
              className="w-full rounded border px-2 py-1 font-mono"
              style={{
                backgroundColor: 'var(--kadro-elevated)',
                borderColor: 'var(--kadro-border)',
              }}
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span>Endpoint</span>
          <input
            value={config.endpoint}
            onChange={(e) => saveConfig({ ...config, endpoint: e.target.value })}
            className="w-full rounded border px-2 py-1 font-mono"
            style={{
              backgroundColor: 'var(--kadro-elevated)',
              borderColor: 'var(--kadro-border)',
            }}
          />
        </label>

        <label className="block space-y-1">
          <span>Descrição / Prompt</span>
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="w-full rounded border p-2 outline-none"
            style={{
              backgroundColor: 'var(--kadro-elevated)',
              borderColor: 'var(--kadro-border)',
            }}
          />
        </label>

        <button
          type="button"
          disabled={loading || !config.enabled}
          onClick={() => void handleRun()}
          className="flex items-center gap-1.5 rounded px-3 py-1.5 font-medium text-white disabled:opacity-40"
          style={{ backgroundColor: 'var(--kadro-accent)' }}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{loading ? 'Consultando...' : 'Executar Prompt'}</span>
        </button>

        {error && <div className="rounded bg-red-500/10 p-2 text-red-600">{error}</div>}
        {response && (
          <pre
            className="max-h-60 overflow-auto rounded border p-2.5 font-mono text-[11px] whitespace-pre-wrap"
            style={{
              backgroundColor: 'var(--kadro-canvas-bg)',
              borderColor: 'var(--kadro-border)',
            }}
          >
            {response}
          </pre>
        )}
      </div>
    </ModalFrame>
  );
}
