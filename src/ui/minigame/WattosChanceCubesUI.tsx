import { selectTutorialOpen, useWattosChanceCubesStore } from "../../store/useWattosChanceCubesStore"
import { useIsMobile } from "../../utils/useIsMobile"
import WattosChanceCubesResult from "./WattosChanceCubesResult"
import WattosChanceCubesTutorial from "./WattosChanceCubesTutorial"

function WattosChanceCubesUI() {
    const roll = useWattosChanceCubesStore((state) => state.roll)
    const phase = useWattosChanceCubesStore((state) => state.phase)
    const history = useWattosChanceCubesStore((state) => state.history)
    const streak = useWattosChanceCubesStore((state) => state.streak)
    const bestStreak = useWattosChanceCubesStore((state) => state.bestStreak)
    const tutorialOpen = useWattosChanceCubesStore(selectTutorialOpen)
    const setShowTutorial = useWattosChanceCubesStore((state) => state.setShowTutorial)

    const isMobile = useIsMobile();

    const requestClose = useWattosChanceCubesStore((state) => state.requestClose)
    

    return (
        <main className="wattos-chance-cubes">

            <button className="button wattos-chance-cubes__close" onClick={requestClose}>✖</button>

            <button
                className="button wattos-chance-cubes__close wattos-chance-cubes__help"
                type="button"
                aria-label="How to play"
                onClick={() => setShowTutorial(true)}
                disabled={phase !== 'idle'}
            >
                ?
            </button>

            <header className="wattos-chance-cubes__header">
                <h1>Watto's Chance Cubes</h1>
            </header>

            <section className="wattos-chance-cubes__stats">
                <div className="stat">
                    <span className="stat__label">Current {!isMobile && 'Streak'}</span>
                    <span className="stat__value">{streak}</span>
                </div>

                <div className="stat">
                    <span className="stat__label">Best {!isMobile && 'Streak'}</span>
                    <span className="stat__value">{bestStreak}</span>
                </div>
            </section>

            <section className="wattos-chance-cubes__history">
                {history.map((hist, i) =>                     
                    <span key={i} className={`history history--${hist}`} />
                )}
            </section>

            <section className="wattos-chance-cubes__buttons">
                <button className="button choice choice--red" onClick={() => roll('red')} disabled={phase !== 'idle'}>
                    <span className="choice__indicator"></span>
                    Red
                </button>

                <button className="button choice choice--blue" onClick={() => roll('blue')} disabled={phase !== 'idle'}>
                    <span className="choice__indicator"></span>
                    Blue
                </button>
            </section>
            
            {tutorialOpen &&
                <WattosChanceCubesTutorial />
            }

            <WattosChanceCubesResult />
        </main>
    );
}

export default WattosChanceCubesUI;