import { LANDMARKS, type Landmark, type LandmarkId } from "../../utils/map/landmarks"

// Each image is named after its landmark id, e.g. mos_espa.webp
const IMAGES = import.meta.glob<string>(
    ['../../assets/map/*.webp', '!../../assets/map/map_*.webp'],
    { eager: true, import: 'default' },
)

type MapInfoProps = {
    landmarkId: LandmarkId | null
    onClose: () => void
}

function MapInfo({ landmarkId, onClose }: MapInfoProps) {
    const landmark: Landmark | null = landmarkId && LANDMARKS[landmarkId]
    const image = IMAGES[`../../assets/map/${landmarkId}.webp`]

    return (
        <aside className={`map-info ${landmark ? '' : 'map-info--empty'}`} aria-label="Location info" aria-live="polite">
            {landmark ? (
                <>
                    <button className="button map-info__close" type="button" aria-label="Close location info" onClick={onClose}>
                        ✖
                    </button>
                    <div key={landmarkId} className="map-info__content">
                        {image && <img className="map-info__image" src={image} alt="" draggable={false} />}
                        <div className="map-info__body">
                            <h2 className="map-info__title">{landmark.label}</h2>
                            <p className="map-info__text">{landmark.description}</p>
                        </div>
                    </div>
                </>
            ) : (
                <p className="map-info__hint">Select a location on the map for more info</p>
            )}
        </aside>
    )
}

export default MapInfo
