import { useState } from 'react';
import {
    Box,
    Circle,
    Cloud,
    Database,
    Diamond,
    FileText,
    Network,
    Search,
    Shapes,
    Square,
    Type,
    User,
} from 'lucide-react';
import type { NodeShapeType } from '@kadro/core';
import { SHAPE_CATALOG } from '@kadro/diagrams';
import { useEditorStore } from '@kadro/engine';

const SHAPE_ICONS: Partial<Record<NodeShapeType, typeof Square>> = {
    rectangle: Square,
    'rounded-rectangle': Box,
    ellipse: Circle,
    diamond: Diamond,
    text: Type,
    document: FileText,
    cylinder: Database,
    'db-table': Database,
    'uml-actor': User,
    'arch-cloud': Cloud,
    'arch-service': Network,
    'arch-queue': Network,
};

export function ShapeCatalogPanel() {
    const [query, setQuery] = useState('');
    const addNode = useEditorStore((state) => state.addNode);
    const normalizedQuery = query.trim().toLocaleLowerCase('pt-BR');
    const categories = SHAPE_CATALOG.map((category) => ({
        ...category,
        items: category.items.filter((item) =>
            `${item.label} ${item.description}`.toLocaleLowerCase('pt-BR').includes(normalizedQuery)
        ),
    })).filter((category) => category.items.length > 0);

    return (
        <div className="space-y-4">
            <label className="relative block">
                <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 opacity-60" />
                <input
                    type="search"
                    aria-label="Buscar formas"
                    placeholder="Buscar formas..."
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    className="w-full rounded-md border py-1.5 pl-8 pr-2 text-xs outline-none focus:border-blue-500"
                    style={{ backgroundColor: 'var(--kadro-elevated)', borderColor: 'var(--kadro-border)' }}
                />
            </label>

            {categories.map((category) => (
                <section key={category.id}>
                    <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider opacity-70">
                        {category.title}
                    </h2>
                    <div className="grid grid-cols-2 gap-2">
                        {category.items.map((item) => {
                            const Icon = SHAPE_ICONS[item.type] ?? Shapes;
                            return (
                                <button
                                    key={`${category.id}-${item.type}`}
                                    type="button"
                                    title={item.description}
                                    onClick={() => addNode(item.type)}
                                    className="flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-lg border p-2.5 text-center text-[11px] font-medium transition-colors hover:border-blue-500"
                                    style={{ backgroundColor: 'var(--kadro-elevated)', borderColor: 'var(--kadro-border)' }}
                                >
                                    <Icon className="h-5 w-5 shrink-0" style={{ color: 'var(--kadro-accent)' }} />
                                    <span className="leading-tight">{item.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </section>
            ))}

            {categories.length === 0 && (
                <p className="py-8 text-center text-xs opacity-70">Nenhuma forma encontrada.</p>
            )}
            <p className="text-[11px] leading-relaxed opacity-70">
                Clique para inserir. Use duplo clique para editar o texto e a ferramenta Conectar (C) para ligar elementos.
            </p>
        </div>
    );
}
