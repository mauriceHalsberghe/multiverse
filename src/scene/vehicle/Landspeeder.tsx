import { useEffect, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { useGLTF } from '@react-three/drei'
import { CuboidCollider, RapierRigidBody, RigidBody } from '@react-three/rapier'
import useFollowCamera from './useFollowCamera'
import useVehicleDrive from './useVehicleDrive'
import useEngineSound from './useEngineSound'
import { useGameStore } from '../../store/useGameStore'
import useBoostGlow from './useBoostGlow'
import { configureShadows } from '../../utils/configureShadows'

const MODEL_PATH = '/models/landspeeder.glb'
const START_POSITION: [number, number, number] = [4, 1, 0]

const ENGINE_SOUND = '/audio/hover_engine.wav'

type LandspeederProps = {
    orbitControlsEnabled: boolean
    vehiclePosition: RefObject<THREE.Vector3>
}

function Landspeeder({orbitControlsEnabled, vehiclePosition}: LandspeederProps) {

    const body = useRef<RapierRigidBody>(null!)
    const { scene } = useGLTF(MODEL_PATH)

    const gameMode = useGameStore((state) => state.gameMode)

    useVehicleDrive(body, vehiclePosition)
    useFollowCamera(!orbitControlsEnabled && gameMode === 'explore', body)
    useEngineSound(body, ENGINE_SOUND)
    useBoostGlow(scene)

    useEffect(() => {
        configureShadows({ scene })
    }, [scene])

    return (
        <RigidBody
            ref={body}
            colliders={false}
            gravityScale={1}
            linearDamping={2}
            angularDamping={8}
            position={START_POSITION}
            rotation={[0, -0.25, 0]}
            scale={0.9}
            mass={20}
            name='player'
        >
            <CuboidCollider
                args={[2.5, 2, 6]}
                position={[0, 1, 0]}
                friction={0.8}
            />

            <CuboidCollider
                args={[4.2, 0.5, 1.6]}
                position={[0, 1.5, -3.25]}
            />

            <CuboidCollider
                args={[1, 0.5, 1.6]}
                position={[0, 3, -6]}
            />
            <primitive object={scene} />
        </RigidBody>
    )
}

export default Landspeeder
