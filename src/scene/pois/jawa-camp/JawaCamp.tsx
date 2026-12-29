import { LANDMARKS } from "../../../utils/map/landmarks"
import PoiLabel from "../PoiLabel"
import Jawa from "./Jawa"
import SandCrawler from "./SandCrawler"

const POSITION= LANDMARKS.jawa_camp.position
const ROTATION: [number, number, number] = [0, 0, 0]

function JawaCamp () {
    return (
        <group position={POSITION} rotation={ROTATION}>
            <Jawa position={[0, -0.2, 0]} rotation={[0, 0.2, 0]} interact scale={0.4} />
            <Jawa position={[-3, -0.2, 2]} rotation={[0, 1, 0]} scale={0.375} />
            
            <Jawa position={[5, -0.2, -15]} rotation={[0, 1.2, 0]} scale={0.385} />

            <SandCrawler />

            <PoiLabel text="Jawa's Sandcrawler" position={[5, 23, -10]} />
        </group>
    )
}

export default JawaCamp