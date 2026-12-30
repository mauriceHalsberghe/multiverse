import type { StateStorage } from 'zustand/middleware'

export const expoMode = import.meta.env.VITE_EXPO === 'true'

const noopStorage: StateStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
}

export const getSaveStorage = (): StateStorage => (expoMode ? noopStorage : localStorage)
