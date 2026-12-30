import { TROPHY_ICON, useTrophies } from "../../utils/useTrophies"

function Trophies() {
    const trophies = useTrophies()
    const collected = trophies.filter(({ progress, goal }) => progress >= goal).length

    return (
        <>
            <h2 className="trophies__title">{collected}/{trophies.length} collected</h2>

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
        </>
    )
}

export default Trophies
