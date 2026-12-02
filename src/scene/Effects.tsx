import { Bloom, DepthOfField, EffectComposer, EffectGroup } from "@react-three/postprocessing"
import { useGameStore } from "../store/useGameStore"
import { useQualityStore } from "../store/useQualityStore"

function Effects() {
    const gameMode = useGameStore((state) => state.gameMode)
    const quality = useQualityStore((state) => state.quality)

    return (
        <EffectComposer multisampling={0}>
            <EffectGroup enabled={quality !== 'low' && gameMode === 'explore'}>
                <Bloom
                    luminanceThreshold={0.8}
                    intensity={0.5}
                />
            </EffectGroup>
            
            <EffectGroup enabled={quality === 'high' && gameMode === 'explore'}>
                <DepthOfField
                    focusDistance={50}
                    focusRange={150}
                    bokehScale={0.8}
                />
            </EffectGroup>

        </EffectComposer>
    )
}

export default Effects
