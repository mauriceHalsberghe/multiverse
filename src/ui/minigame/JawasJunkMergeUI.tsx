
import JawasJunkMergeResult from "./JawasJunkMergeResult"
import JawasJunkMergeTutorial from "./JawasJunkMergeTutorial"
import logo from '../../assets/minigames/jawas_junk_merge.webp'
import evolution from '../../assets/minigames/jawas_junk_merge_evolution.webp'
import evolutionVertical from '../../assets/minigames/jawas_junk_merge_evolution_vertical.webp'
import { selectTutorialOpen, useJawasJunkMergeStore } from "../../store/useJawasJunkMergeStore"
import { useIsMobile } from "../../utils/useIsMobile"


function JawasJunkMergeUI() {

    const score = useJawasJunkMergeStore((state) => state.score)
    const bestScore = useJawasJunkMergeStore((state) => state.bestScore)
    const gameOver = useJawasJunkMergeStore((s) => s.phase === 'gameOver')
    const tutorialOpen = useJawasJunkMergeStore(selectTutorialOpen)
    const setShowTutorial = useJawasJunkMergeStore((state) => state.setShowTutorial)

    const isMobile = useIsMobile()

    const requestClose = useJawasJunkMergeStore((state) => state.requestClose)
    
    
    return (
        <main className="jawas-junk-merge">

            <button className="button jawas-junk-merge__close" onClick={requestClose}>✖</button>

            <button
                className="button jawas-junk-merge__close jawas-junk-merge__help"
                type="button"
                aria-label="How to play"
                onClick={() => setShowTutorial(true)}
            >
                ?
            </button>

            <header className="jawas-junk-merge__header">
                <h1>Jawas Junk Merge</h1>
                <img className="jawas-junk-merge__logo" src={logo} />
            </header>

            <section className="wattos-chance-cubes__stats">
                <div className="stat">
                    <span className="stat__label">{isMobile ? 'Score' : 'Current score'}</span>
                    <span className="stat__value">{score}</span>
                </div>

                <div className="stat">
                    <span className="stat__label">{isMobile ? 'Best' : 'Best score'}</span>
                    <span className="stat__value">{bestScore}</span>
                </div>
            </section>

            <section className="jawas-junk-merge__evo">
                <picture>
                    <source media="(max-width: 1400px)" srcSet={evolutionVertical} />
                    <img src={evolution} />
                </picture>
                <span className="jawas-junk-merge__evo-tag"></span>
                <span className="jawas-junk-merge__evo-tag"><p>Rusty Bolt</p></span>
                <span className="jawas-junk-merge__evo-tag"><p>O&#8209;ring</p></span>
                <span className="jawas-junk-merge__evo-tag"><p>Cogwheel</p></span>
                <span className="jawas-junk-merge__evo-tag"><p>Pressure gauge</p></span>
                <span className="jawas-junk-merge__evo-tag"><p>Fuel cell cap</p></span>
                <span className="jawas-junk-merge__evo-tag"><p>Ancient artifact</p></span>
                <span className="jawas-junk-merge__evo-tag"><p>Intake vent</p></span>
                <span className="jawas-junk-merge__evo-tag"><p>Turbo Tank Wheel</p></span>
                <span className="jawas-junk-merge__evo-tag"><p>Turbine Fan</p></span>
                <span className="jawas-junk-merge__evo-tag"><p>Engine Cylinder</p></span>
                <span className="jawas-junk-merge__evo-tag"><p>Podracer Engine</p></span>
            </section>

            {tutorialOpen &&
                <JawasJunkMergeTutorial />
            }

            {gameOver && 
                <JawasJunkMergeResult />
            }

        </main>
    );
}

export default JawasJunkMergeUI;