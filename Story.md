# Story: A Message in the Sand

## Premise

A droid ran away from the farm overnight. The message hidden inside him is why. The player has to repair him, bring the message to Obi-Wan Kenobi, and find a smuggler who can get it off Tatooine. The smuggler has a broken ship and an angry Hutt to deal with first. The story ends when the Millennium Falcon leaves with the message on board. The player and the landspeeder stay on Tatooine.

## Rules

- The player is never named. NPCs say "kid" or "you" and never talk about "Luke" in third person.
- No interiors, except the two minigames (Watto's Chance Cubes, Jawas Junk Merge). Jabba's Palace is only seen from the gate, and the Falcon stands in an open-air docking bay.
- NPCs stand outside their buildings. Press E to talk: a card with 1-2 lines of text.
- R2 stays where he is found. He does not ride along.
- Gates are soft: after a few failed attempts, the NPC takes pity and gives the item.
- One objective line is always shown at the top of the screen.
- Story targets (hut, docking bay, palace, lost cargo) appear on the minimap once unlocked.
- No paper props. Paper is very rare in canon, so use holograms, food, lights and objects instead.

## Checkpoints

### Act 1: The Runaway

- [ ] **1. Lars Homestead** (start)
  - Beru stands outside the door. The droid your uncle bought is gone and he'll be furious. She mentions that anything broken goes to Watto in Mos Espa.
  - Objective: *Find the runaway droid.*
- [ ] **2. R2 Unit** (stuck in the dunes)
  - Press E: the droid sparks and can't play anything. His memory chip is cracked.
  - Objective: *Find a new memory chip. Try Watto in Mos Espa.*
- [ ] **3. Watto, Mos Espa** (item: memory chip)
  - Play Watto's Chance Cubes. Guess 3 colors correctly in a row and he hands over the chip.
  - Objective: *Bring the chip back to the droid.*
- [ ] **4. R2 Unit again** (item: data disc)
  - Install the chip. R2 plays a recording of Leia: "Help me, Obi-Wan Kenobi. You're my only hope." Then he ejects a data disc.
  - Objective: *Find Obi-Wan's hut and ask for help.* (The hut appears on the minimap.)

### Act 2: A Ship and a Pilot

- [ ] **5. Obi-Wan's Hut** (knowledge: where to find a smuggler)
  - Obi-Wan waits outside. He recognizes the voice on the disc and goes quiet. The disc has to be smuggled off Tatooine, because the Empire checks every official ship and signal. He is too well known to carry it himself, so the player has to find a smuggler in Mos Eisley.
  - Objective: *Find a smuggler in Mos Eisley.*
- [ ] **6. Han Solo, Mos Eisley**
  - Han stands outside the Cantina while the band plays (Chewie optional beside him). He'll take the disc, no questions asked, but the Falcon's intake vent is broken. He needs a new one, and maybe the Jawas want to trade.
  - Objective: *Get an intake vent from the Jawas.*
- [ ] **7. Jawa Sandcrawler** (item: intake vent)
  - Play Jawas Junk Merge and reach level 7 (Intake vent). The Jawas trade it, and it goes into the inventory.
  - Bonus: reach level 11 (Complete podracer engine) for a permanent speeder boost.
  - Objective: *Bring the intake vent to Han in Mos Eisley.*
- [ ] **8. Han again, Mos Eisley**
  - Hand over the vent. Han starts repairing the Falcon in the docking bay, but says he can't leave yet. He once dumped a shipment that belonged to Jabba, and Jabba's hunters will stop the ship before it's off the ground. He can't show his face there, but nobody at the palace knows the player.
  - Objective: *Settle Han's business at Jabba's Palace.* (The palace appears on the minimap.)

### Act 3: Off the Planet

- [ ] **9. Jabba's Palace** (quest: Han's business)
  - **9a. The gate.** The droid eye in the gate pops out and scans the player. Bib Fortuna steps outside: Jabba will let Solo leave if he gets his lost cargo back. It was dumped from the air near the Sarlacc Pit.
    - Objective: *Find Jabba's lost cargo near the Sarlacc Pit (0/3).*
  - **9b. The lost cargo.** Three crates lie half buried around the pit, each with a blinking light. Press E at each one to load it onto the speeder.
    - Objective after the third crate: *Bring the cargo back to Jabba's Palace.*
  - **9c. The deal.** Bib Fortuna takes the crates. A deep Hutt laugh rolls out from behind the gate. Han isn't forgiven, but he gets more time and the hunters are called off. The holo-bounty by the Cantina goes dark.
    - Objective: *Return to Han in Mos Eisley.*
