import React, { useRef } from 'react';
import {
  Download,
  Hand,
  Moon,
  MousePointer2,
  Redo2,
  Sun,
  Undo2,
  Upload,
} from 'lucide-react';
import { useEditorStore } from '@kadro/engine';
import { useTheme } from './ThemeProvider';

interface TopBarProps {
  onExportKadro: () => void;
  onImportKadro: (file: File) => void;
}

export function TopBar({ onExportKadro, onImportKadro }: TopBarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { theme, toggleTheme } = useTheme();

  const document = useEditorStore((s) => s.document);
  const renameDocument = useEditorStore((s) => s.renameDocument);
  const activeTool = useEditorStore((s) => s.activeTool);
  const setActiveTool = useEditorStore((s) => s.setActiveTool);
  const canUndo = useEditorStore((s) => s.canUndo);
  const canRedo = useEditorStore((s) => s.canRedo);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportKadro(file);
      e.target.value = '';
    }
  };

  return (
    <header
      className="flex h-12 shrink-0 items-center justify-between border-b px-3"
      style={{
        backgroundColor: 'var(--kadro-surface)',
        borderColor: 'var(--kadro-border)',
        color: 'var(--kadro-text)',
      }}
    >
      {/* Left: Brand & Document Name */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2 font-semibold tracking-tight select-none">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="2.5"
              y="2.5"
              width="8"
              height="8"
              rx="2"
              stroke="var(--kadro-accent)"
              strokeWidth="2"
            />
            <rect
              x="13.5"
              y="13.5"
              width="8"
              height="8"
              rx="2"
              fill="var(--kadro-accent)"
            />
            <path
              d="M10.5 6.5H17.5V13.5"
              stroke="var(--kadro-accent-secondary)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-sm">Kadro</span>
        </div>

        <span className="opacity-30">/</span>

        {document && (
          <input
            aria-label="Nome do diagrama"
            value={document.name}
            onChange={(e) => renameDocument(e.target.value)}
            className="w-56 truncate rounded px-2 py-1 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500/40"
            style={{
              backgroundColor: 'transparent',
              color: 'var(--kadro-text)',
            }}
          />
        )}
      </div>

      {/* Center: Tool Mode & Undo/Redo */}
      <div className="flex items-center gap-1">
        <div
          className="flex items-center rounded-md border p-0.5"
          style={{ borderColor: 'var(--kadro-border)' }}
        >
          <button
            type="button"
            title="Selecionar e mover elementos (V)"
            onClick={() => setActiveTool('select')}
            className="flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors"
            style={{
              backgroundColor:
                activeTool === 'select' ? 'var(--kadro-accent)' : 'transparent',
              color: activeTool === 'select' ? '#ffffff' : 'var(--kadro-text-muted)',
            }}
          >
            <MousePointer2 className="h-3.5 w-3.5" />
            <span>Selecionar</span>
          </button>
          <button
            type="button"
            title="Mover área de trabalho (Segure Espaço)"
            onClick={() => setActiveTool('pan')}
            className="flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors"
            style={{
              backgroundColor:
                activeTool === 'pan' ? 'var(--kadro-accent)' : 'transparent',
              color: activeTool === 'pan' ? '#ffffff' : 'var(--kadro-text-muted)',
            }}
          >
            <Hand className="h-3.5 w-3.5" />
            <span>Mover tela</span>
          </button>
        </div>

        <div className="mx-2 h-5 w-px" style={{ backgroundColor: 'var(--kadro-border)' }} />

        <button
          type="button"
          title="Desfazer (Ctrl+Z)"
          disabled={!canUndo}
          onClick={undo}
          className="rounded p-1.5 transition-opacity hover:bg-black/5 disabled:opacity-35 dark:hover:bg-white/5"
        >
          <Undo2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          title="Refazer (Ctrl+Y / Ctrl+Shift+Z)"
          disabled={!canRedo}
          onClick={redo}
          className="rounded p-1.5 transition-opacity hover:bg-black/5 disabled:opacity-35 dark:hover:bg-white/5"
        >
          <Redo2 className="h-4 w-4" />
        </button>
      </div>

      {/* Right: Import/Export & Theme */}
      <div className="flex items-center gap-1.5">
        <input
          ref={fileInputRef}
          type="file"
          accept=".kadro,.json,application/json"
          className="hidden"
          onChange={handleFileChange}
        />

        <button
          type="button"
          title="Importar arquivo .kadro (JSON)"
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium transition-colors hover:opacity-85"
          style={{ borderColor: 'var(--kadro-border)' }}
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Importar</span>
        </button>

        <button
          type="button"
          title="Exportar diagrama atual como .kadro (JSON)"
          disabled={!document}
          onClick={onExportKadro}
          className="flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium transition-colors hover:opacity-85 disabled:opacity-40"
          style={{ borderColor: 'var(--kadro-border)' }}
        >
          <Download className="h-3.5 w-3.5" />
          <span>Exportar .kadro</span>
        </button>

        <button
          type="button"
          title={theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'}
          onClick={toggleTheme}
          className="rounded p-1.5 transition-colors hover:bg-black/5 dark:hover:bg-white/5"
          aria-label="Alternar tema"
        >
          {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
