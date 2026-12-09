import { Code2, Columns2, Monitor } from 'lucide-react';
import { ToolbarButton } from './ToolbarButton';
import type { WorkspaceMode } from './workspace-types';

const MODES = [
    { id: 'visual', label: 'Visual', icon: Monitor },
    { id: 'code', label: 'Código', icon: Code2 },
    { id: 'split', label: 'Dividido', icon: Columns2 },
] as const;

interface WorkspaceModeSwitcherProps {
    mode: WorkspaceMode;
    onChange: (mode: WorkspaceMode) => void;
}

export function WorkspaceModeSwitcher({ mode, onChange }: WorkspaceModeSwitcherProps) {
    return (
        <div
            aria-label="Modo de trabalho"
            className="flex shrink-0 items-center rounded-md border p-0.5"
            style={{ borderColor: 'var(--kadro-border)' }}
            role="group"
        >
            {MODES.map(({ id, label, icon }) => (
                <ToolbarButton
                    key={id}
                    icon={icon}
                    label={label}
                    active={mode === id}
                    compact
                    onClick={() => onChange(id)}
                    className="px-2 py-1"
                />
            ))}
        </div>
    );
}
