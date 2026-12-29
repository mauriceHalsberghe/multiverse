export function migrateStorageKey(oldKey: string, newKey: string) {
    const oldSave = localStorage.getItem(oldKey)
    if (oldSave === null) return

    if (localStorage.getItem(newKey) === null) localStorage.setItem(newKey, oldSave)
    localStorage.removeItem(oldKey)
}
