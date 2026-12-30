import { useStoryStore } from '../store/useStoryStore'
import { useTrophyStore } from '../store/useTrophyStore'
import { useWattosChanceCubesStore } from '../store/useWattosChanceCubesStore'
import { useJawasJunkMergeStore } from '../store/useJawasJunkMergeStore'

export function deleteProgress() {
    useStoryStore.setState(useStoryStore.getInitialState())
    useTrophyStore.setState(useTrophyStore.getInitialState())
    useWattosChanceCubesStore.setState(useWattosChanceCubesStore.getInitialState())
    useJawasJunkMergeStore.setState(useJawasJunkMergeStore.getInitialState())

    const stores = [useStoryStore, useTrophyStore, useWattosChanceCubesStore, useJawasJunkMergeStore]
    stores.forEach((store) => store.persist.clearStorage())

    window.location.reload()
}
