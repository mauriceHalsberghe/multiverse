import { LANDMARKS } from "../../../utils/landmarks"
import Tower from "../homestead/Tower"
import House2 from "../mos-espa/House2"

import PoiLabel from "../PoiLabel"
import Cantina from "./cantina/Cantina"
import LandingPad from "./LandingPad"
import MillenniumFalcon from "./MillenniumFalcon"


const POSITION = LANDMARKS.mos_eisley.position
const ROTATION: [number, number, number] = [0, 0, 0]

function MosEisley() {
    

    return (
        <group position={POSITION} rotation={ROTATION}>

            <PoiLabel text="Mos Eisley" position={[20 , 18 , 20]} />

            <Cantina />

            <House2 position={[20, 0, 28]} rotation={[0, 1, 0]}/>

            <MillenniumFalcon />
            <LandingPad />

            <Tower position={[9, 0, 45]} />

        </group>
    )
}

export default MosEisley

