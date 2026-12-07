import { useGLTF } from "@react-three/drei"
import { useMemo } from "react"
import * as THREE from "three"
import { pieceModelPath } from "./pieceLevels"

export function usePieceModel(level: number) {
    const { scene } = useGLTF(pieceModelPath(level))
    return useMemo(() => {
        const model = scene.clone()

        if (level === 11) {
            model.traverse((object) => {
                if (!(object instanceof THREE.Mesh)) return

                const enhanceGlow = (material: THREE.Material) => {
                    if (!(material instanceof THREE.MeshStandardMaterial) || material.name !== "engine_glow_blue") {
                        return material
                    }

                    const glowingMaterial = material.clone()
                    glowingMaterial.emissiveIntensity *= 1.25
                    glowingMaterial.toneMapped = false
                    return glowingMaterial
                }

                object.material = Array.isArray(object.material)
                    ? object.material.map(enhanceGlow)
                    : enhanceGlow(object.material)
            })
        }

        return model
    }, [level, scene])
}