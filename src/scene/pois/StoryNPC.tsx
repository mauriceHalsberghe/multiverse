import type { ReactNode } from 'react'
import { Clone, useGLTF } from '@react-three/drei'
import { BallCollider, CylinderCollider, RigidBody } from '@react-three/rapier'
import { useEffect, useState } from 'react'
import { isPlayer } from '../../utils/isPlayer'
import { configureShadows } from '../../utils/configureShadows'
import { useUIStore } from '../../store/useUIStore'
import { useGameStore } from '../../store/useGameStore'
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
    
    const [nearby, setNearby] = useState(false)
    const isMobile = useUIStore((s) => s.isMobile)
    const gameMode = useGameStore((s) => s.gameMode)

    const { scene } = useGLTF(modelPath)

    useEffect(() => {
        configureShadows({ scene })
    }, [scene])

    const interactId = `story-npc-${id}`
    const active = visible && nearby

    useEffect(() => {
        if (!active) return

        useUIStore.getState().setActiveInteract({
            id: interactId,
            labelDesktop: promptText ?? `Press E to talk to ${name}`,
            labelMobile: 'Talk',
            action: () => {
                onInteract()
                useStoryStore.getState().setDialogueVolume(voiceVolume)
            },
        })

        return () => useUIStore.getState().clearActiveInteract(interactId)
    }, [active, interactId, promptText, name, onInteract, voiceVolume])

    return (
        <RigidBody
            type="fixed"
            position={position}
            rotation={rotation}
            colliders={false}
        >
            <BallCollider
                args={[colliderRadius]}
                sensor
                onIntersectionEnter={(payload) => {
                    if (isPlayer(payload)) setNearby(true)
                }}
                onIntersectionExit={(payload) => {
                    if (isPlayer(payload)) setNearby(false)
                }}
            />

            {visible && (
                <>
                    <CylinderCollider args={[1.5 * scale, 0.8 * scale]} position={[0, 1.5 * scale, 0]} />

                    {nearby && gameMode === 'explore' && (
                        <PoiLabel
                            text={promptText ?? (isMobile ? `Talk to ${name}` : `Press E to talk to ${name}`)}
                            position={[0, 4 * scale, 0]}
                        />
                    )}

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
