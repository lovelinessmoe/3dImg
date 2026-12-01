import { Viewer } from '@photo-sphere-viewer/core'
import { GyroscopePlugin } from '@photo-sphere-viewer/gyroscope-plugin'
import '@photo-sphere-viewer/core/index.css'
import { scenes } from './scenes.js'
import { imgFromSearch } from './router.js'

let viewer = null

function destroyViewer() {
    if (viewer) {
        try {
            viewer.destroy()
        } catch (e) {
            // destroy 在加载中途被调用可能 reject（photo-sphere-viewer#1632），忽略
        }
        viewer = null
    }
}

function showViewer(img) {
    destroyViewer()
    document.getElementById('menu').hidden = true
    viewer = new Viewer({
        container: document.getElementById('viewer'),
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
    viewer.setPanorama(img).catch(() => {
        // 加载失败时 PSV 已显示错误提示，这里吞掉异常避免 uncaught exception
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
