import { useState } from 'react';
import { LocateFixed, Search } from 'lucide-react';
import type { EntityId } from '@kadro/core';
import { selectActivePage, useEditorStore } from '@kadro/engine';

interface CanvasSearchPanelProps {
    onFocusNode: (nodeId: EntityId) => void;
}

export function CanvasSearchPanel({ onFocusNode }: CanvasSearchPanelProps) {
    const [query, setQuery] = useState('');
    const page = useEditorStore(selectActivePage);
    const normalizedQuery = query.trim().toLocaleLowerCase('pt-BR');
    const matches = (page?.nodes ?? []).filter((node) =>
        `${node.label} ${node.type}`.toLocaleLowerCase('pt-BR').includes(normalizedQuery)
    );

    return (
        <div className="space-y-3">
            <label className="relative block">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 opacity-60" />
                <input
                    type="search"
                    aria-label="Buscar no canvas"
                    placeholder="Nome ou tipo do elemento..."
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="w-full rounded-md border py-1.5 pl-8 pr-2 text-xs outline-none focus:border-blue-500"
                    style={{ backgroundColor: 'var(--kadro-elevated)', borderColor: 'var(--kadro-border)' }}
                />
            </label>
            <p className="text-[11px] opacity-70">
                {normalizedQuery ? `${matches.length} resultado(s) na página atual` : 'Digite para localizar elementos.'}
            </p>
            {normalizedQuery && (
                <ul className="space-y-1">
                    {matches.map((node) => (
                        <li key={node.id}>
                            <button
                                type="button"
                                onClick={() => onFocusNode(node.id)}
                                className="flex w-full items-center gap-2 rounded-md border px-2 py-2 text-left hover:border-blue-500"
                                style={{ backgroundColor: 'var(--kadro-elevated)', borderColor: 'var(--kadro-border)' }}
                            >
                                <LocateFixed className="h-3.5 w-3.5 shrink-0" style={{ color: 'var(--kadro-accent)' }} />
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-xs font-medium">{node.label || 'Sem texto'}</span>
                                    <span className="block truncate text-[10px] opacity-60">{node.type}</span>
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {normalizedQuery && matches.length === 0 && (
                <p className="py-8 text-center text-xs opacity-70">Nenhum elemento encontrado.</p>
            )}
        </div>
    );
}
