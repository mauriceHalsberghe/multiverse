import { LANDMARKS } from "../../../utils/map/landmarks"
import Graffiti from "../../props/Graffiti"
import Gate from "./Gate"
import Palace from "./Palace"
import graffitiImage from '../../../assets/graffiti/graffiti_6.webp'
import BibFortuna from "./BibFortuna"


const POSITION = LANDMARKS.jabbas_palace.position
const ROTATION: [number, number, number] = [0, 0, 0]

function JabbasPalace() {
    return (
        <group position={POSITION} rotation={ROTATION}>
            <Palace />
            <Gate />

            <Graffiti id="jabbas_palace" position={[48, 6, 3.5]} rotateY={2.51} image={graffitiImage} scale={[12, 9]}/>

            <BibFortuna />
        </group>
    )
}

export default JabbasPalace

