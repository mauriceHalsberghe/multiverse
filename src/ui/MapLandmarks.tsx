import { isStepAtLeast, useStoryStore } from "../store/useStoryStore"
import { LANDMARKS, type Landmark } from "../utils/landmarks"
import { toPercent } from "../utils/mapProjection"

function MapLandmarks() {
    const step = useStoryStore((state) => state.step)

    return Object.entries<Landmark>(LANDMARKS).map(([id, landmark]) => {
        if (landmark.type === 'prop') return null
        if (landmark.visibleFrom && !isStepAtLeast(step, landmark.visibleFrom)) return null

        const [x, , z] = landmark.minimapPosition ?? landmark.position

        return (
            <div
                key={id}
                className={`minimap__landmark minimap__landmark--${landmark.type}`}
                style={{
                    left: `${toPercent(x)}%`,
                    top: `${toPercent(z)}%`,
                }}
            >
                {landmark.label}
            </div>
        )
    })
}

export default MapLandmarks
