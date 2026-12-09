import { useState } from 'react';
import { FolderKanban, Layers, Search, Shapes } from 'lucide-react';
import type { EntityId, KadroDocument, KadroProject } from '@kadro/core';
import { CanvasSearchPanel } from './CanvasSearchPanel';
import { LayersPanel } from './LayersPanel';
import { PagesPanel } from './PagesPanel';
import { ProjectsPanel } from './ProjectsPanel';
import { ShapeCatalogPanel } from './ShapeCatalogPanel';

type SidebarTab = 'shapes' | 'layers' | 'search' | 'projects';

const TABS = [
  { id: 'shapes', label: 'Formas', icon: Shapes },
  { id: 'layers', label: 'Camadas', icon: Layers },
  { id: 'search', label: 'Buscar', icon: Search },
  { id: 'projects', label: 'Projetos', icon: FolderKanban },
] as const;

interface LeftSidebarProps {
  projects: KadroProject[];
  activeProjectId: EntityId | null;
  documents: KadroDocument[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectProject: (projectId: EntityId) => void;
  onCreateProject: () => void;
  onDuplicateProject: (projectId: EntityId) => void;
  onDeleteProject: (projectId: EntityId) => void;
  onSelectDocument: (docId: EntityId) => void;
  onCreateDocument: () => void;
  onDeleteDocument: (docId: EntityId) => void;
  onFocusNode: (nodeId: EntityId) => void;
}

export function LeftSidebar(props: LeftSidebarProps) {
  const [tab, setTab] = useState<SidebarTab>('shapes');
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r" style={{ backgroundColor: 'var(--kadro-surface)', borderColor: 'var(--kadro-border)', color: 'var(--kadro-text)' }}>
      <div className="grid shrink-0 grid-cols-4 border-b text-[10px] font-medium" style={{ borderColor: 'var(--kadro-border)' }} role="tablist" aria-label="Painéis do projeto">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} aria-label={label} title={label} onClick={() => setTab(id)} className="flex min-w-0 flex-col items-center justify-center gap-1 border-b-2 px-1 py-2 transition-colors" style={{ borderColor: tab === id ? 'var(--kadro-accent)' : 'transparent', color: tab === id ? 'var(--kadro-accent)' : 'var(--kadro-text-muted)' }}>
            <Icon className="h-3.5 w-3.5" />
            <span className="truncate">{label}</span>
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto p-3" role="tabpanel">
        {tab === 'shapes' && <div className="space-y-4"><ShapeCatalogPanel /><PagesPanel /></div>}
        {tab === 'layers' && <LayersPanel />}
        {tab === 'search' && <CanvasSearchPanel onFocusNode={props.onFocusNode} />}
        {tab === 'projects' && <ProjectsPanel {...props} />}
      </div>
    </aside>
  );
}
