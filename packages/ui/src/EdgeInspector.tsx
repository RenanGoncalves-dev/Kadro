import { Trash2 } from 'lucide-react';
import type { DiagramEdge, DiagramPage, EdgeMarkerType } from '@kadro/core';
import { useEditorStore } from '@kadro/engine';
import { InspectorField, InspectorInput, InspectorSection, InspectorSelect } from './InspectorControls';

const MARKERS: Array<{ value: EdgeMarkerType; label: string }> = [
    { value: 'none', label: 'Nenhuma' },
    { value: 'arrow', label: 'Seta preenchida' },
    { value: 'open-arrow', label: 'Seta aberta' },
    { value: 'hollow-triangle', label: 'Triângulo (herança)' },
    { value: 'diamond', label: 'Losango preenchido' },
    { value: 'hollow-diamond', label: 'Losango vazio' },
    { value: 'circle', label: 'Círculo' },
];

export function EdgeInspector({ edge, page }: { edge: DiagramEdge; page: DiagramPage }) {
    const updateEdge = useEditorStore((state) => state.updateEdge);
    const deleteSelected = useEditorStore((state) => state.deleteSelectedNodes);
    const source = page.nodes.find((node) => node.id === edge.sourceNodeId);
    const target = page.nodes.find((node) => node.id === edge.targetNodeId);
    const update = (patch: Partial<DiagramEdge>) => updateEdge(edge.id, (current) => ({ ...current, ...patch }));
    const updateStyle = (patch: Partial<DiagramEdge['style']>) => updateEdge(edge.id, (current) => ({ ...current, style: { ...current.style, ...patch } }), 'Editar estilo do conector');

    return (
        <div className="space-y-4">
            <InspectorSection title="Conector">
                <div className="flex items-center justify-between gap-2">
                    <p className="min-w-0 flex-1 truncate text-[11px] opacity-70" title={`${source?.label} → ${target?.label}`}>{source?.label ?? '?'} → {target?.label ?? '?'}</p>
                    <button type="button" title="Excluir conector" aria-label="Excluir conector" onClick={deleteSelected} className="rounded p-1.5 hover:text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
                <InspectorField label="Rótulo principal"><InspectorInput aria-label="Rótulo do conector" value={edge.label ?? ''} onChange={(event) => update({ label: event.target.value })} /></InspectorField>
                <div className="grid grid-cols-2 gap-2">
                    <InspectorField label="Multiplicidade origem"><InspectorInput aria-label="Multiplicidade origem" value={edge.sourceLabel ?? ''} onChange={(event) => update({ sourceLabel: event.target.value })} placeholder="1" /></InspectorField>
                    <InspectorField label="Multiplicidade destino"><InspectorInput aria-label="Multiplicidade destino" value={edge.targetLabel ?? ''} onChange={(event) => update({ targetLabel: event.target.value })} placeholder="0..*" /></InspectorField>
                </div>
            </InspectorSection>

            <InspectorSection title="Roteamento e âncoras">
                <InspectorField label="Tipo de linha">
                    <InspectorSelect aria-label="Roteamento" value={edge.routing} onChange={(event) => update({ routing: event.target.value as DiagramEdge['routing'] })}>
                        <option value="orthogonal">Ortogonal</option><option value="straight">Reta</option><option value="curved">Curva</option>
                    </InspectorSelect>
                </InspectorField>
                <div className="grid grid-cols-2 gap-2">
                    {(['sourceAnchor', 'targetAnchor'] as const).map((field) => (
                        <InspectorField key={field} label={field === 'sourceAnchor' ? 'Âncora origem' : 'Âncora destino'}>
                            <InspectorSelect aria-label={field === 'sourceAnchor' ? 'Âncora origem' : 'Âncora destino'} value={edge[field] ?? ''} onChange={(event) => update({ [field]: event.target.value || undefined })}>
                                <option value="">Automática</option><option value="top">Superior</option><option value="right">Direita</option><option value="bottom">Inferior</option><option value="left">Esquerda</option>
                            </InspectorSelect>
                        </InspectorField>
                    ))}
                </div>
            </InspectorSection>

            <InspectorSection title="Aparência do conector">
                {(['startMarker', 'endMarker'] as const).map((field) => (
                    <InspectorField key={field} label={field === 'startMarker' ? 'Seta na origem' : 'Seta no destino'}>
                        <InspectorSelect aria-label={field === 'startMarker' ? 'Seta na origem' : 'Seta no destino'} value={edge.style[field]} onChange={(event) => updateStyle({ [field]: event.target.value as EdgeMarkerType })}>
                            {MARKERS.map((marker) => <option key={marker.value} value={marker.value}>{marker.label}</option>)}
                        </InspectorSelect>
                    </InspectorField>
                ))}
                <div className="grid grid-cols-2 gap-2">
                    <InspectorField label="Cor"><input aria-label="Cor do conector" type="color" value={edge.style.stroke} onChange={(event) => updateStyle({ stroke: event.target.value })} className="h-8 w-full rounded border" style={{ borderColor: 'var(--kadro-border)' }} /></InspectorField>
                    <InspectorField label="Espessura"><InspectorInput aria-label="Espessura do conector" type="number" min={0.5} max={12} step={0.5} value={edge.style.strokeWidth} onChange={(event) => updateStyle({ strokeWidth: Math.max(0.5, Number(event.target.value)) })} /></InspectorField>
                </div>
                <label className="flex items-center gap-2 py-1 text-xs"><input type="checkbox" checked={edge.style.dashed} onChange={(event) => updateStyle({ dashed: event.target.checked })} /> Linha tracejada</label>
            </InspectorSection>
        </div>
    );
}
