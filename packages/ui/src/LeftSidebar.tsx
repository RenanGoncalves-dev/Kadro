import { useState } from 'react';
import {
  Circle,
  Copy,
  Diamond,
  FilePlus2,
  FolderKanban,
  Layers,
  Plus,
  Search,
  Shapes,
  Square,
  Trash2,
  Type,
} from 'lucide-react';
import type { EntityId, KadroDocument, KadroProject, NodeShapeType } from '@kadro/core';
import { useEditorStore } from '@kadro/engine';

interface LeftSidebarProps {
  projects: KadroProject[];
  activeProjectId: EntityId | null;
  documents: KadroDocument[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectProject: (projectId: EntityId) => void;
  onCreateProject: () => void;
  onDuplicateProject: (projectId: EntityId) => void;
  onDeleteProject: (projectId: EntityId) => void;
  onSelectDocument: (docId: EntityId) => void;
  onCreateDocument: () => void;
  onDeleteDocument: (docId: EntityId) => void;
}

const BASIC_SHAPES: Array<{
  type: NodeShapeType;
  label: string;
  icon: typeof Square;
}> = [
  { type: 'rectangle', label: 'Retângulo', icon: Square },
  { type: 'rounded-rectangle', label: 'Processo', icon: Square },
  { type: 'ellipse', label: 'Início / Fim', icon: Circle },
  { type: 'diamond', label: 'Decisão', icon: Diamond },
  { type: 'text', label: 'Texto', icon: Type },
];

export function LeftSidebar({
  projects,
  activeProjectId,
  documents,
  searchQuery,
  onSearchChange,
  onSelectProject,
  onCreateProject,
  onDuplicateProject,
  onDeleteProject,
  onSelectDocument,
  onCreateDocument,
  onDeleteDocument,
}: LeftSidebarProps) {
  const [tab, setTab] = useState<'shapes' | 'projects'>('shapes');

  const activeDoc = useEditorStore((s) => s.document);
  const addNode = useEditorStore((s) => s.addNode);
  const setActivePage = useEditorStore((s) => s.setActivePage);
  const addPage = useEditorStore((s) => s.addPage);
  const deletePage = useEditorStore((s) => s.deletePage);

  return (
    <aside
      className="flex w-64 shrink-0 flex-col border-r"
      style={{
        backgroundColor: 'var(--kadro-surface)',
        borderColor: 'var(--kadro-border)',
        color: 'var(--kadro-text)',
      }}
    >
      {/* Tabs */}
      <div
        className="grid grid-cols-2 border-b text-xs font-medium"
        style={{ borderColor: 'var(--kadro-border)' }}
      >
        <button
          type="button"
          onClick={() => setTab('shapes')}
          className="flex items-center justify-center gap-1.5 py-2.5 border-b-2 transition-colors"
          style={{
            borderColor: tab === 'shapes' ? 'var(--kadro-accent)' : 'transparent',
            color: tab === 'shapes' ? 'var(--kadro-accent)' : 'var(--kadro-text-muted)',
          }}
        >
          <Shapes className="h-3.5 w-3.5" />
          <span>Formas</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('projects')}
          className="flex items-center justify-center gap-1.5 py-2.5 border-b-2 transition-colors"
          style={{
            borderColor: tab === 'projects' ? 'var(--kadro-accent)' : 'transparent',
            color: tab === 'projects' ? 'var(--kadro-accent)' : 'var(--kadro-text-muted)',
          }}
        >
          <FolderKanban className="h-3.5 w-3.5" />
          <span>Projetos</span>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-3">
        {tab === 'shapes' ? (
          <div className="space-y-4">
            <div>
              <h2
                className="mb-2 text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: 'var(--kadro-text-muted)' }}
              >
                Formas Básicas (Fase 1)
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {BASIC_SHAPES.map(({ type, label, icon: Icon }) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => addNode(type)}
                    className="flex flex-col items-center justify-center gap-1.5 rounded-lg border p-3 text-xs font-medium transition-colors hover:border-blue-500"
                    style={{
                      backgroundColor: 'var(--kadro-elevated)',
                      borderColor: 'var(--kadro-border)',
                    }}
                  >
                    <Icon
                      className={`h-5 w-5 ${type === 'rounded-rectangle' ? 'rounded' : ''}`}
                      style={{ color: 'var(--kadro-accent)' }}
                    />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
              <p
                className="mt-3 text-[11px] leading-relaxed"
                style={{ color: 'var(--kadro-text-muted)' }}
              >
                Clique em uma forma para inseri-la. Dê duplo clique no elemento para editar o texto ou segure <kbd className="rounded border px-1">Espaço</kbd> para mover a tela.
              </p>
            </div>

            {activeDoc && (
              <div
                className="border-t pt-3"
                style={{ borderColor: 'var(--kadro-border)' }}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span
                    className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: 'var(--kadro-text-muted)' }}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    Páginas ({activeDoc.pages.length})
                  </span>
                  <button
                    type="button"
                    title="Nova página"
                    onClick={() => addPage()}
                    className="rounded p-1 hover:bg-black/5 dark:hover:bg-white/5"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <ul className="space-y-1">
                  {activeDoc.pages.map((page) => {
                    const isActive = page.id === activeDoc.activePageId;
                    return (
                      <li
                        key={page.id}
                        className="flex items-center justify-between rounded px-2 py-1.5 text-xs"
                        style={{
                          backgroundColor: isActive
                            ? 'var(--kadro-elevated)'
                            : 'transparent',
                          fontWeight: isActive ? 600 : 400,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setActivePage(page.id)}
                          className="flex-1 truncate text-left"
                        >
                          {page.name}
                        </button>
                        {activeDoc.pages.length > 1 && (
                          <button
                            type="button"
                            title="Excluir página"
                            onClick={() => deletePage(page.id)}
                            className="ml-1 rounded p-0.5 opacity-60 hover:text-red-500 hover:opacity-100"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5"
                style={{ color: 'var(--kadro-text-muted)' }}
              />
              <input
                type="search"
                placeholder="Buscar diagramas..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full rounded-md border py-1.5 pl-8 pr-2 text-xs outline-none focus:border-blue-500"
                style={{
                  backgroundColor: 'var(--kadro-elevated)',
                  borderColor: 'var(--kadro-border)',
                }}
              />
            </div>

            {/* Projects */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <h2
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--kadro-text-muted)' }}
                >
                  Projetos Locais
                </h2>
                <button
                  type="button"
                  title="Novo projeto"
                  onClick={onCreateProject}
                  className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium hover:bg-black/5 dark:hover:bg-white/5"
                  style={{ color: 'var(--kadro-accent)' }}
                >
                  <Plus className="h-3 w-3" />
                  Novo
                </button>
              </div>
              <ul className="space-y-1">
                {projects.map((proj) => {
                  const selected = proj.id === activeProjectId;
                  return (
                    <li
                      key={proj.id}
                      className="flex items-center justify-between rounded px-2 py-1.5 text-xs"
                      style={{
                        backgroundColor: selected
                          ? 'var(--kadro-elevated)'
                          : 'transparent',
                        fontWeight: selected ? 600 : 400,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectProject(proj.id)}
                        className="flex-1 truncate text-left"
                      >
                        {proj.name}
                      </button>
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          title="Duplicar projeto"
                          onClick={() => onDuplicateProject(proj.id)}
                          className="rounded p-1 opacity-60 hover:opacity-100"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                        {projects.length > 1 && (
                          <button
                            type="button"
                            title="Excluir projeto"
                            onClick={() => onDeleteProject(proj.id)}
                            className="rounded p-1 opacity-60 hover:text-red-500 hover:opacity-100"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Documents in project */}
            <div
              className="border-t pt-3"
              style={{ borderColor: 'var(--kadro-border)' }}
            >
              <div className="mb-1.5 flex items-center justify-between">
                <h2
                  className="text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--kadro-text-muted)' }}
                >
                  Diagramas ({documents.length})
                </h2>
                <button
                  type="button"
                  title="Novo diagrama"
                  onClick={onCreateDocument}
                  className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium hover:bg-black/5 dark:hover:bg-white/5"
                  style={{ color: 'var(--kadro-accent)' }}
                >
                  <FilePlus2 className="h-3 w-3" />
                  Novo
                </button>
              </div>
              <ul className="space-y-1">
                {documents.map((doc) => {
                  const selected = doc.id === activeDoc?.id;
                  return (
                    <li
                      key={doc.id}
                      className="flex items-center justify-between rounded px-2 py-1.5 text-xs"
                      style={{
                        backgroundColor: selected
                          ? 'var(--kadro-elevated)'
                          : 'transparent',
                        fontWeight: selected ? 600 : 400,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectDocument(doc.id)}
                        className="flex-1 truncate text-left"
                      >
                        {doc.name}
                      </button>
                      {documents.length > 1 && (
                        <button
                          type="button"
                          title="Excluir diagrama"
                          onClick={() => onDeleteDocument(doc.id)}
                          className="ml-1 rounded p-1 opacity-60 hover:text-red-500 hover:opacity-100"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
