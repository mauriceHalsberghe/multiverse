import { isStepAtLeast, useStoryStore } from "../../../store/useStoryStore"
import { LANDMARKS } from "../../../utils/map/landmarks"
import Barrel from "../../props/Barrel"
import Vaporizer from "../homestead/Vaporizer"
import PoiLabel from "../PoiLabel"
import Hut from "./Hut"
import ObiWan from "./ObiWan"

const { position: POSITION, label: LABEL, visibleFrom: VISIBLE_FROM } = LANDMARKS.obi_wans_hut
const ROTATION: [number, number, number] = [0, 0, 0]

function ObiWansHut() {
    const found = useStoryStore((state) => isStepAtLeast(state.step, VISIBLE_FROM))

    return (
        <group position={POSITION} rotation={ROTATION}>

            {found && <PoiLabel text={LABEL} position={[0, 18, 0]} />}

            <Hut />
            <Vaporizer position={[-42, 0, -12]} />

            <ObiWan />

            <Barrel position={[-24, 2, 3]} />
            <Barrel position={[-25, 2, 6]} />

        </group>
    )
}

export default ObiWansHut
