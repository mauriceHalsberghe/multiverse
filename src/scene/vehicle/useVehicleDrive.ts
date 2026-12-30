import type { RefObject } from 'react'
import * as THREE from 'three'
import { useBeforePhysicsStep, type RapierRigidBody } from '@react-three/rapier'
import useVehicleControls from './useVehicleControls'
import { useGameStore } from '../../store/useGameStore'
import { useStoryStore } from '../../store/useStoryStore'
import { useUIStore } from '../../store/useUIStore'
import { playerPosition, playerRotation } from '../../utils/player/playerPosition'
import { SPAWN_POSITION, SPAWN_ROTATION } from '../../utils/player/playerSpawn'

const ACCELERATION = 70
const BOOST_ACCELERATION = 120
const MAX_SPEED = 130
const TURN_SPEED = 2
const HORIZONTAL_DAMPING = 1.75
const EXTRA_FALL_GRAVITY = 9.81
const MAX_UPWARD_SPEED = 5

const spawnRotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(...SPAWN_ROTATION))
const rotation = new THREE.Quaternion()
const yawRotation = new THREE.Quaternion()
const up = new THREE.Vector3(0, 1, 0)
const forward = new THREE.Vector3(0, 0, 1)
const horizontalVelocity = new THREE.Vector3()

function useVehicleDrive(
    body: RefObject<RapierRigidBody>,
    vehiclePosition: RefObject<THREE.Vector3>
) {
    const getControls = useVehicleControls()

    useBeforePhysicsStep((world) => {
        const dt = world.timestep

        const rb = body.current
        if (!rb) return

        const { gameMode, playerState, setPlayerState } = useGameStore.getState()

        if (playerState === 'respawning') {
            const [x, y, z] = SPAWN_POSITION
            rb.setTranslation({ x, y, z }, true)
            rb.setRotation(spawnRotation, true)
            rb.setLinvel({ x: 0, y: 0, z: 0 }, true)
            rb.setAngvel({ x: 0, y: 0, z: 0 }, true)
            setPlayerState('alive')
        }

        const r = rb.rotation()
        rotation.set(r.x, r.y, r.z, r.w)
        const position = rb.translation()
        vehiclePosition.current.set(position.x, position.y, position.z)
        playerPosition.x = position.x
        playerPosition.z = position.z

        playerRotation.y = 2 * Math.atan2(r.y, r.w)

        const currentVelocity = rb.linvel()
        if (currentVelocity.y > MAX_UPWARD_SPEED) {
            currentVelocity.y = MAX_UPWARD_SPEED
            rb.setLinvel(currentVelocity, true)
        } else if (currentVelocity.y < 0) {
            currentVelocity.y -= EXTRA_FALL_GRAVITY * dt
            rb.setLinvel(currentVelocity, true)
        }

        const { activeDialogue, finalePlaying } = useStoryStore.getState()
        const { mapOpen, menuOpen } = useUIStore.getState()
        if (gameMode !== 'explore' || playerState === 'dead' || activeDialogue || finalePlaying || mapOpen || menuOpen) {
            const v = rb.linvel()
            rb.setLinvel({ x: 0, y: v.y, z: 0 }, true)
            rb.setAngvel({ x: 0, y: 0, z: 0 }, true)
            return
        }

        forward.set(0, 0, 1).applyQuaternion(rotation)
        forward.y = 0
        forward.normalize()

        const { throttle, steer, boost } = getControls()
        if (steer !== 0) {
            yawRotation.setFromAxisAngle(up, steer * TURN_SPEED * dt)
            rotation.multiply(yawRotation)
            rb.setRotation(
                { x: rotation.x, y: rotation.y, z: rotation.z, w: rotation.w },
                true
            )
            forward.set(0, 0, 1).applyQuaternion(rotation)
            forward.y = 0
            forward.normalize()
        }
        rb.setAngvel({ x: 0, y: 0, z: 0 }, true)

        if (throttle !== 0) {
            const acceleration = boost ? BOOST_ACCELERATION : ACCELERATION
            rb.wakeUp()
            rb.applyImpulse(
                {
                    x: forward.x * throttle * acceleration * rb.mass() * dt,
                    y: forward.y * throttle * acceleration * rb.mass() * dt,
                    z: forward.z * throttle * acceleration * rb.mass() * dt,
                },
                true
            )
        }

        const velocity = rb.linvel()
        const damping = 1 / (1 + HORIZONTAL_DAMPING * dt)
        velocity.x *= damping
        velocity.z *= damping
        rb.setLinvel(velocity, true)

        horizontalVelocity.set(velocity.x, 0, velocity.z)
        const speed = horizontalVelocity.length()

        if (speed > MAX_SPEED) {
            const scale = MAX_SPEED / speed
            horizontalVelocity.multiplyScalar(scale)
            rb.setLinvel(
                { x: horizontalVelocity.x, y: velocity.y, z: horizontalVelocity.z },
                true
            )
        }
    })
}

export default useVehicleDrive
