import { render } from 'preact'
import '../index.css'
import { Popup } from './Popup'

const appElement = document.getElementById('app')
if (appElement) {
    render(<Popup />, appElement)
}
