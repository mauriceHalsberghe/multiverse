import { useJawasJunkMergeStore } from "../../store/useJawasJunkMergeStore"
import { useIsMobile } from "../../utils/useIsMobile"

function JawasJunkMergeTutorial() {
    const setShowTutorial = useJawasJunkMergeStore((state) => state.setShowTutorial)
    const isMobile = useIsMobile()

    return (
        <div className="wattos-chance-cubes__backdrop">
            <div className="jawas-junk-merge__tutorial" role="dialog" aria-modal="true" aria-labelledby="jawas-tutorial-title">

                <h2 id="jawas-tutorial-title">How to play</h2>

                <p>Merge two of the same junk pieces to build a bigger one. Don't let the pile rise above the orange line!</p>

                <ul>
                    <li><span>{isMobile ? 'Swipe' : 'Mouse'}</span> Aim</li>
                    <li><span>{isMobile ? 'Release' : 'E'}</span> Drop</li>
                </ul>

                <button className="button jawas-junk-merge__tutorial-button" type="button" onClick={() => setShowTutorial(false)} autoFocus>
                    Got it!
                </button>

            </div>
        </div>
    )
}

export default JawasJunkMergeTutorial
