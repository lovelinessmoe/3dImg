import { Viewer } from '@photo-sphere-viewer/core'
import { GyroscopePlugin } from '@photo-sphere-viewer/gyroscope-plugin'
import '@photo-sphere-viewer/core/index.css'
import { scenes } from './scenes.js'
import { imgFromSearch } from './router.js'

let viewer = null

function destroyViewer() {
    if (viewer) {
        viewer.destroy()
        viewer = null
    }
}

function showViewer(img) {
    destroyViewer()
    document.getElementById('menu').hidden = true
    viewer = new Viewer({
        container: document.getElementById('viewer'),
        panorama: img,
        touchmoveTwoFingers: false,
        defaultZoomLvl: 50,
        plugins: [
            [GyroscopePlugin, {
                touchmove: true,
            }],
        ],
        navbar: [
            { id: 'scene-menu-btn', title: '场景列表', content: '⌂', onClick: () => goMenu() },
            'zoom',
            'gyroscope',
            'fullscreen',
        ],
    })
}

function renderMenu() {
    const menu = document.getElementById('menu')
    menu.innerHTML = ''
    const title = document.createElement('h1')
    title.textContent = '选择全景场景'
    menu.appendChild(title)
    for (const s of scenes) {
        const btn = document.createElement('button')
        btn.textContent = s.name
        btn.onclick = () => openScene(s.img)
        menu.appendChild(btn)
    }
}

function showMenu() {
    destroyViewer()
    document.getElementById('menu').hidden = false
    renderMenu()
}

function openScene(img) {
    history.pushState({ img }, '', '?img=' + encodeURIComponent(img))
    showViewer(img)
}

function goMenu() {
    history.pushState({ img: null }, '', location.pathname)
    showMenu()
}

function syncFromUrl() {
    const img = imgFromSearch(location.search)
    if (img) {
        showViewer(img)
    } else {
        showMenu()
    }
}

window.addEventListener('popstate', syncFromUrl)
syncFromUrl()
