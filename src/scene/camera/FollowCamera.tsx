import type { RefObject } from 'react'
import type { RapierRigidBody } from '@react-three/rapier'
import useFollowCamera from './useFollowCamera'

type FollowCameraProps = {
    enabled: boolean
    body: RefObject<RapierRigidBody>
}

function FollowCamera({ enabled, body }: FollowCameraProps) {
    useFollowCamera(enabled, body)
    return null
}

export default FollowCamera
