import { useQualityStore } from "../store/useQualityStore"
import { useStoryStore } from "../store/useStoryStore"

const QUALITY_OPTIONS = ['low', 'medium', 'high'] as const

type DebugUIProps = {
    orbitControlsEnabled: boolean
    onToggleOrbit: () => void
    hitBoxEnabled: boolean
    onToggleHitBox: () => void
}

function DebugUI({ orbitControlsEnabled, onToggleOrbit, hitBoxEnabled, onToggleHitBox }: DebugUIProps) {

    const quality = useQualityStore((state) => state.quality)
    const setQuality = useQualityStore((state) => state.setQuality)
    const step = useStoryStore((state) => state.step)
    const resetStory = useStoryStore((state) => state.resetStory)

    return (
        <div className="debug">

            <button
                className="debug__button"
                type="button"
                aria-pressed={orbitControlsEnabled}
                onClick={(e) => { onToggleOrbit(); e.currentTarget.blur() }}
            >
                Orbit controls: {orbitControlsEnabled ? 'On' : 'Off'}
            </button>

            <fieldset className="debug__quality">
                <legend>Quality</legend>

                {QUALITY_OPTIONS.map((option) => (
                    <label key={option}>
                        <input
                            type="radio"
                            name="quality"
                            value={option}
                            checked={quality === option}
                            onChange={(e) => {
                                setQuality(option)
                                e.currentTarget.blur()
                            }}
                        />
                        {option.charAt(0).toUpperCase() + option.slice(1)}
                    </label>
                ))}
            </fieldset>

            <button
                className="debug__button"
                type="button"
                aria-pressed={hitBoxEnabled}
                onClick={(e) => { onToggleHitBox(); e.currentTarget.blur() }}
            >
                Hitboxes: {hitBoxEnabled ? 'On' : 'Off'}
            </button>

            <button
                className="debug__button"
                type="button"
                onClick={(e) => { resetStory(); e.currentTarget.blur() }}
            >
                Reset story ({step})
            </button>

        </div>
    )
}

export default DebugUI