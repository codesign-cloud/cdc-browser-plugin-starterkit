export interface TextFieldProps {
    value: string
    onInput: (value: string) => void
    label: string
    placeholder?: string
    id?: string
}

export function TextField({ value, onInput, label, placeholder, id }: TextFieldProps) {
    const fieldId = id ?? `field-${label.toLowerCase().replace(/\s+/g, '-')}`
    return (
        <div>
            <label for={fieldId} class="block text-sm font-medium mb-1.5">
                {label}
            </label>
            <input
                id={fieldId}
                type="text"
                value={value}
                placeholder={placeholder}
                onInput={event => onInput((event.currentTarget as HTMLInputElement).value)}
                class="w-full text-sm bg-bg border border-border rounded-md px-3 py-2 text-text placeholder:text-muted
                    focus:outline focus:outline-2 focus:outline-offset-0 focus:outline-accent focus:border-transparent"
            />
        </div>
    )
}
