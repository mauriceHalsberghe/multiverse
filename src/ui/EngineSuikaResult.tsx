import { useSuikaStore } from "../store/useSuikaStore";

function EngineSuikaResult() {

    const score = useSuikaStore((s) => s.score)
    const restart = useSuikaStore((s) => s.restart)
    const requestClose = useSuikaStore((state) => state.requestClose)

    return (
        <div className={`dicegame__backdrop`}>
            <div className="dicegame__modal" role="dialog" aria-modal="true">

                <h2>game over!</h2>

                <p>{score}</p>

                <div className="dicegame__modal-buttons">
                    <button className="button dicegame__modal-button" onClick={requestClose}>Exit</button>
                    <button className="button dicegame__modal-button dicegame__modal-button--primary" onClick={restart} autoFocus>
                        Again!
                    </button>
                </div>

            </div>
        </div>
    )
}

export default EngineSuikaResult;
