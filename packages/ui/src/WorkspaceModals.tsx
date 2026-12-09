import type { RefObject } from 'react';
import {
    DocumentationModal,
    ExportModal,
    OptionalAiModal,
    TemplatesAndVersionsModal,
} from './Modals';
import type { WorkspaceModal } from './workspace-types';

interface WorkspaceModalsProps {
    activeModal: WorkspaceModal | null;
    svgRef: RefObject<SVGSVGElement | null>;
    onExportKadro: () => void;
    onClose: () => void;
}

export function WorkspaceModals({
    activeModal,
    svgRef,
    onExportKadro,
    onClose,
}: WorkspaceModalsProps) {
    if (activeModal === 'export') {
        return <ExportModal svgRef={svgRef} onExportKadro={onExportKadro} onClose={onClose} />;
    }
    if (activeModal === 'templates') return <TemplatesAndVersionsModal onClose={onClose} />;
    if (activeModal === 'documentation') return <DocumentationModal onClose={onClose} />;
    if (activeModal === 'ai') return <OptionalAiModal onClose={onClose} />;
    return null;
}
