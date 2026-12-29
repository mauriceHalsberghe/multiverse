import { useEffect, type RefObject } from 'react'
import * as THREE from 'three'
import { useGLTF } from '@react-three/drei'
import { CuboidCollider, RapierRigidBody, RigidBody } from '@react-three/rapier'
import useVehicleDrive from './useVehicleDrive'
import useEngineSound from './useEngineSound'
import useBoostGlow from './useBoostGlow'
import { createHitSound } from '../../utils/createHitSound'
import useImpactSound from '../../utils/useImpactSound'
import { configureShadows } from '../../utils/configureShadows'
import { PLAYER_MAIN_COLLIDER_NAME } from '../../utils/isPlayer'
import { SPAWN_POSITION, SPAWN_ROTATION } from '../../utils/playerSpawn'

const MODEL_PATH = '/models/landspeeder.glb'

const ENGINE_SOUND = '/audio/effects/hover_engine.wav'

const playBumpSound = createHitSound('/audio/effects/bump.wav')

const BUMP_OPTIONS = {
    minImpact: 6, // raise to only hear harder bumps
    cooldownMs: 300,
    pitchVariation: 0.15,
    loudness: { minVolume: 0.15, maxVolume: 0.7, maxImpact: 45 },
    ignoreVertical: true, // landing on the ground is not a bump
}

type LandspeederProps = {
    body: RefObject<RapierRigidBody>
    vehiclePosition: RefObject<THREE.Vector3>
}

function Landspeeder({ body, vehiclePosition }: LandspeederProps) {
    const { scene } = useGLTF(MODEL_PATH)

    useVehicleDrive(body, vehiclePosition)
    useEngineSound(body, ENGINE_SOUND)
    useBoostGlow(scene)
    const handleBump = useImpactSound(body, playBumpSound, BUMP_OPTIONS)

    useEffect(() => {
        configureShadows({ scene })
    }, [scene])

    return (
        <RigidBody
            ref={body}
            colliders={false}
            gravityScale={1}
            linearDamping={0}
            angularDamping={8}
            position={SPAWN_POSITION}
            rotation={SPAWN_ROTATION}
            scale={0.9}
            mass={100}
            name='player'
            onCollisionEnter={handleBump}
        >
            <CuboidCollider
                args={[2.5, 2, 6]}
                position={[0, 1, 0]}
                friction={0.6}
                name={PLAYER_MAIN_COLLIDER_NAME}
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
