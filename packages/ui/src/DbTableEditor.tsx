import { Plus, Trash2 } from 'lucide-react';
import type { DiagramNode } from '@kadro/core';
import type { DbColumnDef } from '@kadro/diagrams';
import { useEditorStore } from '@kadro/engine';
import { InspectorInput, InspectorSection } from './InspectorControls';

const NEW_COLUMN: DbColumnDef = {
    name: 'nova_coluna',
    dataType: 'VARCHAR(120)',
    pk: false,
    fk: false,
    notNull: false,
    unique: false,
};

export function DbTableEditor({ node }: { node: DiagramNode }) {
    const updateNode = useEditorStore((state) => state.updateNode);
    const columns = (node.semantic?.payload.columns ?? []) as DbColumnDef[];
    const updateColumns = (nextColumns: DbColumnDef[]) => {
        updateNode(node.id, (current) => ({
            ...current,
            semantic: {
                kind: 'db-table',
                payload: { ...current.semantic?.payload, columns: nextColumns },
            },
        }), 'Editar colunas SQL');
    };
    const patchColumn = (index: number, patch: Partial<DbColumnDef>) => {
        updateColumns(columns.map((column, columnIndex) => columnIndex === index ? { ...column, ...patch } : column));
    };

    return (
        <InspectorSection title={`Colunas SQL (${columns.length})`}>
            <div className="space-y-2">
                {columns.map((column, index) => (
                    <div key={index} className="space-y-1.5 rounded-md border p-2" style={{ borderColor: 'var(--kadro-border)', backgroundColor: 'var(--kadro-elevated)' }}>
                        <div className="flex items-center gap-1">
                            <InspectorInput aria-label={`Nome da coluna ${index + 1}`} value={column.name} disabled={node.locked} onChange={(event) => patchColumn(index, { name: event.target.value })} className="font-mono" />
                            <button type="button" title="Excluir coluna" aria-label={`Excluir coluna ${column.name || index + 1}`} disabled={node.locked} onClick={() => updateColumns(columns.filter((_, columnIndex) => columnIndex !== index))} className="shrink-0 rounded p-1.5 hover:text-red-500 disabled:opacity-40">
                                <Trash2 className="h-3.5 w-3.5" />
                            </button>
                        </div>
                        <InspectorInput aria-label={`Tipo da coluna ${index + 1}`} value={column.dataType} disabled={node.locked} onChange={(event) => patchColumn(index, { dataType: event.target.value })} className="font-mono" placeholder="VARCHAR(120)" />
                        <div className="grid grid-cols-4 gap-1 text-[10px]">
                            {([['pk', 'PK'], ['fk', 'FK'], ['notNull', 'NN'], ['unique', 'UQ']] as const).map(([field, label]) => (
                                <label key={field} className="flex items-center justify-center gap-1 rounded border px-1 py-1" style={{ borderColor: 'var(--kadro-border)' }} title={{ pk: 'Chave primária', fk: 'Chave estrangeira', notNull: 'Não nulo', unique: 'Único' }[field]}>
                                    <input type="checkbox" checked={Boolean(column[field])} disabled={node.locked} onChange={(event) => patchColumn(index, { [field]: event.target.checked })} />
                                    {label}
                                </label>
                            ))}
                        </div>
                        {column.fk && (
                            <InspectorInput aria-label={`Referência da coluna ${index + 1}`} value={column.references ?? ''} disabled={node.locked} onChange={(event) => patchColumn(index, { references: event.target.value })} className="font-mono" placeholder="tabela(coluna)" />
                        )}
                    </div>
                ))}
            </div>
            <button type="button" disabled={node.locked} onClick={() => updateColumns([...columns, { ...NEW_COLUMN, name: `coluna_${columns.length + 1}` }])} className="flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed px-2 py-2 text-xs font-medium hover:border-blue-500 disabled:opacity-40" style={{ borderColor: 'var(--kadro-border)' }}>
                <Plus className="h-3.5 w-3.5" /> Adicionar coluna
            </button>
        </InspectorSection>
    );
}
