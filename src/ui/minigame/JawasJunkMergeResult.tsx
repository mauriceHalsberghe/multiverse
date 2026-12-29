import { useJawasJunkMergeStore } from "../../store/useJawasJunkMergeStore";

function JawasJunkMergeResult() {

    const score = useJawasJunkMergeStore((s) => s.score)
    const restart = useJawasJunkMergeStore((s) => s.restart)
    const requestClose = useJawasJunkMergeStore((state) => state.requestClose)

    return (
        <div className={`wattos-chance-cubes__backdrop`}>
            <div className="wattos-chance-cubes__modal" role="dialog" aria-modal="true">

                <h2>game over!</h2>

                <p>{score}</p>

                <div className="wattos-chance-cubes__modal-buttons">
                    <button className="button wattos-chance-cubes__modal-button" onClick={requestClose}>Exit</button>
                    <button className="button wattos-chance-cubes__modal-button wattos-chance-cubes__modal-button--primary" onClick={restart} autoFocus>
                        Again!
                    </button>
                </div>

            </div>
        </div>
    )
}

export default JawasJunkMergeResult;
