import { LANDMARKS } from "../../../utils/landmarks"
import Tower from "../homestead/Tower"
import House2 from "../mos-espa/House2"
import House3 from "../mos-espa/House3"
import PoiLabel from "../PoiLabel"
import Cantina from "./cantina/Cantina"
import LandingBay from "./landing-bay/LandingBay"

const POSITION = LANDMARKS.mos_eisley.position
const ROTATION: [number, number, number] = [0, 0, 0]

function MosEisley() {
    

    return (
        <group position={POSITION} rotation={ROTATION}>

            <PoiLabel text="Mos Eisley" position={[25 , 18 , 0]} />

            <Cantina />

            <House2 position={[20, 0, 28]} rotation={[0, 3, 0]}/>
            <House3 position={[38, -1, 6]} rotation={[0, 0.4, 0]}/>

            <LandingBay />


            <Tower position={[9, 0, 45]} />

        </group>
    )
}

export default MosEisley

