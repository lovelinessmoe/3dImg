export function imgFromSearch(search) {
    const params = new URLSearchParams(search)
    const v = params.get('img')
    if (v) {
        return v
    }
    return null
}
