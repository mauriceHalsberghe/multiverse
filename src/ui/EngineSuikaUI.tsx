import { useSuikaStore } from "../store/useSuikaStore"
import EngineSuikaResult from "./EngineSuikaResult"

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
            </header>

            <section className="suikagame__stats">
                <div className="stat">
                    <span className="stat__value">{score}</span>
                </div>

                <div className="stat">
                    <span className="stat__value">{bestScore}</span>
                </div>
            </section>

            {gameOver && 
                <EngineSuikaResult />
            }

        </main>
    );
}

export default EngineSuikaUI;