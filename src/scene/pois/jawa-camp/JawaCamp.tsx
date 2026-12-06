import PoiLabel from "../PoiLabel"
import Jawa from "./Jawa"
import SandCrawler from "./SandCrawler"

const POSITION: [number, number, number] = [-140, 0, 180]
const ROTATION: [number, number, number] = [0, 2.1, 0]

function JawaCamp () {
    return (
        <group position={POSITION} rotation={ROTATION}>
            <Jawa position={[0, 0.9, 0]} rotation={[0, 0.2, 0]} interact scale={0.35} />
            <Jawa position={[-3, 0.85, 2]} rotation={[0, 1, 0]} scale={0.325} />
            
            <Jawa position={[5, 0.75, -15]} rotation={[0, 1.2, 0]} scale={0.3} />

            <SandCrawler />

            <PoiLabel text="Jawa's Sandcrawler" position={[5, 23, -10]} />
        </group>
    )
}

export default JawaCamp