import { useEffect } from "react"

function useJawasJunkMergeInput(enabled: boolean, onDrop: () => void, onMove: (amount: number) => void) {
    useEffect(() => {

        if (!enabled) return

        const handleKeyDown = (event: KeyboardEvent) => {

            if (event.code === "KeyE" && !event.repeat) onDrop()    

            if (event.code === "KeyA") onMove(-1)
            if (event.code === "KeyD") onMove(1)
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [enabled, onDrop, onMove])
}

export default useJawasJunkMergeInput