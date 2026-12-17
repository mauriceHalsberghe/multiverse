# Story: A Message in the Sand

## Premise

A droid ran away from the farm overnight. The message hidden inside him is why. The player has to fetch parts and information from around Tatooine to decode it, then help send it off the planet through a hidden smuggler relay. No ship leaves, and the landspeeder stays on Tatooine.

## Rules

- The player is never named. NPCs say "kid" or "you" and never talk about "Luke" in third person.
- No interiors, except the two minigames (Watto's Chance Cube, Jawa's Junkyard).
- NPCs stand outside their buildings. Press E to talk: a card with 1-2 lines of text.
- R2 stays where he is found. He does not ride along.
- Gates are soft: after a few failed attempts, the NPC takes pity and gives the item.
- One objective line is always shown at the top of the screen.
- Story targets (hut, relay) appear on the minimap once unlocked.
- No paper props. Paper is very rare in canon, so use holograms, food, lights and objects instead.

## Checkpoints

### Act 1: The Runaway

- [ ] **1. Lars Homestead** (start)
  - Beru stands outside the door. The droid your uncle bought is gone and he'll be furious. She mentions that anything broken goes to Watto in Mos Espa.
  - Objective: *Find the runaway droid.*
- [ ] **2. R2 Unit** (stuck in the dunes)
  - Press E: a flickering hologram of a woman asks for the hermit in the desert, then static. The droid's memory chip is cracked.
  - Objective: *Find a new memory chip. Try Watto in Mos Espa.*

### Act 2: Parts and Answers

- [ ] **3. Watto, Mos Espa** (item: memory chip)
  - Play the Chance Cube. Guess 3 colors correctly and he hands over the chip.
  - Objective: *Bring the chip back to the droid.*
- [ ] **4. R2 Unit again** (item: data disc)
  - Install the chip. The full message plays and the droid ejects a data disc. The woman says the signal is too weak to cross the sky on its own, and that the hermit will know how to send it. It will need a booster coil, and Jawas trade in exactly that kind of scrap.
  - Objective: *Get a signal coil from the Jawas.*
- [ ] **5. Jawa Sandcrawler** (item: signal coil)
  - Play Junkyard and reach level 6 (Ancient artifact). The Jawas are thrilled and trade you a battered coil from a wrecked ship. The hermit's hut now appears on the minimap.
  - Bonus: reach level 11 (Complete podracer engine) for a permanent speeder boost.
  - Objective: *Take the disc and the coil to the hermit.*

### Act 3: Sending It

- [ ] **6. Old Ben's Hut** (item: hilt, knowledge: where to find a smuggler)
  - The hermit waits outside. He watches the disc, goes quiet, then turns the coil over in his hands. He hands both back with the hilt (`hilt.png`) that belonged to someone you never knew. The Empire listens to every official channel, he says, but a smuggler at the Cantina knows an old relay that isn't on any chart.
  - Objective: *Find the smuggler at the Cantina.*
- [ ] **7. Cantina, Mos Eisley**
  - Han stands outside while the band plays (Chewie optional beside him). He's cocky and says nothing leaves this rock without someone in white armor reading it, "except what goes through my relay." He agrees, though a holo-bounty by the door hints he can't afford to turn down friends. A patrol is circling, so he tells you to meet him at the relay and not to look interesting.
  - Objective: *Drive to the relay.* (It appears on the minimap.)
- [ ] **8. The Relay** (finale)
  - Drive onto the cracked landing pad. Press E: Han wires in the coil and plugs in the disc. A patrol shadow slides over the pad and the lights go dead, so the screen dims for a few seconds. When it passes, the dish turns, the mast lights blink, and a thin beam climbs into the sky. Han says to forget he was here. Show "Story complete".
  - Free roam continues. If you drive back to the Homestead, the porch light is on and Beru waits outside with a plate of food.

## Items and Knowledge

| Got | From | Used for |
|---|---|---|
| Memory chip | Watto | Repair the droid |
| Data disc | R2 | Show the hermit, then send it |
| Signal coil | Jawas | Power the relay |
| Hilt | Hermit | Keepsake and emotional hook |
| Smuggler tip | Hermit | Find Han, find the relay |

## New Landmarks Needed

- [ ] Old Ben's Hut (exterior only)
- [ ] Mos Eisley (built around the existing Cantina)
- [ ] The Relay (an old landing pad with a big dish and mast bolted on). Only effects: the dish turning, a beam, and the patrol shadow.

## Optional Pitches

- [ ] Krayt dragon skeleton: giant ribcage as a signpost on the way to the hut
- [ ] Moisture vaporizer beacons: light up when discovered, double as fast-travel

## Story State

A small `useStoryStore` (Zustand) with a `chapter` number plus flags:
`hasChip`, `chipInstalled`, `hasDisc`, `hasCoil`, `hasHilt`, `metHan`.

Finishing the relay sets `chapter` to 2.

## Easter Eggs (not in the story)

- [ ] Escape Pod: plays the woman's full message from the start
- [ ] Sarlacc Pit: pure danger
- [ ] Tusken Raider Camp: keep-out zone on the way to the hut
- [ ] Crashed TIE Fighter: the scout that chased the pod
- [ ] Jabba's Palace (later): its own landmark, built after the story. The holo-bounty by the Cantina door (checkpoint 7) already hints at Han's debt to Jabba.
- [ ] Podrace finish line: clue unlocked by the level 11 engine
- [ ] Welcome sign, speeder horn, blue milk, blaster burn mark, 404 sign, tumbleweed

## Sample Lines

- **Beru:** "There you are. Eat something first. And if it's broken, your uncle says take it to Watto."
- **Jawas:** "*Utinni!*" (They press something warm and humming into your hands.)
- **Hermit:** "Your aunt keeps her promises, doesn't she. This was waiting for you long before you knew to ask."
- **Han:** "Kid, everything leaving this rock gets read by somebody. Except what goes through my relay."
- **Beru (epilogue):** "There's food on the porch. Whatever you did out there, I'm glad you did it."