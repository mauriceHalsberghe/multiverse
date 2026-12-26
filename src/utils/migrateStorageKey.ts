// Moves a save to its new localStorage key, so players keep it after a rename
export function migrateStorageKey(oldKey: string, newKey: string) {
    const oldSave = localStorage.getItem(oldKey)
    if (oldSave === null) return

    if (localStorage.getItem(newKey) === null) localStorage.setItem(newKey, oldSave)
    localStorage.removeItem(oldKey)
}
