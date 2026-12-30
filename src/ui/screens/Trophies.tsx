import { TROPHY_ICON, useTrophies } from "../../utils/useTrophies"

function Trophies() {
    const trophies = useTrophies()

    return (
        <ul className="trophies">
            {trophies.map(({ title, text, progress, goal }) => (
                <li key={title} className={`trophy ${progress >= goal ? 'trophy--unlocked' : ''}`}>
                    <svg className="trophy__icon" viewBox="0 0 24 24" aria-hidden="true">
                        <path d={TROPHY_ICON} />
                    </svg>

                    <div className="trophy__info">
                        <h3 className="trophy__title">{title}</h3>
                        <p className="trophy__text">{text}</p>
                    </div>

                    <span className="trophy__progress">{Math.min(progress, goal)}/{goal}</span>
                </li>
            ))}
        </ul>
    )
}

export default Trophies
