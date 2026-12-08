import { Lock, Trash2, Unlock } from 'lucide-react';
import type { GridMode } from '@kadro/core';
import { selectActivePage, useEditorStore } from '@kadro/engine';

export function RightInspector() {
  const page = useEditorStore(selectActivePage);
  const selectedNodeIds = useEditorStore((s) => s.selectedNodeIds);
  const updateNode = useEditorStore((s) => s.updateNode);
  const deleteSelectedNodes = useEditorStore((s) => s.deleteSelectedNodes);
  const updateGridSettings = useEditorStore((s) => s.updateGridSettings);

  if (!page) return null;

  const selectedNode =
    selectedNodeIds.length === 1
      ? page.nodes.find((n) => n.id === selectedNodeIds[0]) ?? null
      : null;

  return (
    <aside
      className="flex w-64 shrink-0 flex-col border-l p-3 text-xs overflow-y-auto"
      style={{
        backgroundColor: 'var(--kadro-surface)',
        borderColor: 'var(--kadro-border)',
        color: 'var(--kadro-text)',
      }}
    >
      {selectedNode ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2
              className="text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--kadro-text-muted)' }}
            >
              Propriedades
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                title={selectedNode.locked ? 'Desbloquear elemento' : 'Bloquear elemento'}
                onClick={() =>
                  updateNode(
                    selectedNode.id,
                    (n) => ({ ...n, locked: !n.locked }),
                    selectedNode.locked ? 'Desbloquear' : 'Bloquear'
                  )
                }
                className="rounded p-1 hover:bg-black/5 dark:hover:bg-white/5"
              >
                {selectedNode.locked ? (
                  <Lock className="h-3.5 w-3.5 text-amber-500" />
                ) : (
                  <Unlock className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                title="Excluir elemento (Delete)"
                onClick={deleteSelectedNodes}
                className="rounded p-1 hover:text-red-500"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Label */}
          <label className="block space-y-1">
            <span style={{ color: 'var(--kadro-text-muted)' }}>Texto</span>
            <input
              type="text"
              value={selectedNode.label}
              disabled={selectedNode.locked}
              onChange={(e) =>
                updateNode(
                  selectedNode.id,
                  (n) => ({ ...n, label: e.target.value }),
                  'Alterar texto'
                )
              }
              className="w-full rounded border px-2 py-1 outline-none focus:border-blue-500 disabled:opacity-50"
              style={{
                backgroundColor: 'var(--kadro-elevated)',
                borderColor: 'var(--kadro-border)',
              }}
            />
          </label>

          {/* Geometry */}
          <div className="space-y-1.5">
            <span
              className="block text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--kadro-text-muted)' }}
            >
              Geometria
            </span>
            <div className="grid grid-cols-2 gap-2 font-mono">
              {(
                [
                  ['X', 'x'],
                  ['Y', 'y'],
                  ['L', 'width'],
                  ['A', 'height'],
                ] as const
              ).map(([label, field]) => (
                <label key={field} className="flex items-center gap-1.5">
                  <span className="w-4" style={{ color: 'var(--kadro-text-muted)' }}>
                    {label}
                  </span>
                  <input
                    type="number"
                    disabled={selectedNode.locked}
                    value={Math.round(selectedNode.geometry[field])}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isFinite(val)) return;
                      if ((field === 'width' || field === 'height') && val < 16) return;
                      updateNode(
                        selectedNode.id,
                        (n) => ({
                          ...n,
                          geometry: { ...n.geometry, [field]: val },
                        }),
                        'Ajustar geometria'
                      );
                    }}
                    className="w-full rounded border px-1.5 py-1 outline-none focus:border-blue-500 disabled:opacity-50"
                    style={{
                      backgroundColor: 'var(--kadro-elevated)',
                      borderColor: 'var(--kadro-border)',
                    }}
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Style */}
          <div className="space-y-2">
            <span
              className="block text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: 'var(--kadro-text-muted)' }}
            >
              Aparência
            </span>
            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-1">
                <span className="block text-[10px]" style={{ color: 'var(--kadro-text-muted)' }}>
                  Fundo
                </span>
                <input
                  type="color"
                  disabled={selectedNode.locked}
                  value={
                    selectedNode.style.fill === 'transparent'
                      ? '#ffffff'
                      : selectedNode.style.fill
                  }
                  onChange={(e) =>
                    updateNode(
                      selectedNode.id,
                      (n) => ({
                        ...n,
                        style: { ...n.style, fill: e.target.value },
                      }),
                      'Alterar preenchimento'
                    )
                  }
                  className="h-7 w-full cursor-pointer rounded border"
                  style={{ borderColor: 'var(--kadro-border)' }}
                />
              </label>

              <label className="space-y-1">
                <span className="block text-[10px]" style={{ color: 'var(--kadro-text-muted)' }}>
                  Borda
                </span>
                <input
                  type="color"
                  disabled={selectedNode.locked}
                  value={
                    selectedNode.style.stroke === 'transparent'
                      ? '#2563eb'
                      : selectedNode.style.stroke
                  }
                  onChange={(e) =>
                    updateNode(
                      selectedNode.id,
                      (n) => ({
                        ...n,
                        style: { ...n.style, stroke: e.target.value },
                      }),
                      'Alterar borda'
                    )
                  }
                  className="h-7 w-full cursor-pointer rounded border"
                  style={{ borderColor: 'var(--kadro-border)' }}
                />
              </label>

              <label className="space-y-1">
                <span className="block text-[10px]" style={{ color: 'var(--kadro-text-muted)' }}>
                  Texto
                </span>
                <input
                  type="color"
                  disabled={selectedNode.locked}
                  value={selectedNode.style.textColor}
                  onChange={(e) =>
                    updateNode(
                      selectedNode.id,
                      (n) => ({
                        ...n,
                        style: { ...n.style, textColor: e.target.value },
                      }),
                      'Alterar cor do texto'
                    )
                  }
                  className="h-7 w-full cursor-pointer rounded border"
                  style={{ borderColor: 'var(--kadro-border)' }}
                />
              </label>
            </div>

            <label className="block space-y-1">
              <div className="flex justify-between">
                <span style={{ color: 'var(--kadro-text-muted)' }}>Opacidade</span>
                <span className="font-mono">
                  {Math.round(selectedNode.style.opacity * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={1}
                step={0.05}
                disabled={selectedNode.locked}
                value={selectedNode.style.opacity}
                onChange={(e) =>
                  updateNode(
                    selectedNode.id,
                    (n) => ({
                      ...n,
                      style: { ...n.style, opacity: Number(e.target.value) },
                    }),
                    'Alterar opacidade'
                  )
                }
                className="w-full"
              />
            </label>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <h2
            className="text-[11px] font-semibold uppercase tracking-wider"
            style={{ color: 'var(--kadro-text-muted)' }}
          >
            Configurações da Página
          </h2>

          <div className="space-y-2">
            <span className="block" style={{ color: 'var(--kadro-text-muted)' }}>
              Estilo da Grade
            </span>
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  ['dots', 'Pontos'],
                  ['lines', 'Linhas'],
                  ['none', 'Nenhuma'],
                ] as Array<[GridMode, string]>
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => updateGridSettings({ mode })}
                  className="rounded border py-1 text-center font-medium transition-colors"
                  style={{
                    borderColor:
                      page.grid.mode === mode
                        ? 'var(--kadro-accent)'
                        : 'var(--kadro-border)',
                    backgroundColor:
                      page.grid.mode === mode
                        ? 'var(--kadro-elevated)'
                        : 'transparent',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1">
            <div className="flex justify-between">
              <span style={{ color: 'var(--kadro-text-muted)' }}>Tamanho da grade</span>
              <span className="font-mono">{page.grid.size}px</span>
            </div>
            <input
              type="range"
              min={10}
              max={60}
              step={5}
              value={page.grid.size}
              onChange={(e) => updateGridSettings({ size: Number(e.target.value) })}
              className="w-full"
            />
          </label>

          <label className="flex items-center justify-between py-1 cursor-pointer">
            <span>Alinhar à grade (Snap)</span>
            <input
              type="checkbox"
              checked={page.grid.snapToGrid}
              onChange={(e) => updateGridSettings({ snapToGrid: e.target.checked })}
            />
          </label>
        </div>
      )}
    </aside>
  );
}
