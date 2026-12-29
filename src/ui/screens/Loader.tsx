import hilt from "../../assets/ui/hilt.webp";

type LoaderProps = {
    progress: number;
    hidden: boolean;
    onHidden: () => void;
}

function Loader({ progress, hidden, onHidden }: LoaderProps) {
    return (
        <div
            className={`loader ${hidden ? 'loader--hidden' : ''}`}
            onTransitionEnd={(e) => {
                if (e.target === e.currentTarget && hidden) onHidden()
            }}
        >
            <div className="lightsaber">
                <img className="lightsaber__hilt" src={hilt}  />

                <div className="lightsaber__track">
                    <div className="blade" style={{ width: `${progress}%` }} />
                </div>
            </div>

            <p className="loader__quote">❝{quote}❞</p>
        </div>
    )
}

export default Loader

const quotes: string[] = [
    "May the Force be with you.",
    "Do. Or do not. There is no try.",
    "It's a trap!",
    "Never tell me the odds!",
    "Hello there!",
    "Unlimited power!",
    "Your focus determines your reality.",
    "Train yourself to let go of everything you fear to lose.",
    "No one's ever really gone.",
    "I have a bad feeling about this.",
    "Pull up! All craft, pull up!",
    "Great, kid. Don't get cocky.",
    "The Force is strong with this one.",
    "Use the Force, Luke.",
    "These aren't the droids you're looking for.",
    "Help me, Obi-Wan Kenobi. You're my only hope.",
    "I find your lack of faith disturbing.",
    "The ability to speak does not make you intelligent.",
    "There's always a bigger fish.",
    "So this is how liberty dies. With thunderous applause.",
    "You were the chosen one!",
    "In my experience, there is no such thing as luck.",
    "You don't know the power of the dark side.",
    "If you're not with me, then you're my enemy.",
    "I have brought peace, freedom, justice, and security to my new Empire!"
];

const quote = quotes[Math.floor(Math.random() * quotes.length)];