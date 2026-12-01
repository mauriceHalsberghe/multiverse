import * as THREE from 'three'

type configureShadowsProps ={
    scene: THREE.Object3D,
    cast?: boolean,
    receive?: boolean
}

export function configureShadows({scene, cast = true, receive = true}: configureShadowsProps) {
    
    scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
            object.castShadow = cast
            object.receiveShadow = receive
        }
    })
}