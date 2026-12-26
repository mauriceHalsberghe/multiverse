import PoiLabel from "../PoiLabel";
import { RigidBody } from "@react-three/rapier";
import Monster from "./Monster";
import DesertSkiff from "./DesertSkiff";
import { LANDMARKS } from "../../../utils/landmarks";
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

        <CargoCrate position={[-80, 25, 0]} scale={5} />
    </RigidBody>
  );
}

export default SarlaccPit;
