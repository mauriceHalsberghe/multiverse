import { LANDMARKS } from "../../../utils/map/landmarks"
import Barrel from "../../props/Barrel"
import Crate from "../../props/Crate"
import Vaporizer from "../homestead/Vaporizer"
import PoiLabel from "../PoiLabel"
import Cafe from "./Cafe"
import House1 from "./House1"
import House2 from "./House2"
import House3 from "./House3"
import House4 from "./House4"
import WattosShop from "./WattosShop"

const POSITION = LANDMARKS.mos_espa.position
const ROTATION: [number, number, number] = [0, -1.1, 0]

function MosEspa() {
    

    return (
        <group position={POSITION} rotation={ROTATION}>
            <WattosShop />
            <House1 /> 
            <House2 position={[68, 0, -35]} />
            <House3 position={[63, -0.2, 10]} rotation={[0, 0.2, 0]} />
            <House4 />
            <Cafe />

            <PoiLabel text="Mos Espa" position={[65 , 18 , 20]} />

            <Barrel position={[15, 2 , 18]}/>
            <Barrel position={[12, 2 , 17]}/>
            <Barrel position={[34, 2 , 20]}/>
            <Barrel position={[17, 2 , -50]}/>
            <Barrel position={[-36, 2 , -21]}/>

            <Crate position={[54, 2, -27 ]} rotation={[0, -0.25, 0]}/>
            <Crate position={[50, 2, -24]} rotation={[0, 0, 0]}/>
            <Crate position={[12, 2, 38]} rotation={[0, 0, 0]}/>

            <Crate position={[-40, 2, -24]} rotation={[0, 0, 0]}/>

            <Vaporizer position={[90, 0.2, -30]} />
            <Vaporizer position={[105, 0.2, -15]} />
        </group>
    )
}

export default MosEspa

