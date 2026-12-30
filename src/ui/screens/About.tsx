const GITHUB_URL = 'https://github.com/mauriceHalsberghe'
const PORTFOLIO_URL = 'https://mauriceh.be'
const CREDITS_URL = `${GITHUB_URL}/multiverse#credits--assets`

const TOOLS = [
    'React', 'TypeScript', 'Three.js', 'React Three Fiber', 'Drei', 'Rapier', 'GSAP', 'Zustand',
    'Blender', 'Figma', 'Audacity', 'Text-to-Speech',
]

function About() {
    return (
        <div className="about">
            <h1>Tatooine Traveler</h1>

            <p>
                An interactive 3D journey across Tatooine. Drive your landspeeder through the desert,
                follow the story, play the minigames and look out for hidden easter eggs.
            </p>

            <section>
                <h3 className="about__title">Made with</h3>
                <ul className="about__tools">
                    {TOOLS.map((tool) => <li key={tool}>{tool}</li>)}
                </ul>
            </section>

            <div className="about__columns">
                <section>
                    <h3 className="about__title">Made by</h3>
                    <p>Maurice Halsberghe</p>
                    <p className="about__links">
                        <a href={PORTFOLIO_URL} target="_blank" rel="noreferrer">Portfolio</a>
                        <a href={GITHUB_URL} target="_blank" rel="noreferrer">GitHub</a>
                    </p>
                </section>

                <section>
                    <h3 className="about__title">Credits</h3>
                    <p>Some models, textures and sounds were made by others.</p>
                    <p className="about__links">
                        <a href={CREDITS_URL} target="_blank" rel="noreferrer">Credits & Assets</a>
                    </p>
                </section>
            </div>

            <p className="about__note">
                School project for Development 3: Virtual Worlds, 2026 - 2027.
                Unofficial, non-commercial fan project, not affiliated with Lucasfilm or Disney.
                Star Wars belongs to its respective owners.
            </p>
        </div>
    )
}

export default About
