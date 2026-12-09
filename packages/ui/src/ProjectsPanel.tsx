import { Copy, FilePlus2, Plus, Search, Trash2 } from 'lucide-react';
import type { EntityId, KadroDocument, KadroProject } from '@kadro/core';
import { useEditorStore } from '@kadro/engine';

interface ProjectsPanelProps {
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
}

export function ProjectsPanel(props: ProjectsPanelProps) {
    const activeDocument = useEditorStore((state) => state.document);
    return (
        <div className="space-y-4">
            <label className="relative block">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 opacity-60" />
                <input type="search" aria-label="Buscar diagramas" placeholder="Buscar diagramas..." value={props.searchQuery} onChange={(event) => props.onSearchChange(event.target.value)} className="w-full rounded-md border py-1.5 pl-8 pr-2 text-xs outline-none focus:border-blue-500" style={{ backgroundColor: 'var(--kadro-elevated)', borderColor: 'var(--kadro-border)' }} />
            </label>

            <section>
                <PanelHeading title="Projetos locais" actionLabel="Novo projeto" onAction={props.onCreateProject} />
                <ul className="space-y-1">
                    {props.projects.map((project) => (
                        <li key={project.id} className="flex items-center rounded px-2 py-1.5 text-xs" style={{ backgroundColor: project.id === props.activeProjectId ? 'var(--kadro-elevated)' : 'transparent', fontWeight: project.id === props.activeProjectId ? 600 : 400 }}>
                            <button type="button" onClick={() => props.onSelectProject(project.id)} className="min-w-0 flex-1 truncate text-left">{project.name}</button>
                            <button type="button" title="Duplicar projeto" aria-label={`Duplicar ${project.name}`} onClick={() => props.onDuplicateProject(project.id)} className="rounded p-1 opacity-60 hover:opacity-100"><Copy className="h-3 w-3" /></button>
                            <button type="button" title="Excluir projeto" aria-label={`Excluir ${project.name}`} disabled={props.projects.length === 1} onClick={() => props.onDeleteProject(project.id)} className="rounded p-1 opacity-60 hover:text-red-500 disabled:opacity-20"><Trash2 className="h-3 w-3" /></button>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="border-t pt-3" style={{ borderColor: 'var(--kadro-border)' }}>
                <PanelHeading title={`Diagramas (${props.documents.length})`} actionLabel="Novo diagrama" onAction={props.onCreateDocument} />
                <ul className="space-y-1">
                    {props.documents.map((document) => (
                        <li key={document.id} className="flex items-center rounded px-2 py-1.5 text-xs" style={{ backgroundColor: document.id === activeDocument?.id ? 'var(--kadro-elevated)' : 'transparent', fontWeight: document.id === activeDocument?.id ? 600 : 400 }}>
                            <button type="button" onClick={() => props.onSelectDocument(document.id)} className="min-w-0 flex-1 truncate text-left">{document.name}</button>
                            <button type="button" title="Excluir diagrama" aria-label={`Excluir ${document.name}`} disabled={props.documents.length === 1} onClick={() => props.onDeleteDocument(document.id)} className="rounded p-1 opacity-60 hover:text-red-500 disabled:opacity-20"><Trash2 className="h-3 w-3" /></button>
                        </li>
                    ))}
                    {props.documents.length === 0 && <li className="py-4 text-center text-xs opacity-70">Nenhum diagrama encontrado.</li>}
                </ul>
            </section>
        </div>
    );
}

function PanelHeading({ title, actionLabel, onAction }: { title: string; actionLabel: string; onAction: () => void }) {
    const Icon = actionLabel === 'Novo diagrama' ? FilePlus2 : Plus;
    return (
        <div className="mb-1.5 flex items-center justify-between">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider opacity-70">{title}</h2>
            <button type="button" title={actionLabel} aria-label={actionLabel} onClick={onAction} className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium hover:bg-black/5 dark:hover:bg-white/10" style={{ color: 'var(--kadro-accent)' }}>
                <Icon className="h-3 w-3" /> Novo
            </button>
        </div>
    );
}
