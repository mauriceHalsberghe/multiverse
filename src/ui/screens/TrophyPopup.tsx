import { useEffect, useState } from "react"
import { TROPHY_ICON, useTrophies } from "../../utils/useTrophies"

const POPUP_DURATION_MS = 6000

function TrophyPopup() {
    const unlocked = useTrophies()
        .filter(({ progress, goal }) => progress >= goal)
        .map(({ title }) => title)

    const [shown, setShown] = useState(unlocked)
    const title = unlocked.find((trophy) => !shown.includes(trophy))

    useEffect(() => {
        if (!title) return
        const timeout = window.setTimeout(() => setShown((previous) => [...previous, title]), POPUP_DURATION_MS)
        return () => window.clearTimeout(timeout)
    }, [title])

    if (!title) return null

    return (
        <div className="trophy-popup" key={title} role="status">
            <svg className="trophy__icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d={TROPHY_ICON} />
            </svg>

            <div>
                <p className="trophy__text">Trophy unlocked</p>
                <h3 className="trophy__title">{title}</h3>
            </div>
        </div>
    )
}

export default TrophyPopup
