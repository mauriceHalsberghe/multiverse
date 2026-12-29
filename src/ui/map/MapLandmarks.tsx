import { Fragment } from "react"
import { isStepAtLeast, useStoryStore } from "../../store/useStoryStore"
import { LANDMARKS, type Landmark } from "../../utils/map/landmarks"
import { toPercent } from "../../utils/map/mapProjection"


function MapLandmarks() {
    const step = useStoryStore((state) => state.step)
    
    return Object.entries<Landmark>(LANDMARKS).map(([id, landmark]) => {

        const showPing = landmark.labelPing?.includes(step)
        const showLabel = landmark.type !== 'prop'
            && (!landmark.visibleFrom || isStepAtLeast(step, landmark.visibleFrom))

        if (!showPing && !showLabel) return null

        const [x, , z] = landmark.minimapPosition ?? landmark.position
        const style = {
            left: `${toPercent(x)}%`,
            top: `${toPercent(z)}%`,
        }

        return (
            <Fragment key={id}>
                {showPing && <span className="minimap__landmark--ping" style={style} />}
                {showLabel &&
                    <div className={`minimap__landmark minimap__landmark--${landmark.type}`} style={style}>
                        {landmark.label}
                    </div>
                }
            </Fragment>
        )
    })
}

export default MapLandmarks
