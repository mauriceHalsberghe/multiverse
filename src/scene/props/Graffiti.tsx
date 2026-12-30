import { PositionalAudio, useTexture } from '@react-three/drei'
import { Suspense, useRef } from 'react';
import { DoubleSide, SRGBColorSpace } from 'three'
import { BallCollider } from '@react-three/rapier';
import PoiLabel from '../pois/PoiLabel';
import * as THREE from 'three';
import { useInteractable } from '../../utils/interaction/useInteractable';
import { useTrophyStore, type GraffitiId } from '../../store/useTrophyStore';

const GraffitiAudioUrl = '/audio/effects/spray_paint.mp3'

type GraffitiProps = {
    id: GraffitiId
    position: [number, number, number]
    scale: [number, number];
    colliderScale?: number;
    colliderPosition?: [number, number, number]
    rotateY? :number;
    image: string;
}

type GraffitiImageProps = {
    image: string
    position: [number, number, number]
    rotateY: number
    scale: [number, number]
}

function GraffitiImage({ image, position, rotateY, scale }: GraffitiImageProps) {

    const texture = useTexture(image, (texture) => {
        texture.colorSpace = SRGBColorSpace
    })

    return (
        <mesh position={position} rotation={[0, rotateY, 0]}>
            <planeGeometry args={scale} />
            <meshBasicMaterial map={texture} transparent side={DoubleSide} />
        </mesh>
    )
}

function Graffiti({id, position, scale, colliderPosition = position, colliderScale = 15, rotateY = 0, image}: GraffitiProps) {
    const showGraffiti = useTrophyStore((state) => state.graffiti.includes(id))
    const sprayGraffiti = useTrophyStore((state) => state.sprayGraffiti)
    const sound = useRef<THREE.PositionalAudio>(null)

    const { prompt, sensorProps } = useInteractable({
        id: `graffiti-${id}`,
        promptDesktop: 'Press E to spray graffiti',
        promptMobile: 'Press Spray to spray graffiti',
        buttonLabel: 'Spray',
        enabled: !showGraffiti,
        onInteract: () => {
            sprayGraffiti(id)
            if (sound.current && !sound.current.isPlaying) {
                sound.current.play()
            }
        },
    })

    return (
        <group >
            
            <BallCollider
                args={[colliderScale]} 
                position={colliderPosition} 
                {...sensorProps}
            />

            <PositionalAudio
                ref={sound}
                url={GraffitiAudioUrl}
                distance={10}
                loop={false}
                autoplay={false}
            />

            {prompt && <PoiLabel text={prompt} position={position} />}

            {showGraffiti &&
                <Suspense fallback={null}>
                    <GraffitiImage image={image} position={position} rotateY={rotateY} scale={scale} />
                </Suspense>
            }

        </group>
    )
}

export default Graffiti;