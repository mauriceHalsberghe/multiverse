import { create } from 'zustand'

export type Quality = 'low' | 'medium' | 'high'
const order: Quality[] = ['high', 'medium', 'low']

type QualityStore = {
    quality: Quality
    setQuality: (q: Quality) => void
     stepDown: () => void
}

export const useQualityStore = create<QualityStore>((set, get) => ({
    quality: 'medium',
    setQuality: (quality) => set({ quality }),
    stepDown: () => {
        const i = order.indexOf(get().quality)
        set({ quality: order[Math.min(i + 1, order.length - 1)] })
    },
}))