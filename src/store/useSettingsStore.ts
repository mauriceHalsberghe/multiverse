import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { getSaveStorage } from '../utils/saveStorage'

type SettingsStore = {
    hideControlsOverlay: boolean
    setHideControlsOverlay: (hide: boolean) => void
}

export const useSettingsStore = create<SettingsStore>()(
    persist(
        (set) => ({
            hideControlsOverlay: false,
            setHideControlsOverlay: (hide) => set({ hideControlsOverlay: hide }),
        }),
        { name: 'controls-overlay', storage: createJSONStorage(getSaveStorage) }
    )
)