import type { DiagramNode } from '@kadro/core';
import { useEditorStore } from '@kadro/engine';
import { InspectorField, InspectorInput, InspectorSection, inspectorInputStyle } from './InspectorControls';

export function UmlClassEditor({ node }: { node: DiagramNode }) {
    const updateNode = useEditorStore((state) => state.updateNode);
    const payload = node.semantic?.payload ?? {};
    const attributes = Array.isArray(payload.attributes) ? payload.attributes.filter((value): value is string => typeof value === 'string') : [];
    const methods = Array.isArray(payload.methods) ? payload.methods.filter((value): value is string => typeof value === 'string') : [];
    const stereotype = typeof payload.stereotype === 'string' ? payload.stereotype : '';

    const updatePayload = (patch: Record<string, unknown>) => {
        updateNode(node.id, (current) => ({
            ...current,
            semantic: {
                kind: 'uml-class',
                payload: { ...current.semantic?.payload, ...patch },
            },
        }), 'Editar definição UML');
    };

    return (
        <InspectorSection title="Definição UML">
            <InspectorField label="Estereótipo (opcional)">
                <InspectorInput value={stereotype} disabled={node.locked} onChange={(event) => updatePayload({ stereotype: event.target.value })} placeholder="interface, entity..." />
            </InspectorField>
            <InspectorField label="Atributos (um por linha)">
                <textarea aria-label="Atributos UML" rows={5} value={attributes.join('\n')} disabled={node.locked} onChange={(event) => updatePayload({ attributes: event.target.value.split('\n') })} className="w-full resize-y rounded border p-2 font-mono text-[11px] leading-relaxed outline-none focus:border-blue-500 disabled:opacity-50" style={inspectorInputStyle} placeholder="- id: UUID" />
            </InspectorField>
            <InspectorField label="Métodos (um por linha)">
                <textarea aria-label="Métodos UML" rows={5} value={methods.join('\n')} disabled={node.locked} onChange={(event) => updatePayload({ methods: event.target.value.split('\n') })} className="w-full resize-y rounded border p-2 font-mono text-[11px] leading-relaxed outline-none focus:border-blue-500 disabled:opacity-50" style={inspectorInputStyle} placeholder="+ salvar(): void" />
            </InspectorField>
            <p className="text-[10px] leading-relaxed opacity-60">Use + público, - privado, # protegido e ~ pacote.</p>
        </InspectorSection>
    );
}
