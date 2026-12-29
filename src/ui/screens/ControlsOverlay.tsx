import wasdImage from "../../assets/controls/controls_wasd.webp";
import shiftImage from "../../assets/controls/controls_shift.webp";
import eImage from "../../assets/controls/controls_e.webp";
import mImage from "../../assets/controls/controls_m.webp";
import { useEffect, useState } from "react";
import { useIsMobile } from "../../utils/useIsMobile";
import { useSettingsStore } from "../../store/useSettingsStore";
import { useGameStore } from "../../store/useGameStore";

function ControlsOverlay() {
    const isMobile = useIsMobile();

    const hidden = useSettingsStore((state) => state.hideControlsOverlay)
    const setHidden = useSettingsStore((state) => state.setHideControlsOverlay)
    const [closed, setClosed] = useState(false)
    const [dontShowAgain, setDontShowAgain] = useState(false)
    const setControlsOpen = useGameStore((state) => state.setControlsOpen)
    const expoMode = import.meta.env.VITE_EXPO === 'true'

    const visible = expoMode ? !closed : !(hidden || closed)

    const handleClose = () => {
        if (!expoMode && dontShowAgain) setHidden(true)
        setClosed(true)
    }

    useEffect(() => {
        setControlsOpen(visible)
        return () => setControlsOpen(false)
    }, [visible, setControlsOpen])

    if (!visible) return null

    return (
        <div className="controls">
            <section className="controls__modal">
                <h2 className="controls__title" id="controls-title">
                    CONTROLS
                </h2>

                {!isMobile && 
                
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
                }

                {isMobile &&
                    <p className="controls__item-text">Use the joystick to drive</p>
                }

                {!expoMode &&
                    <label className="controls__checkbox">
                        <input 
                            type="checkbox"
                            onChange={(e) => setDontShowAgain(e.target.checked)}
                            checked={dontShowAgain}
                        />

                        <span>Don't show this again</span>
                    </label>
                }

                <button onClick={handleClose} className="start__button controls__button" type="button">
                    GOT IT!
                </button>
            </section>
        </div>
    );
}

export default ControlsOverlay

