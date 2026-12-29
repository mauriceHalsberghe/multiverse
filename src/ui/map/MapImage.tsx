import { isStepAtLeast, useStoryStore, type StoryStep } from "../../store/useStoryStore"
import mapEpilogue from "../../assets/map/map_epilogue.webp"
import mapReturnCargo from "../../assets/map/map_return_cargo.webp"
import mapTalkBeru from "../../assets/map/map_talk_beru.webp"

const getMapImage = (step: StoryStep) => {
    if (isStepAtLeast(step, 'epilogue')) return mapEpilogue
    if (isStepAtLeast(step, 'return_cargo')) return mapReturnCargo
    return mapTalkBeru
}

function MapImage() {
    const image = useStoryStore((state) => getMapImage(state.step))

    return <img className="minimap__image" src={image} alt="" draggable={false} />
}

export default MapImage
