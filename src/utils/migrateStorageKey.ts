import { expoMode } from './saveStorage'

export function migrateStorageKey(oldKey: string, newKey: string) {
    if (expoMode) return

    const oldSave = localStorage.getItem(oldKey)
    if (oldSave === null) return

    if (localStorage.getItem(newKey) === null) localStorage.setItem(newKey, oldSave)
    localStorage.removeItem(oldKey)
}
