import { render } from 'preact'
import '../index.css'
import { Options } from './Options'

const appElement = document.getElementById('app')
if (appElement) {
    render(<Options />, appElement)
}
