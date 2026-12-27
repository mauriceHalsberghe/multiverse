import { useEffect } from "react"
import { useThree } from "@react-three/fiber"
import * as THREE from "three"
import { useJawasJunkMergeStore } from "../../../store/useJawasJunkMergeStore"
import { FRAME_WORLD_POSITION, MOVE_STEP } from "./environment/frameBounds"

const PLAY_PLANE = new THREE.Plane(new THREE.Vector3(0, 0, 1), -FRAME_WORLD_POSITION[2])
const MAX_STEPS_PER_EVENT = 300

// Mouse: hovering aims. Touch: press or swipe to aim, lift the finger to drop.
function useJawasJunkMergePointer(enabled: boolean, onMove: (direction: number) => void, onDrop: () => void) {
    const camera = useThree((s) => s.camera)
    const domElement = useThree((s) => s.gl.domElement)

    useEffect(() => {
        if (!enabled) return

        const raycaster = new THREE.Raycaster()
        const ndc = new THREE.Vector2()
        const hit = new THREE.Vector3()

        // The finger that is currently aiming, other fingers are ignored
        let aimingPointerId: number | null = null

        const aimAt = (event: PointerEvent) => {
            const rect = domElement.getBoundingClientRect()
            ndc.set(
                ((event.clientX - rect.left) / rect.width) * 2 - 1,
                -((event.clientY - rect.top) / rect.height) * 2 + 1,
            )

            raycaster.setFromCamera(ndc, camera)
            if (!raycaster.ray.intersectPlane(PLAY_PLANE, hit)) return

            const targetX = hit.x - FRAME_WORLD_POSITION[0]

            for (let i = 0; i < MAX_STEPS_PER_EVENT; i++) {
                const before = useJawasJunkMergeStore.getState().dropX
                const diff = targetX - before
                if (Math.abs(diff) < MOVE_STEP / 2) break

                onMove(Math.sign(diff))

                const after = useJawasJunkMergeStore.getState().dropX
                if (after === before) break
                if (Math.sign(targetX - after) !== Math.sign(diff)) break
            }
        }

        const handlePointerDown = (event: PointerEvent) => {
            if (event.pointerType === "mouse" || aimingPointerId !== null) return

            // Tapping a button (close, restart) should not drop a piece
            if (event.target instanceof Element && event.target.closest("button")) return

            aimingPointerId = event.pointerId
            aimAt(event)
        }

        const handlePointerMove = (event: PointerEvent) => {
            if (event.pointerType === "mouse" || event.pointerId === aimingPointerId) aimAt(event)
        }

        const handlePointerUp = (event: PointerEvent) => {
            if (event.pointerId !== aimingPointerId) return
            aimingPointerId = null
            aimAt(event)
            onDrop()
        }

        // The browser took over the touch (e.g. a system gesture), so don't drop
        const handlePointerCancel = (event: PointerEvent) => {
            if (event.pointerId === aimingPointerId) aimingPointerId = null
        }

        window.addEventListener("pointerdown", handlePointerDown)
        window.addEventListener("pointermove", handlePointerMove)
        window.addEventListener("pointerup", handlePointerUp)
        window.addEventListener("pointercancel", handlePointerCancel)
        return () => {
            window.removeEventListener("pointerdown", handlePointerDown)
            window.removeEventListener("pointermove", handlePointerMove)
            window.removeEventListener("pointerup", handlePointerUp)
            window.removeEventListener("pointercancel", handlePointerCancel)
        }
    }, [enabled, camera, domElement, onMove, onDrop])
}

export default useJawasJunkMergePointer
