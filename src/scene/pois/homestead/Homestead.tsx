import { LANDMARKS } from "../../../utils/map/landmarks";
import Barrel from "../../props/Barrel";
import Crate from "../../props/Crate";
import PoiLabel from "../PoiLabel";
import Beru from "./Beru";
import House from "./House";
import Vaporizer from "./Vaporizer";

const POSITION = LANDMARKS.homestead.position

function Homestead() {

    return (
        <group position={POSITION}>
            <PoiLabel text="Lars Homestead" position={[10, 19.9, -30]} />

            <House />
            <Vaporizer position={[-20, 2.1, -30]} />
            <Vaporizer position={[45, 2.1, -32]} />
            <Vaporizer position={[30, 2.1, 0]} />
            <Vaporizer position={[60, 2.1, 10]} />
            <Vaporizer position={[-15, 2.1, 30]} />

            <Barrel position={[-6, 4.9, -14]} />
            <Barrel position={[-5, 4.9, -17]} />
            <Barrel position={[-8, 4.9, -17]} />

            <Crate position={[-10, 2.9, -12]}/>
            <Crate position={[4, 2.9, 12]}/>
            <Crate position={[8, 2.9, 11]} rotation={[0, 2, 0]}/>
            <Crate position={[6, 6.9, 12]} rotation={[0, 1, 0]}/>


            <Beru />

        </group>
    )
}

export default Homestead
