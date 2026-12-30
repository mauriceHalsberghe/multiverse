import PoiLabel from "../PoiLabel";
import { CylinderCollider, RigidBody } from "@react-three/rapier";
import Monster from "./Monster";
import DesertSkiff from "./DesertSkiff";
import { LANDMARKS } from "../../../utils/map/landmarks";
import CargoCrate from "./CargoCrate";

const POSITION = LANDMARKS.sarlacc.position
const SCALE = 0.36;

function SarlaccPit() {
  return (
    <RigidBody
        type="fixed"
        position={POSITION}
        scale={0.36}
        colliders={false}
    >
        <Monster />

        <DesertSkiff origin={POSITION} originScale={SCALE} />

        <PoiLabel text="Sarlacc Pit" position={[0, 55, 0]} />

        <CargoCrate id="crate_1" position={[30, 25, -55]} rotation={[0, 3, 0]} scale={5} />
        <CargoCrate id="crate_2" position={[40, 25, 50]} rotation={[0, 1, 0]} scale={5} />
        <CargoCrate id="crate_3" position={[-55, 25, 10]} rotation={[0, 2, 0]} scale={5} />

        <CylinderCollider  position={[-93,24,49]} args={[15,0.5]}/>
    </RigidBody>
  );
}

export default SarlaccPit;
