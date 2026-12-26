import { useEffect } from "react"
import { useThree } from "@react-three/fiber"
import * as THREE from "three"
import { useJawasJunkMergeStore } from "../../../store/useJawasJunkMergeStore"
import { FRAME_WORLD_POSITION, MOVE_STEP } from "./environment/frameBounds"

const PLAY_PLANE = new THREE.Plane(new THREE.Vector3(0, 0, 1), -FRAME_WORLD_POSITION[2])
const MAX_STEPS_PER_EVENT = 200

function useJawasJunkMergeMouse(enabled: boolean, onMove: (direction: number) => void) {
    const camera = useThree((s) => s.camera)
    const domElement = useThree((s) => s.gl.domElement)

    useEffect(() => {
        if (!enabled) return

        const raycaster = new THREE.Raycaster()
        const ndc = new THREE.Vector2()
        const hit = new THREE.Vector3()

        const handlePointerMove = (event: PointerEvent) => {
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

        window.addEventListener("pointermove", handlePointerMove)
        return () => window.removeEventListener("pointermove", handlePointerMove)
    }, [enabled, camera, domElement, onMove])
}

export default useJawasJunkMergeMouse