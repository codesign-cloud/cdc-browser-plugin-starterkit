export interface SwitchProps {
    checked: boolean
    onChange: (checked: boolean) => void
    label: string
    description?: string
    disabled?: boolean
}

export function Switch({ checked, onChange, label, description, disabled = false }: SwitchProps) {
    return (
        <label class={`flex items-center justify-between gap-3 ${disabled ? 'opacity-50' : 'cursor-pointer'}`}>
            <span class="min-w-0">
                <span class="block text-sm font-medium">{label}</span>
                {description && <span class="block text-xs text-muted mt-0.5">{description}</span>}
            </span>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={label}
                disabled={disabled}
                onClick={() => onChange(!checked)}
                class={`relative shrink-0 w-9 h-5 rounded-full transition-colors
                    focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
                    ${checked ? 'bg-accent' : 'bg-surface-2 border border-border'}`}
            >
                <span
                    class={`absolute left-0.5 top-0.5 w-4 h-4 rounded-full bg-surface shadow-card transition-transform
                        ${checked ? 'translate-x-4' : 'translate-x-0'}`}
                />
            </button>
        </label>
    )
}
