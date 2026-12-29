import type { ReactNode } from 'react'
import { Clone, useGLTF } from '@react-three/drei'
import { BallCollider, CylinderCollider, RigidBody } from '@react-three/rapier'
import { useEffect } from 'react'
import { configureShadows } from '../../utils/configureShadows'
import { useInteractable } from '../../utils/interaction/useInteractable'
import { DEFAULT_VOICE_VOLUME, useStoryStore } from '../../store/useStoryStore'
import PoiLabel from './PoiLabel'

type StoryNPCProps = {
    id: string
    name: string
    position: [number, number, number]
    rotation?: [number, number, number]
    scale?: number
    modelPath: string
    colliderRadius?: number
    promptText?: string
    visible?: boolean
    voiceVolume?: number
    onInteract: () => void
    children?: ReactNode
}

function StoryNPC({
    id,
    name,
    position,
    rotation = [0, 0, 0],
    scale = 1,
    modelPath,
    colliderRadius = 15,
    promptText,
    visible = true,
    voiceVolume = DEFAULT_VOICE_VOLUME,
    onInteract,
    children,
}: StoryNPCProps) {
    const { scene } = useGLTF(modelPath)

    useEffect(() => {
        configureShadows({ scene })
    }, [scene])

    const { prompt, sensorProps } = useInteractable({
        id: `story-npc-${id}`,
        promptDesktop: promptText ?? `Press E to talk to ${name}`,
        promptMobile: promptText ?? `Talk to ${name}`,
        buttonLabel: 'Talk',
        enabled: visible,
        onInteract: () => {
            onInteract()
            useStoryStore.getState().setDialogueVolume(voiceVolume)
        },
    })

    return (
        <RigidBody
            type="fixed"
            position={position}
            rotation={rotation}
            colliders={false}
        >
            <BallCollider args={[colliderRadius]} {...sensorProps} />

            {visible && (
                <>
                    <CylinderCollider args={[1.5 * scale, 0.8 * scale]} position={[0, 1.5 * scale, 0]} />

                    {prompt && <PoiLabel text={prompt} position={[0, 2, 0]} />}

                    <group scale={scale}>
                        <Clone object={scene} />
                    </group>

                    {children}
                </>
            )}
        </RigidBody>
    )
}

export default StoryNPC
