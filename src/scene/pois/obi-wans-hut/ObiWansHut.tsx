import { LANDMARKS } from "../../../utils/landmarks"
import Tower from "../homestead/Tower"
import Hut from "./Hut"
import ObiWan from "./ObiWan"

const POSITION = LANDMARKS.obi_wans_hut.position
const ROTATION: [number, number, number] = [0, 0, 0]

function ObiWansHut() {


    return (
        <group position={POSITION} rotation={ROTATION}>

            <Hut />
            <Tower position={[25, -0.5, -15]} />

            <ObiWan />

        </group>
    )
}

export default ObiWansHut
