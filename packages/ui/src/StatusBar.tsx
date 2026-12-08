import { Maximize2, Minus, Plus, RotateCcw } from 'lucide-react';
import { selectActivePage, useEditorStore } from '@kadro/engine';

interface StatusBarProps {
  onFitToContent: () => void;
}

export function StatusBar({ onFitToContent }: StatusBarProps) {
  const page = useEditorStore(selectActivePage);
  const cursorWorld = useEditorStore((s) => s.cursorWorld);
  const selectedNodeIds = useEditorStore((s) => s.selectedNodeIds);
  const dirty = useEditorStore((s) => s.dirty);
  const zoomByFactor = useEditorStore((s) => s.zoomByFactor);
  const resetViewport = useEditorStore((s) => s.resetViewport);

  if (!page) return null;

  const zoomPercent = Math.round(page.viewport.zoom * 100);
  const viewportCenter = { x: 400, y: 300 };

  return (
    <footer
      className="flex h-7 shrink-0 items-center justify-between border-t px-3 text-[11px] font-mono select-none"
      style={{
        backgroundColor: 'var(--kadro-surface)',
        borderColor: 'var(--kadro-border)',
        color: 'var(--kadro-text-muted)',
      }}
    >
      {/* Left: Coordinates & Element count */}
      <div className="flex items-center gap-4">
        <span>
          X: {cursorWorld.x}, Y: {cursorWorld.y}
        </span>
        <span>Elementos: {page.nodes.length}</span>
        {selectedNodeIds.length > 0 && (
          <span style={{ color: 'var(--kadro-accent)' }}>
            Selecionados: {selectedNodeIds.length}
          </span>
        )}
      </div>

      {/* Center: Local persistence status */}
      <div className="flex items-center gap-1.5 font-sans">
        <span
          className={`h-2 w-2 rounded-full ${
            dirty ? 'bg-amber-500' : 'bg-emerald-500'
          }`}
        />
        <span>{dirty ? 'Salvando localmente...' : 'Salvo localmente (offline)'}</span>
      </div>

      {/* Right: Zoom Controls */}
      <div className="flex items-center gap-1">
        <button
          type="button"
          title="Diminuir zoom"
          onClick={() => zoomByFactor(0.85, viewportCenter)}
          className="rounded p-0.5 hover:bg-black/5 dark:hover:bg-white/5"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="w-11 text-center">{zoomPercent}%</span>
        <button
          type="button"
          title="Aumentar zoom"
          onClick={() => zoomByFactor(1.18, viewportCenter)}
          className="rounded p-0.5 hover:bg-black/5 dark:hover:bg-white/5"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          title="Resetar zoom (100%)"
          onClick={resetViewport}
          className="ml-1 rounded p-0.5 hover:bg-black/5 dark:hover:bg-white/5"
        >
          <RotateCcw className="h-3 w-3" />
        </button>
        <button
          type="button"
          title="Ajustar conteúdo à tela"
          onClick={onFitToContent}
          className="rounded p-0.5 hover:bg-black/5 dark:hover:bg-white/5"
        >
          <Maximize2 className="h-3 w-3" />
        </button>
      </div>
    </footer>
  );
}
