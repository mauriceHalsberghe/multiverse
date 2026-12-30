import { LANDMARKS } from "../../../utils/map/landmarks"
import Graffiti from "../../props/Graffiti"
import Vaporizer from "../homestead/Vaporizer"
import House2 from "../mos-espa/House2"
import House3 from "../mos-espa/House3"
import PoiLabel from "../PoiLabel"
import Cantina from "./cantina/Cantina"
import LandingBay from "./landing-bay/LandingBay"
import graffitiImage from '../../../assets/graffiti/graffiti_9.webp'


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


            <Vaporizer position={[9, 0, 45]} />
            <Vaporizer position={[55, 0, -65]} />

            <Graffiti 
                id="landing_bay"
                position={[38.91, 4, -15.5]}
                scale={[3, 4]} 
                colliderScale={7}
                colliderPosition={[38.91, 1, -15.5]}
                rotateY={- Math.PI / 2}
                image={graffitiImage}
            />

        </group>
    )
}

export default MosEisley

