import {  CuboidCollider, RigidBody,  } from '@react-three/rapier'

const POSITION: [number, number, number] = [0, 0, 0]
const ROTATION: [number, number, number] = [0, 0, 0]

function Frame() {
    return (
        <RigidBody
            type="fixed"
            colliders={false}
            position={POSITION}
            rotation={ROTATION}
            scale={0.1}
        >
            {/* floor and roof */}
            <CuboidCollider args={[120, 35, 60]} position={[0, -35, 0]} />
            <CuboidCollider args={[120, 35, 60]} position={[0, 165, 0]} />
    

            {/* side walls */}
            <CuboidCollider args={[35, 100, 30]} position={[90, 55, 0]} />
            <CuboidCollider args={[35, 100, 30]} position={[-90, 55, 0]} />
        </RigidBody>
    )
}


export default Frame
