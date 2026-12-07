import { useSuikaStore } from "../store/useSuikaStore"
import EngineSuikaResult from "./EngineSuikaResult"

import logo from '../assets/jawas_junk_merge.webp'
import evolution from '../assets/suika_evolution.png'


function EngineSuikaUI() {
    // const phase = useSuikaStore((state) => state.phase)

    const score = useSuikaStore((state) => state.score)
    const bestScore = useSuikaStore((state) => state.bestScore)
    const gameOver = useSuikaStore((s) => s.phase === 'gameOver')

    const requestClose = useSuikaStore((state) => state.requestClose)
    
    
    return (
        <main className="suikagame">

            <button className="button suikagame__close" onClick={requestClose}>✖</button>

            <header className="suikagame__header">
                <h1>Jawa Junkyard</h1>
                <img className="suikagame__logo" src={logo} />
            </header>

            <section className="dicegame__stats">
                <div className="stat">
                    <span className="stat__label">Current score</span>
                    <span className="stat__value">{score}</span>
                </div>

                <div className="stat">
                    <span className="stat__label">Best score</span>
                    <span className="stat__value">{bestScore}</span>
                </div>
            </section>

            <section className="suikagame__evo">
                <img src={evolution} />
                <span className="suikagame__evo-tag"></span>
                <span className="suikagame__evo-tag"><p>Rusty Bolt</p></span>
                <span className="suikagame__evo-tag"><p>O&#8209;ring</p></span>
                <span className="suikagame__evo-tag"><p>Cogwheel</p></span>
                <span className="suikagame__evo-tag"><p>Pressure gauge</p></span>
                <span className="suikagame__evo-tag"><p>Fuel cell cap</p></span>
                <span className="suikagame__evo-tag"><p>Rusted artifact</p></span>
                <span className="suikagame__evo-tag"><p>Intake vent</p></span>
                <span className="suikagame__evo-tag"><p>Turbo Tank Wheel</p></span>
                <span className="suikagame__evo-tag"><p>Turbine Fan</p></span>
                <span className="suikagame__evo-tag"><p>Engine Cylinder</p></span>
                <span className="suikagame__evo-tag"><p>Podracer Engine</p></span>
            </section>

            {gameOver && 
                <EngineSuikaResult />
            }

        </main>
    );
}

export default EngineSuikaUI;