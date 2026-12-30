import wasdImage from "../../assets/controls/controls_wasd.webp";
import shiftImage from "../../assets/controls/controls_shift.webp";
import eImage from "../../assets/controls/controls_e.webp";
import mImage from "../../assets/controls/controls_m.webp";
import { useIsMobile } from "../../utils/useIsMobile";

function ControlsList() {
    const isMobile = useIsMobile();

    if (isMobile) return <p className="controls__item-text">Use the joystick to drive</p>

    return (
        <div className="controls__list">
            <div className="controls__item">
                <img
                    className="controls__image"
                    src={wasdImage}
                    alt="WASD movement keys"
                />

                <div className="controls__description">
                    <h3 className="controls__item-title">
                        Move
                    </h3>
                    <p className="controls__item-text">
                        WASD / ZQSD / ⬆⬅⬇➡
                    </p>
                </div>
            </div>

            <div className="controls__item">
                <img
                    className="controls__image"
                    src={shiftImage}
                    alt="Shift key"
                />

                <div className="controls__description">
                    <h3 className="controls__item-title">
                        Boost
                    </h3>
                </div>
            </div>

            <div className="controls__item">
                <img
                    className="controls__image"
                    src={eImage}
                    alt="E key"
                />

                <div className="controls__description">
                    <h3 className="controls__item-title">
                        Interact
                    </h3>
                </div>
            </div>

            <div className="controls__item">
                <img
                    className="controls__image"
                    src={mImage}
                    alt="M key"
                />

                <div className="controls__description">
                    <h3 className="controls__item-title">
                        Minimap
                    </h3>
                </div>
            </div>
        </div>
    )
}

export default ControlsList
