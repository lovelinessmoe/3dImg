import { test } from 'node:test'
import assert from 'node:assert/strict'

test('scenes: 13 项且字段合法、img 无重复', async () => {
    const { scenes } = await import('./scenes.js')
    assert.equal(scenes.length, 13)
    const imgs = []
    for (const s of scenes) {
        assert.equal(typeof s.name, 'string')
        assert.equal(typeof s.img, 'string')
        assert.ok(s.img.startsWith('https://'))
        imgs.push(s.img)
    }
    assert.equal(new Set(imgs).size, imgs.length)
})

test('imgFromSearch: 空字符串返回 null', async () => {
    const { imgFromSearch } = await import('./router.js')
    assert.equal(imgFromSearch(''), null)
})

test('imgFromSearch: 空值返回 null', async () => {
    const { imgFromSearch } = await import('./router.js')
    assert.equal(imgFromSearch('?img='), null)
})

test('imgFromSearch: 无 img 参数返回 null', async () => {
    const { imgFromSearch } = await import('./router.js')
    assert.equal(imgFromSearch('?other=1'), null)
})

test('imgFromSearch: URL 编码的值被 decode', async () => {
    const { imgFromSearch } = await import('./router.js')
    assert.equal(imgFromSearch('?img=https%3A%2F%2Fx'), 'https://x')
})

test('imgFromSearch: 多参数时取 img 的值', async () => {
    const { imgFromSearch } = await import('./router.js')
    assert.equal(imgFromSearch('?img=https://a&b=2'), 'https://a')
})
