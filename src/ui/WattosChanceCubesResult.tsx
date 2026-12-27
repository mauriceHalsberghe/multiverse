import { useEffect, useState } from "react";
import { useWattosChanceCubesStore } from "../store/useWattosChanceCubesStore";


function WattosChanceCubesResult() {

    const showResult = useWattosChanceCubesStore((s) => s.showResult)
    const lastWon = useWattosChanceCubesStore((s) => s.lastWon)
    const lostStreak = useWattosChanceCubesStore((s) => s.lostStreak)
    const dismissResult = useWattosChanceCubesStore((s) => s.dismissResult)
    const requestClose = useWattosChanceCubesStore((s) => s.requestClose)

    const [mounted, setMounted] = useState(showResult)

    if (showResult && !mounted) setMounted(true)

    const closing = mounted && !showResult

    //fade out
    useEffect(() => {
        if (!closing) return
        const timer = window.setTimeout(() => setMounted(false), 200)
        return () => window.clearTimeout(timer)
    }, [closing])

    //hide toast after 1s
    useEffect(() => {
        if (!showResult || !lastWon) return
        const timer = window.setTimeout(dismissResult, 1000)
        return () => window.clearTimeout(timer)
    }, [showResult, lastWon, dismissResult])

    if (!mounted) return null
    const closingClass = closing ? 'is-closing' : ''

    if (lastWon) {
        return (
            <div className={`wattos-chance-cubes__toast ${closingClass}`} role="status">
                <h2>Correct!</h2>
            </div>
        )
    }

    return (
        <div className={`wattos-chance-cubes__backdrop ${closingClass}`}>
            <div className="wattos-chance-cubes__modal" role="dialog" aria-modal="true">

                <h2>You lost!</h2>

                {
                    lostStreak > 0 &&
                    <p>Streak: {lostStreak}</p>
                }

                <div className="wattos-chance-cubes__modal-buttons">
                    <button className="button wattos-chance-cubes__modal-button" onClick={requestClose}>Exit</button>
                    <button className="button wattos-chance-cubes__modal-button wattos-chance-cubes__modal-button--primary" onClick={dismissResult} autoFocus>
                        Again!
                    </button>
                </div>

            </div>
        </div>
    )
}

export default WattosChanceCubesResult;