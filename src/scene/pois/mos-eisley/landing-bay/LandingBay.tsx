import HanSolo from './HanSolo'
import LandingPad from './LandingPad'
import MillenniumFalcon from './MillenniumFalcon'


const POSITION: [number, number, number] = [-2, 0, -38]
const ROTATION: [number, number, number] = [0, 0, 0]

function LandingBay () {


    return (
        <group
            type="fixed"
            position={POSITION}
            rotation={ROTATION}

        >
            <MillenniumFalcon />
            <LandingPad />
            <HanSolo />




        </group>
    )
}


export default LandingBay
