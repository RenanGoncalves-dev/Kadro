import { useRef } from 'react';
import type { ChangeEvent } from 'react';
import {
  Download,
  FileText,
  Hand,
  LayoutTemplate,
  Moon,
  MousePointer2,
  Redo2,
  Sparkles,
  Sun,
  Undo2,
  Upload,
  Waypoints,
} from 'lucide-react';
import { useEditorStore } from '@kadro/engine';
import { useTheme } from './ThemeProvider';
import { ToolbarButton } from './ToolbarButton';
import { WorkspaceModeSwitcher } from './WorkspaceModeSwitcher';
import type { WorkspaceModal, WorkspaceMode } from './workspace-types';

interface TopBarProps {
  mode: WorkspaceMode;
  onModeChange: (mode: WorkspaceMode) => void;
  onOpenModal: (modal: WorkspaceModal) => void;
  onExportKadro: () => void;
  onImportKadro: (file: File) => void;
}

export function TopBar({
  mode,
  onModeChange,
  onOpenModal,
  onExportKadro,
  onImportKadro,
}: TopBarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { theme, toggleTheme } = useTheme();
  const document = useEditorStore((state) => state.document);
  const renameDocument = useEditorStore((state) => state.renameDocument);
  const activeTool = useEditorStore((state) => state.activeTool);
  const setActiveTool = useEditorStore((state) => state.setActiveTool);
  const canUndo = useEditorStore((state) => state.canUndo);
  const canRedo = useEditorStore((state) => state.canRedo);
  const undo = useEditorStore((state) => state.undo);
  const redo = useEditorStore((state) => state.redo);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) onImportKadro(file);
    event.target.value = '';
  };

  return (
    <header
      className="flex min-h-14 shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b px-3 py-1.5"
      style={{
        backgroundColor: 'var(--kadro-surface)',
        borderColor: 'var(--kadro-border)',
        color: 'var(--kadro-text)',
      }}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <div className="flex shrink-0 items-center gap-2 font-semibold tracking-tight">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="2.5" y="2.5" width="8" height="8" rx="2" stroke="var(--kadro-accent)" strokeWidth="2" />
            <rect x="13.5" y="13.5" width="8" height="8" rx="2" fill="var(--kadro-accent)" />
            <path d="M10.5 6.5H17.5V13.5" stroke="var(--kadro-accent-secondary)" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="text-sm">Kadro</span>
        </div>
        <span className="opacity-30">/</span>
        {document && (
          <input
            aria-label="Nome do diagrama"
            value={document.name}
            onChange={(event) => renameDocument(event.target.value)}
            className="w-40 min-w-20 truncate rounded px-2 py-1 text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500/40 lg:w-56"
            style={{ backgroundColor: 'transparent', color: 'var(--kadro-text)' }}
          />
        )}
      </div>

      <div className="flex items-center gap-1" role="toolbar" aria-label="Ferramentas do editor">
        <ToolbarButton icon={MousePointer2} label="Selecionar (V)" active={activeTool === 'select'} onClick={() => setActiveTool('select')} />
        <ToolbarButton icon={Hand} label="Mover tela (H)" active={activeTool === 'pan'} onClick={() => setActiveTool('pan')} />
        <ToolbarButton icon={Waypoints} label="Conectar (C)" active={activeTool === 'connect'} onClick={() => setActiveTool('connect')} />
        <span className="mx-1 h-5 w-px" style={{ backgroundColor: 'var(--kadro-border)' }} />
        <ToolbarButton icon={Undo2} label="Desfazer (Ctrl+Z)" compact disabled={!canUndo} onClick={undo} />
        <ToolbarButton icon={Redo2} label="Refazer (Ctrl+Y)" compact disabled={!canRedo} onClick={redo} />
        <WorkspaceModeSwitcher mode={mode} onChange={onModeChange} />
      </div>

      <nav className="flex items-center gap-0.5" aria-label="Recursos do diagrama">
        <input ref={fileInputRef} type="file" accept=".kadro,.json,application/json" className="hidden" onChange={handleFileChange} />
        <ToolbarButton icon={Upload} label="Importar .kadro" compact onClick={() => fileInputRef.current?.click()} />
        <ToolbarButton icon={LayoutTemplate} label="Templates e versões" compact disabled={!document} onClick={() => onOpenModal('templates')} />
        <ToolbarButton icon={FileText} label="Documentação" compact disabled={!document} onClick={() => onOpenModal('documentation')} />
        <ToolbarButton icon={Sparkles} label="IA local" compact onClick={() => onOpenModal('ai')} />
        <ToolbarButton icon={Download} label="Exportar" disabled={!document} onClick={() => onOpenModal('export')} />
        <button type="button" title="Exportar apenas o arquivo .kadro" aria-label="Exportar arquivo Kadro" disabled={!document} onClick={onExportKadro} className="hidden rounded px-1.5 py-1 text-[10px] font-semibold opacity-70 hover:opacity-100 disabled:opacity-30 2xl:block">
          .kadro
        </button>
        <ToolbarButton icon={theme === 'light' ? Moon : Sun} label={theme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'} compact onClick={toggleTheme} />
      </nav>
    </header>
  );
}
