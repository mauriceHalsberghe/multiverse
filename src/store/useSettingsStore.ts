import { create } from 'zustand'
import { persist } from 'zustand/middleware'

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
        { name: 'controls-overlay' }
    )
)