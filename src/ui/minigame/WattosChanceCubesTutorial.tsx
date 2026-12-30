import { useWattosChanceCubesStore } from "../../store/useWattosChanceCubesStore"
import { useIsMobile } from "../../utils/useIsMobile"

function WattosChanceCubesTutorial() {
    const setShowTutorial = useWattosChanceCubesStore((state) => state.setShowTutorial)
    const isMobile = useIsMobile()

    return (
        <div className="wattos-chance-cubes__backdrop">
            <div className="wattos-chance-cubes__modal wattos-chance-cubes__tutorial" role="dialog" aria-modal="true" aria-labelledby="wattos-tutorial-title">

                <h2 id="wattos-tutorial-title">How to play</h2>

                <p>Guess which color the cube lands on. Guess right to grow your streak, guess wrong and you lose it!</p>

                <div className="wattos-chance-cubes__tutorial-controls">
                    {isMobile ? 'Tap' : 'Click'}
                    <span className="choice--red">Red</span>
                    or
                    <span className="choice--blue">Blue</span>
                    to roll
                </div>

                <button
                    className="button wattos-chance-cubes__modal-button wattos-chance-cubes__modal-button--primary"
                    type="button"
                    onClick={() => setShowTutorial(false)}
                    autoFocus
                >
                    Got it!
                </button>

            </div>
        </div>
    )
}

export default WattosChanceCubesTutorial
