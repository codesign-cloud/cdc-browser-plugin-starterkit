import { describe, expect, it, vi } from 'vitest'
import { render } from 'preact-render-to-string'
import { Badge, Button, Card, Switch, TextField } from '../src/ui'

describe('Button', () => {
    it('renders each variant with its token classes', () => {
        expect(render(<Button>Go</Button>)).toContain('bg-accent')
        expect(render(<Button variant="secondary">Go</Button>)).toContain('bg-surface-2')
        expect(render(<Button variant="ghost">Go</Button>)).toContain('bg-transparent')
        expect(render(<Button variant="danger">Go</Button>)).toContain('bg-danger')
    })

    it('defaults to type=button so it never submits forms accidentally', () => {
        expect(render(<Button>Go</Button>)).toContain('type="button"')
    })

    it('renders the disabled attribute', () => {
        expect(render(<Button disabled>Go</Button>)).toContain('disabled')
    })

    it('applies size classes', () => {
        expect(render(<Button size="sm">Go</Button>)).toContain('text-xs')
        expect(render(<Button>Go</Button>)).toContain('text-sm')
    })
})

describe('Card', () => {
    it('renders an optional title and its children', () => {
        const html = render(<Card title="Stats">body</Card>)
        expect(html).toContain('Stats')
        expect(html).toContain('body')
    })

    it('omits the heading when no title is given', () => {
        expect(render(<Card>body</Card>)).not.toContain('<h2')
    })
})

describe('Switch', () => {
    it('exposes proper switch semantics for screen readers', () => {
        const html = render(<Switch checked onChange={() => {}} label="Badge" />)
        expect(html).toContain('role="switch"')
        expect(html).toContain('aria-checked="true"')
        expect(html).toContain('aria-label="Badge"')
    })

    it('reflects the unchecked state', () => {
        const html = render(<Switch checked={false} onChange={() => {}} label="Badge" />)
        expect(html).toContain('aria-checked="false"')
    })

    it('renders label and description text', () => {
        const html = render(
            <Switch checked onChange={() => {}} label="Badge" description="Show a badge" />
        )
        expect(html).toContain('Badge')
        expect(html).toContain('Show a badge')
    })

    it('void call check keeps onChange untouched during render', () => {
        const onChange = vi.fn()
        render(<Switch checked onChange={onChange} label="Badge" />)
        expect(onChange).not.toHaveBeenCalled()
    })
})

describe('Badge', () => {
    it('renders each tone with its token classes', () => {
        expect(render(<Badge>x</Badge>)).toContain('bg-surface-2')
        expect(render(<Badge tone="accent">x</Badge>)).toContain('bg-accent')
        expect(render(<Badge tone="success">x</Badge>)).toContain('bg-success')
        expect(render(<Badge tone="danger">x</Badge>)).toContain('bg-danger')
    })
})

describe('TextField', () => {
    it('links the label to the input via a derived id', () => {
        const html = render(<TextField label="Nick name" value="" onInput={() => {}} />)
        expect(html).toContain('for="field-nick-name"')
        expect(html).toContain('id="field-nick-name"')
    })

    it('renders value and placeholder', () => {
        const html = render(
            <TextField label="Nickname" value="dj" placeholder="Type here" onInput={() => {}} />
        )
        expect(html).toContain('value="dj"')
        expect(html).toContain('placeholder="Type here"')
    })
})
