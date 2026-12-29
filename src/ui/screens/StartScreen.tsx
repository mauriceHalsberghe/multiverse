import * as THREE from 'three'
import logo from "../../assets/ui/tatooine_traveler.svg";
import { useGameStore } from '../../store/useGameStore';

function StartScreen({ ready }: { ready: boolean }) {

    const started = useGameStore((state) => state.started)
    const setStarted = useGameStore((state) => state.setStarted)

    const startGame = () => {
        const ctx = THREE.AudioContext.getContext() as unknown as globalThis.AudioContext
        void ctx.resume()
        setStarted(true)
    }

    return (
        <div className={`start ${started ? 'start--hidden' : ''}`}>
            <h1>Tatooine Traveler</h1>

            <img src={logo} className='start__logo' />

            <div className='start__content'>
                <p className='start__subtitle'>Explore the sands of Tatooine.</p>

                <button
                    className="start__button"
                    onClick={startGame}
                    disabled={!ready}
                >
                    START
                </button>
            </div>


        </div>
    )
}

export default StartScreen

