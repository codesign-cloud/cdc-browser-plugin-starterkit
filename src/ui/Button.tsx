import type { ComponentChildren } from 'preact'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md'

export interface ButtonProps {
    children: ComponentChildren
    onClick?: () => void
    variant?: ButtonVariant
    size?: ButtonSize
    disabled?: boolean
    type?: 'button' | 'submit'
    class?: string
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
    primary: 'bg-accent text-accent-fg hover:bg-accent-hover',
    secondary: 'bg-surface-2 text-text border border-border hover:bg-border',
    ghost: 'bg-transparent text-muted hover:bg-surface-2 hover:text-text',
    danger: 'bg-danger text-danger-fg hover:opacity-90'
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
    sm: 'text-xs px-2.5 py-1.5',
    md: 'text-sm px-4 py-2'
}

export function Button({
    children,
    onClick,
    variant = 'primary',
    size = 'md',
    disabled = false,
    type = 'button',
    class: extra = ''
}: ButtonProps) {
    return (
        <button
            type={type}
            disabled={disabled}
            onClick={onClick}
            class={`inline-flex items-center justify-center gap-1.5 font-medium rounded-md transition-colors
                focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent
                disabled:opacity-50 disabled:pointer-events-none
                ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${extra}`}
        >
            {children}
        </button>
    )
}
