import { LANDMARKS } from "../../../utils/landmarks"
import Barrel from "../../props/Barrel"
import Tower from "../homestead/Tower"
import Hut from "./Hut"
import ObiWan from "./ObiWan"

const POSITION = LANDMARKS.obi_wans_hut.position
const ROTATION: [number, number, number] = [0, 0, 0]

function ObiWansHut() {


    return (
        <group position={POSITION} rotation={ROTATION}>

            <Hut />
            <Tower position={[-42, 0, -12]} />

            <ObiWan />

            <Barrel position={[-24, 2, 3]} />
            <Barrel position={[-25, 2, 6]} />

        </group>
    )
}

export default ObiWansHut
