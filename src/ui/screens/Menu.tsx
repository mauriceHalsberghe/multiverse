import { useEffect, useState } from "react"
import About from "./About"
import ControlsList from "./ControlsList"
import DeleteProgress from "./DeleteProgress"
import Trophies from "./Trophies"
import { useUIStore } from "../../store/useUIStore"
import { useMapAvailable } from "../../utils/map/useMapAvailable"
import { TROPHY_ICON } from "../../utils/useTrophies"
import { expoMode } from "../../utils/saveStorage"

const TABS = [
    {
        id: 'trophies',
        label: 'Trophies',
        icon: TROPHY_ICON,
    },
    {
        id: 'controls',
        label: 'Controls',
        icon: 'M7 7h10a5 5 0 0 1 5 5v3a3 3 0 0 1-5.5 1.5L15.5 15h-7l-1 1.5A3 3 0 0 1 2 15v-3a5 5 0 0 1 5-5zM8 9.5v3M6.5 11h3M15 11h.01M17.5 11h.01',
    },
    {
        id: 'about',
        label: 'About',
        icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5.5M12 7.5h.01',
    },
]

function MenuView({ onClose }: { onClose: () => void }) {
    const [activeTab, setActiveTab] = useState(TABS[0].id)

    return (
        <section
            className="menu"
            aria-label="Menu"
            onClick={(event) => {
                if (event.target === event.currentTarget) onClose()
            }}
        >
            <div className="menu__frame">
                <div className="menu__tabs">
                    {TABS.map(({ id, icon, label }) => (
                        <button
                            key={id}
                            className={`menu__tab ${id === activeTab ? 'menu__tab--active' : ''}`}
                            type="button"
                            aria-pressed={id === activeTab}
                            onClick={() => setActiveTab(id)}
                        >
                            <svg className="menu__tab-icon" viewBox="0 0 24 24" aria-hidden="true">
                                <path d={icon} />
                            </svg>
                            <span>{label}</span>
                        </button>
                    ))}
                </div>

                <div className="menu__panel">
                    <button className="menu__close" type="button" aria-label="Close menu" onClick={onClose}>
                        ✖
                    </button>

                    <div key={activeTab} className="menu__content">
                        {activeTab === 'trophies' && <Trophies />}
                        {activeTab === 'trophies' && !expoMode && <DeleteProgress />}
                        {activeTab === 'controls' && <ControlsList />}
                        {activeTab === 'about' && <About />}
                    </div>
                </div>
            </div>
        </section>
    )
}

function Menu() {
    const menuOpen = useUIStore((state) => state.menuOpen)
    const setMenuOpen = useUIStore((state) => state.setMenuOpen)

    const available = useMapAvailable()

    useEffect(() => {
        if (!available) return

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape' || event.repeat) return
            if (document.querySelector('dialog[open]')) return

            const { mapOpen, menuOpen } = useUIStore.getState()
            if (mapOpen) return

            setMenuOpen(!menuOpen)
        }

        window.addEventListener('keydown', onKeyDown, { capture: true })
        return () => {
            window.removeEventListener('keydown', onKeyDown, { capture: true })
            setMenuOpen(false)
        }
    }, [available, setMenuOpen])

    return (
        <>
            {!menuOpen &&
                <button
                    className="menu-button"
                    type="button"
                    aria-label="Open menu"
                    disabled={!available}
                    onClick={() => setMenuOpen(true)}
                >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
            }

            {available && menuOpen && <MenuView onClose={() => setMenuOpen(false)} />}
        </>
    )
}

export default Menu
