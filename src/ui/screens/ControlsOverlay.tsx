import { useEffect, useState } from "react";
import ControlsList from "./ControlsList";
import { useSettingsStore } from "../../store/useSettingsStore";
import { useGameStore } from "../../store/useGameStore";

function ControlsOverlay() {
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

                <ControlsList />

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

