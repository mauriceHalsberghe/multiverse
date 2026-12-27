import * as THREE from 'three'
import type { FaceResult } from '../../../../store/useWattosChanceCubesStore'

type Face = FaceResult & { normal: THREE.Vector3 }

const faces: Face[] = [
    { value: 1, normal: new THREE.Vector3(0, 1, 0), color: 'red' },
    { value: 2, normal: new THREE.Vector3(0, -1, 0), color: 'blue' },
    { value: 3, normal: new THREE.Vector3(1, 0, 0), color: 'red' },
    { value: 4, normal: new THREE.Vector3(-1, 0, 0), color: 'blue' },
    { value: 5, normal: new THREE.Vector3(0, 0, 1), color: 'red' },
    { value: 6, normal: new THREE.Vector3(0, 0, -1), color: 'blue' },
]

const quaternion = new THREE.Quaternion()
const normal = new THREE.Vector3()

export function readFaceUp(scene: THREE.Object3D): FaceResult {
    scene.getWorldQuaternion(quaternion)

    let topFace = faces[0]
    let topY = -Infinity

    for (const face of faces) {
        const y = normal.copy(face.normal).applyQuaternion(quaternion).y
        if (y > topY) {
            topY = y
            topFace = face
        }
    }

    return { value: topFace.value, color: topFace.color }
}