- [ ] **10. The Falcon, Mos Eisley** (finale)
  - The Falcon is repaired and its engines are humming. Han is already on board. Press E at the ramp to hand over the data disc.
  - The ramp closes, dust blows across the docking bay, and the Falcon lifts off, turns and shoots into the sky. Show "Story complete".
  - Free roam continues. If you drive back to the Homestead, the porch light is on and Beru waits outside with a plate of food.

## Items and Knowledge

| Got | From | Used for |
|---|---|---|
| Memory chip | Watto | Repair the droid |
| Data disc | R2 | Show Obi-Wan, then hand over to Han |
| Smuggler tip | Obi-Wan | Find Han in Mos Eisley |
| Intake vent | Jawas | Repair the Falcon |
| Jabba's cargo (3 crates) | Around the Sarlacc Pit | Buy Han more time |

Items leave the inventory when they are used or handed over.

## New Landmarks Needed

- [ ] Obi-Wan's Hut (exterior only)
- [ ] Mos Eisley (built around the existing Cantina), with an open-air docking bay and the Millennium Falcon
- [ ] Jabba's Palace (exterior only: the gate, the droid eye and the towers behind it)
- [ ] Jabba's lost cargo: 3 crates around the existing Sarlacc Pit

## Optional Pitches

- [ ] Krayt dragon skeleton: giant ribcage as a signpost on the way to the hut
- [ ] Moisture vaporizer beacons: light up when discovered, double as fast-travel
- [ ] Extra business at Jabba's Palace, if the main quest feels too short:
  - Rancor snack: the rancor is hungry, so bring something from the Jawas
  - Double or nothing: one Chance Cube throw against Bib Fortuna for the last crate
  - Tracker sweep: find and remove the tracker a bounty hunter hid in the docking bay

## Story State

A small `useStoryStore` (Zustand) with a `chapter` number, the current `step`, plus flags:
`hasChip`, `chipInstalled`, `hasDisc`, `metHan`, `hasVent`, `ventDelivered`, `cargoFound` (which of the 3 crates), `jabbaSettled`.

The Falcon leaving sets `chapter` to 2.

## Easter Eggs (not in the story)

- [ ] Escape Pod: plays a garbled piece of Leia's message, without names, so it doesn't spoil checkpoint 4
- [ ] Sarlacc Pit: pure danger (and the place where Jabba's cargo landed)
- [ ] Tusken Raider Camp: keep-out zone on the way to the hut
- [ ] Crashed TIE Fighter: the scout that chased the pod
- [ ] Holo-bounty by the Cantina door: shows Han's debt to Jabba, goes dark after checkpoint 9
- [ ] Podrace finish line: clue unlocked by the level 11 engine
- [ ] Welcome sign, speeder horn, blue milk, blaster burn mark, 404 sign, tumbleweed

## Sample Lines

- **Beru:** "There you are. The droid your uncle bought ran off overnight. If anything's broken, he says take it to Watto in Mos Espa."
- **Leia (recording):** "Help me, Obi-Wan Kenobi. You're my only hope."
- **Obi-Wan:** "Now that's a voice I hoped I'd never hear in trouble. This disc must leave Tatooine, and not on any ship the Empire can search."
- **Obi-Wan (tip):** "Go to Mos Eisley and find a smuggler. Be careful who you ask."
- **Han:** "Get a disc off this rock, no questions asked? Easy. Except my intake vent is shot. Try the Jawas, they'll trade anything."
- **Jawas:** "*Utinni!*" (They drag an intake vent across the sand and look very proud of it.)
- **Han (repairing):** "That'll fit. One more thing, kid: I can't leave while Jabba's got hunters on me. He doesn't know your face."
- **Bib Fortuna:** "Solo sends a child? Jabba wants the cargo he dropped by the Sarlacc. All three crates."
- **Bib Fortuna (deal):** "The mighty Jabba is amused. Solo has more time. Not much."
- **Han (finale):** "She's fixed, and nobody's shooting at me. Hand me the disc, kid. I'll take it from here."
- **Beru (epilogue):** "There's food on the porch. Whatever you did out there, I'm glad you did it."
