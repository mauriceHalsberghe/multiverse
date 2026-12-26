# Implementation Roadmap: Storyline Features

This roadmap breaks down how to implement the storyline described in `Story.md` inside the existing React Three Fiber + Rapier + Zustand codebase.

---

## 0. Current Codebase Snapshot (Where Things Live Today)

Before adding story features, note the existing structure and world coordinates:

- **App & Canvas**: `src/App.tsx`, `src/scene/Experience.tsx`
- **Vehicle & Camera**:
  - `src/scene/vehicle/Landspeeder.tsx` (spawns at `[4, 3, 0]`, exposes `vehiclePosition` ref and `playerBody` Rapier ref)
  - `src/scene/vehicle/useVehicleDrive.ts` (`ACCELERATION = 80`, `MAX_SPEED = 130`)
  - `src/scene/vehicle/useBoostGlow.ts` (controls `Boost_center`, `Boost_left`, `Boost_right` mesh opacity)
- **Existing Story-Relevant POIs & Props**:
  - `src/scene/pois/homestead/Homestead.tsx` & `House.tsx` (around `[-10, -1.9, 50]`)
  - `src/scene/props/R2Unit.tsx` (at `[-80, 1.75, -100]`, currently plays `Rotate_head` animation + `R2D2.mp3` and shows a `PoiLabel` on sensor enter)
  - `src/scene/pois/mos-espa/MosEspa.tsx` (`[135, -0.6, -150]`) & `Watto.tsx` (handles `E` key + `isWattoNearby` to launch `'wattos-chance-cubes'` mode)
  - `src/scene/pois/jawa-camp/JawaCamp.tsx` (`[-140, 0, 180]`) & `JawaInteraction.tsx` (handles `E` key + `isJawaNearby` to launch `'jawas-junk-merge'` mode)
  - `src/scene/pois/cantina/Cantina.tsx` (`[-240, 1, -80]`)
  - `src/scene/pois/sarlacc-pit/SarlaccPit.tsx` (`[162, -5.5, 162]`)
  - `src/scene/props/EscapePod.tsx` (`[-25, -1, -200]`)
- **Existing Stores & UI**:
  - `src/store/useGameStore.ts` (`gameMode: 'explore' | 'wattos-chance-cubes' | 'jawas-junk-merge'`, `started`, `controlsOpen`)
  - `src/store/useUIStore.ts` (`isWattoNearby`, `isJawaNearby`, `isGraffitiNearby`, `isMobile`)
  - `src/store/useWattosChanceCubesStore.ts` (tracks `streak`, `bestStreak`, `lastWon`, `showResult`)
  - `src/store/useJawasJunkMergeStore.ts` (tracks `highestLevel`, `phase`, `score`, `bestScore`)
  - `src/ui/JoyStick.tsx` (mobile action buttons)
  - `src/assets/hilt.png` (used by the lightsaber in `src/ui/Loader.tsx`, not part of the story)
  - `public/models/vaporizer.glb` (already present in public models)
- **Expo mode**: `VITE_EXPO === 'true'` (see `src/ui/ControlsOverlay.tsx`) — every visitor must start fresh, which affects story persistence (see Step 1.1).
- **Missing assets (biggest scope risk)**: there are **no models yet** for Obi-Wan, his hut, Han, Chewie, the Millennium Falcon, the Mos Eisley buildings and docking bay, Jabba's Palace or Bib Fortuna. Beru already uses the placeholder `humanoid.glb`; do the same for the other characters. Plan placeholder meshes from day one and swap `.glb`s in later, so the story loop can be tested end-to-end before the art is done. The Falcon and the palace gate matter most, because the finale and Act 3 depend on them.
- **Already built, but based on the old story** (change these first):
  - `useStoryStore.ts`: steps `'get_coil'` and `'go_relay'`, `hasCoil`, `grantCoil()`, `hasHilt`, `grantHiltAndTip()`, the `hiltImage` import, the objective texts, and the guards in `meetHan()` (now requires `hasHilt`, should check `step === 'find_han'`) and `incrementJawaLosses()`
  - `R2Unit.tsx`: the disc message and recap line about the weak signal and the coil
  - `InventoryHUD.tsx`: the Signal Coil and Hilt entries (keep `hilt.png` itself, the loader uses it)

---

## Phase 1: Core Story State, Interaction Framework & HUD

Build the shared state and UI layer first so every NPC, minigame, and landmark plugs into one consistent system.

### Step 1.1 — Create `src/store/useStoryStore.ts`
Create a persisted Zustand store (matching `useWattosChanceCubesStore.ts` / `useJawasJunkMergeStore.ts` patterns) to track progression:

- **Core state**:
  - `chapter: number` (starts at `1`; set to `2` after the Falcon leaves)
  - `step: StoryStep`, in this order — makes objective text and NPC dialogue lookup deterministic instead of checking a pile of booleans everywhere:

    | Step | Objective |
    |---|---|
    | `'talk_beru'` | Talk to Aunt Beru at the Homestead |
    | `'find_r2'` | Find the runaway droid |
    | `'get_chip'` | Obtain a memory chip from Watto in Mos Espa |
    | `'return_r2'` | Bring the chip back to the droid |
    | `'visit_ben'` | Find Obi-Wan's hut and ask for help |
    | `'find_han'` | Find a smuggler in Mos Eisley |
    | `'get_vent'` | Get an intake vent from the Jawas |
    | `'return_vent'` | Bring the intake vent to Han in Mos Eisley |
    | `'visit_jabba'` | Settle Han's business at Jabba's Palace |
    | `'find_cargo'` | Find Jabba's lost cargo near the Sarlacc Pit (0/3) |
    | `'return_cargo'` | Bring the cargo back to Jabba's Palace |
    | `'board_falcon'` | Return to Han in Mos Eisley |
    | `'epilogue'` | Story complete |

  - **Flags from `Story.md`**:
    - `hasChip: boolean`
    - `chipInstalled: boolean`
    - `hasDisc: boolean`
    - `metHan: boolean`
    - `hasVent: boolean`
    - `ventDelivered: boolean`
    - `cargoFound: string[]` (ids of the collected crates, max 3)
    - `jabbaSettled: boolean`
    - `hasSpeederBoost: boolean` (unlocked via Jawas Junk Merge level 11 bonus)
  - **Soft-gate counters** (Rule: *"after a few failed attempts, the NPC takes pity and gives the item"*):
    - `wattoLosses: number` (incremented on Watto's Chance Cubes loss; grant `hasChip` at e.g. 3–5 losses if not already owned)
    - `jawaLosses: number` (incremented on Jawas Junk Merge game over below level 7; grant `hasVent` at e.g. 2–3 failed runs if not already owned)
  - **Dialogue & notification UI state** (or keep transient UI state in `useUIStore.ts`):
    - `activeDialogue: { speaker: string; lines: string[]; image?: string; onClose?: () => void } | null`
    - `itemToast: { title: string; image?: string } | null`
- **Actions**:
  - `advanceTo(step)`, `grantChip()`, `installChip()`, `ejectDisc()`, `meetHan()`, `grantVent()`, `deliverVent()`, `collectCargo(id)`, `settleJabba()`, `handOverDisc()`, `completeChapter1()`, `unlockSpeederBoost()`, `incrementWattoLosses()`, `incrementJawaLosses()`, `resetStory()` (for testing/replay).
- **Derived selector / helper**:
  - `getObjectiveText(state)` returning the single objective line for the top HUD (e.g. *"Talk to Beru at the Homestead"* -> *"Find the runaway droid"* -> *"Find a new memory chip. Try Watto in Mos Espa."* -> ...).
  - `isStepAtLeast(step)` using a fixed `STEP_ORDER` array, so components can ask "has the player reached X yet?" without long `||` chains.
- **Out-of-order rule (important)**: Watto and the Jawas are playable from the very start. Story rewards are **only** granted when the player is on the matching step:
  - Chip only when `step === 'get_chip'` (after inspecting the broken R2).
  - Intake vent only when `step === 'get_vent'` (after Han asked for it).
  - Cargo crates only when `step === 'find_cargo'` (after the talk at Jabba's gate).
  - Loss counters (`wattoLosses`, `jawaLosses`) also only count on those steps.
  - Otherwise a player who plays Jawas Junk Merge first would get the vent before the chip and the objective line would break. Before the step, the minigames are just free play.
- **Each `grant*()` action sets the next `step` itself.** Don't advance the step from a UI button such as "Exit": a player who leaves the minigame some other way would get stuck.
- **Persistence & expo mode**:
  - Persist with `zustand/middleware` `persist` (name e.g. `'story'`), but **skip persistence (or reset on start) when `VITE_EXPO === 'true'`**, so the next expo visitor doesn't start halfway through Act 2.
  - **Migrate old saves**: the steps `'get_coil'` and `'go_relay'` no longer exist. Add a `version` and `migrate` to `persist` that resets the story when a saved step isn't in `STEP_ORDER`. Otherwise an old save has no objective text and can't continue.
  - Outside expo mode, add a "New game / Reset story" option on `StartScreen.tsx` when a saved story exists.
  - `hasSpeederBoost` can stay persisted outside expo mode.

### Step 1.2 — Unify `E` / Mobile Prompt Interactions in `src/store/useUIStore.ts` & `src/ui/JoyStick.tsx`
Right now `Watto.tsx`, `JawaInteraction.tsx`, and `Graffiti.tsx` each wire their own `keydown` listener, and `JoyStick.tsx` only renders Spray and Gamble buttons (Jawa's mobile button isn't even in `JoyStick.tsx` yet).

1. Add a generic active interaction slot to `src/store/useUIStore.ts`:
   - `activeInteract: { id: string; labelDesktop: string; labelMobile: string; action: () => void } | null`
   - `setActiveInteract(...)` and `clearActiveInteract(id)` (prevents stale clears when overlapping colliders).
2. Create a reusable hook `src/utils/useInteractKey.ts` (or put a single global `E` key listener in `App.tsx` / `Experience.tsx`) that invokes `useUIStore.getState().activeInteract?.action()` when `gameMode === 'explore'`, `started === true`, and `!controlsOpen`.
3. Update `src/ui/JoyStick.tsx` to render a single contextual `.ui__button` whenever `activeInteract` is non-null (using `activeInteract.labelMobile`).
4. Keep `PoiLabel.tsx` showing the `Press E to ...` prompt in 3D space above the active NPC/object.
5. Migrate the existing `Watto.tsx`, `JawaInteraction.tsx` and `Graffiti.tsx` `keydown` listeners to this system, so a single E press can never fire two actions (e.g. Graffiti + an NPC when colliders overlap).
6. **E-key conflicts to guard against**:
   - `useJawasJunkMergeInput.ts` uses `KeyE` to drop pieces, so the global handler must ignore E unless `gameMode === 'explore'`, and also while `useTransitionStore` is active (otherwise the E press that opens Jawas Junk Merge can also count during the transition).
   - The E press that **opens** a dialogue card must not also **close** it on the same press. Ignore `event.repeat`, and only accept a close after the card has been open for ~150 ms (or handle open and close in one handler with a single branch).
   - While a dialogue is open, E closes or advances the card instead of re-triggering `activeInteract`.

### Step 1.3 — Build the Story HUD Components
Add styles in `src/styles/story.css` and import it in `src/styles/index.css`. Mount these in `src/App.tsx` (visible when `started && gameMode === 'explore'`):

1. **Objective Banner (`src/ui/ObjectiveHUD.tsx`)**:
   - Fixed at the top center of the screen (`pointer-events: none`).
   - Always displays one concise objective line from `useStoryStore` (Rule: *"One objective line is always shown at the top of the screen"*).
   - Never displays the player's name (Rule: *"The player is never named"*).
2. **NPC Dialogue Card (`src/ui/DialogueCard.tsx`)**:
   - Rule: *"NPCs stand outside their buildings. Press E to talk: a card with 1-2 lines of text."*
   - Renders speaker name (e.g., `Beru`, `R2 Unit`, `Watto`, `Jawas`, `Leia (recording)`, `Obi-Wan`, `Han`, `Bib Fortuna`), 1–2 lines of text, and a `Continue [E]` / tap button to dismiss. No item/hologram thumbnail for now (the `image` field on `activeDialogue` stays unused).
   - While `activeDialogue` is open, pause vehicle throttle/steering in `src/scene/vehicle/useVehicleDrive.ts` (similar to the `gameMode !== 'explore'` check) so the player doesn't accidentally drive away mid-sentence, and let `E` / `Space` / `Enter` / click close the card cleanly.
3. **Item Strip or Toast (`src/ui/InventoryHUD.tsx`)**:
   - Minimal corner badge strip or brief toast showing collected story items (Memory Chip, Data Disc, Intake Vent, Jabba's Cargo) so the player always has tangible feedback without needing text-heavy menus or paper props. Used items disappear again.
4. **Debug Shortcuts (`src/ui/DebugUI.tsx`)** — *skipped for now.* Not needed yet. Later, under `VITE_DEBUG === 'true'`, it could get buttons to jump to any story step, grant items, or reset `useStoryStore`.

---

## Phase 2: Minimap & World Landmark Registry

Rule: *"Story targets (hut, docking bay, palace, lost cargo) appear on the minimap once unlocked."*

### Step 2.1 — Create a Central World Coordinates Registry (`src/utils/landmarks.ts`)
Right now positions are hardcoded inside individual components (`Homestead` at `[-10, -1.9, 50]`, `R2Unit` at `[-80, 1.75, -100]`, `MosEspa` at `[135, -0.6, -150]`, `JawaCamp` at `[-140, 0, 180]`, `Cantina` at `[-240, 1, -80]`, `SarlaccPit` at `[162, -5.5, 162]`, `EscapePod` at `[-25, -1, -200]`).

1. Export a typed `LANDMARKS` map from `src/utils/landmarks.ts` holding `[x, y, z]`, display label, type (`'poi' | 'story' | 'vaporizer'`), and unlock condition.
2. Refactor existing POIs to import their `POSITION` from `landmarks.ts` so the 3D scene and minimap never drift out of sync.
3. Pick open coordinates for the new landmarks (checking against `Desert.tsx` / `Wall.tsx` bounds):
   - **Obi-Wan's Hut**: e.g. `[20, 0, 210]`, away from the Homestead, the Jawas and the Sarlacc Pit.
   - **Jabba's Palace**: e.g. `[220, 0, 20]`, on the same side as the Sarlacc Pit so the cargo quest isn't a trip across the whole map.
   - **Docking bay (Mos Eisley)**: next to the Cantina (`[-240, 1, -80]`), on the side facing the middle of the map.
   - These are suggestions based on the free space between existing landmarks. Verify terrain height in `desert_floor.glb` first using `OrbitControls` / debug mode!

### Step 2.2 — Build the Minimap (`src/ui/Minimap.tsx` + `src/styles/minimap.css`)
- Render a lightweight HTML/SVG radar in a corner (e.g., bottom-right on desktop, top-right on mobile so it doesn't collide with `JoyStick.tsx`).
- Read `vehiclePosition` (and speeder heading/yaw if desired) via a `requestAnimationFrame` loop or throttled React state (e.g. 15–20 Hz, or direct DOM transform via `ref` to avoid React re-renders every frame!).
- **What it displays**:
  - Player dot/arrow at center (or within the desert bounds).
  - Static known landmarks (Homestead, Mos Espa, Jawa Sandcrawler, Cantina — subtle icons/dots).
  - **Unlocked story targets** highlighted with a pulsing beacon ring:
    - *R2 Unit*: show a ping once `step === 'find_r2'` (R2 sits at `[-80, -100]`, far from the Homestead, and has no other signposting). Also show it again during `'return_r2'`. Without this, "Find the runaway droid" is a blind search.
    - *Watto / Jawas*: highlight the current target while on `'get_chip'` / `'get_vent'`.
    - *Obi-Wan's Hut*: hidden until `step` is at least `'visit_ben'` (R2 has given the disc). It isn't enough to check `hasDisc`, because the disc is handed over at the end.
    - *Mos Eisley*: highlighted during `'find_han'`, `'return_vent'` and `'board_falcon'`.
    - *Jabba's Palace*: hidden until `ventDelivered === true`, highlighted during `'visit_jabba'` and `'return_cargo'`.
    - *Jabba's cargo*: a ping for each crate that hasn't been found yet, only during `'find_cargo'`.
  - Optional: discovered Moisture Vaporizer beacons (Phase 8).

---

## Phase 3: Reusable NPC Component & Act 1 (The Runaway)

### Step 3.1 — Create a Reusable `StoryNPC` Component (`src/scene/pois/StoryNPC.tsx`)
Because Rule #2 & #3 state *"No interiors, except the two minigames"* and *"NPCs stand outside their buildings. Press E to talk: a card with 1-2 lines of text"*, build a reusable wrapper:
- Props: `id`, `name`, `position`, `rotation`, `modelPath` (or placeholder mesh while 3D models are being made), `colliderRadius` (e.g. `12–18`), `promptText`, `visible` (boolean), `onInteract: () => void`, optional `children` (for props like Beru's plate of food or hologram).
- Inside: `RigidBody type="fixed"`, body collider + `BallCollider sensor` checking `isPlayer(payload)`, `PoiLabel` when nearby, and registers with `useUIStore.activeInteract`.

### Step 3.2 — Checkpoint 1: Lars Homestead & Beru
- **Files**: `src/scene/pois/homestead/Homestead.tsx`, `src/scene/pois/homestead/House.tsx`, new `src/scene/pois/homestead/Beru.tsx` (using `StoryNPC`).
- **Behavior**:
  - Place Beru outside `House.tsx` (near the front entrance/courtyard, clear of existing `Barrel`/`Crate` colliders).
  - **At `chapter === 1`**:
    - Before talking to her (`step === 'talk_beru'`): Pressing `E` opens `DialogueCard` with Beru's Act 1 lines (e.g. *"There you are. The droid your uncle bought ran off overnight — and if anything's broken, he says take it to Watto in Mos Espa."*). Closing dialogue advances `step` to `'find_r2'`.
    - If talked to again before finishing the story: short reminder line pointing to the runaway droid / Watto.
  - **During Epilogue (`chapter === 2`)**: covered in Phase 7.

### Step 3.3 — Checkpoint 2: R2 Unit (Dunes)
- **Files**: `src/scene/props/R2Unit.tsx`.
- **Behavior**:
  - Currently `R2Unit.tsx` triggers on `onIntersectionEnter` without `E`. Keep the `Rotate_head` animation and `R2D2.mp3` beep on proximity enter, **and** add `Press E to inspect droid` via `useUIStore.activeInteract`.
  - **Replace the current label** *"These are not the droids you're looking for..."*: it now contradicts the story (this *is* the droid you're looking for). Keep the joke only once the story is done (`chapter === 2`), or move it to an easter egg.
  - Before `step === 'find_r2'` (player hasn't talked to Beru yet), R2 still beeps, but there is no `E` prompt. Don't skip Act 1.
  - **First encounter (`step === 'find_r2'`)**:
    - Pressing `E` plays `r2d2_sparks.mp3` and opens `DialogueCard`:
      - *"The droid's memory chip is cracked. Watto in Mos Espa might have a new one."*
    - No message yet: Leia's recording is saved for the moment the new chip is in (Checkpoint 4).
    - Advances `step` to `'get_chip'` (Objective: *"Find a new memory chip. Try Watto in Mos Espa."*).
  - **Return encounter (`hasChip && !chipInstalled`)**: Covered in Phase 4 (Checkpoint 4).
  - **After chip installed (`chipInstalled`)**: Re-interacting replays Leia's line.
  - Rule check: *R2 stays where he is found. He does not ride along.*

---

## Phase 4: Repairing the Droid (Watto's Chance Cubes & R2 Return)

### Step 4.1 — Checkpoint 3: Watto's Chance Cubes (Memory Chip)
- **Files**: `src/store/useWattosChanceCubesStore.ts`, `src/ui/WattosChanceCubesUI.tsx`, `src/ui/WattosChanceCubesResult.tsx`, `src/scene/pois/mos-espa/Watto.tsx`, `src/scene/minigame/wattos-chance-cubes/WattoVoice.tsx`.
- **What to change**:
  0. **Intro card**: when `step === 'get_chip'`, pressing E at Watto first shows a 1-line `DialogueCard` (*"A memory chip? Win three on the cube and it's yours."*), then starts the minigame on close. That way the player knows the goal before the transition.
  1. **Win condition in `useWattosChanceCubesStore.ts`**:
     - `Story.md`: *"Guess 3 colors correctly and he hands over the chip."*
     - **Decision: 3 in a row** (`nextStreak >= 3`). It reuses the existing `streak`, matches the existing streak UI, and the soft gate covers unlucky players. (It's a 50/50 red/blue cube, so 3 in a row is ~12.5% per attempt. Most players will get the pity grant, which is fine for a story beat. Switch to "3 total correct" if playtests feel too grindy.)
     - Only when `useStoryStore.getState().step === 'get_chip'` (see the out-of-order rule in Step 1.1).
     - Call `useStoryStore.getState().grantChip()` (sets `hasChip` **and** `step = 'return_r2'` in one action).
  2. **Soft Gate in `useWattosChanceCubesStore.ts`**:
     - When `won === false` and `step === 'get_chip'`, call `useStoryStore.getState().incrementWattoLosses()`.
     - If `wattoLosses >= 4` (tunable threshold), trigger Watto's pity grant: `grantChip()`, and show a custom pity banner in `WattosChanceCubesResult.tsx` (*"Bah! Take the old chip and get out of my shop, kid!"*).
     - Note: `WattosChanceCubesResult` already blocks re-rolling after a loss (`roll` returns early when `showResult && lastWon === false`), so the pity banner should replace that loss screen, not stack on top of it.
  3. **UI Feedback in `WattosChanceCubesUI.tsx` & `WattosChanceCubesResult.tsx`**:
     - Show a subtle goal indicator while `!hasChip` (e.g. `Goal: 3 correct guesses` or 3 chip pips).
     - When the chip is won (or gifted via pity), show a clear `"Memory Chip Acquired!"` modal with an `Exit` button that closes the minigame (`requestClose`). The step was already set to `'return_r2'` by `grantChip()` (Objective: *"Bring the chip back to the droid."*).
  4. **Post-chip Watto**: You can still replay Watto's Chance Cubes for fun/high streak, with `Watto.tsx` still accessible.

### Step 4.2 — Checkpoint 4: R2 Unit Again (Leia's Recording & Data Disc)
- **Files**: `src/scene/props/R2Unit.tsx`, `src/store/useStoryStore.ts`
- **Already built**: the install prompt, `r2d2_insert.mp3`, `installChip()` (chip leaves the inventory), the dialogue card, and `ejectDisc()` when the card closes.
- **What to change**:
  1. **Play the recording**: after the insert sound, R2 plays Leia's message. The dialogue card shows the line while the audio plays: *"Help me, Obi-Wan Kenobi. You're my only hope."* Use speaker `Leia (recording)`.
     - `src/audio/r2d2_hologram.mp3` is already in the project but not used yet. Check whether it's meant for this moment.
     - `activeDialogue.audio` already plays a voice clip with the card, so no new audio code is needed.
  2. **Optional hologram**: a small blue, flickering, transparent figure or cone in front of R2 while the card is open.
  3. **Replace the old text** in `showDiscMessage()`: the weak signal and the booster coil are gone from the story.
  4. **`ejectDisc()` goes to `'visit_ben'`** instead of `'get_coil'`. Objective: *"Find Obi-Wan's hut and ask for help."*
  5. **Recap line** when pressing E at R2 later: replay Leia's line, and drop the signal coil hint.
  6. Obi-Wan's Hut unlocks on `Minimap.tsx` as soon as `hasDisc` is true.

---

## Phase 5: Act 2 — A Ship and a Pilot

New landmarks in this phase: **Obi-Wan's Hut** and **Mos Eisley** (around the Cantina, with the docking bay).

### Step 5.1 — Checkpoint 5: Obi-Wan's Hut (`src/scene/pois/bens-hut/`)
- **New files**:
  - `src/scene/pois/bens-hut/BensHut.tsx`
  - `src/scene/pois/bens-hut/ObiWan.tsx` (using `StoryNPC`)
  - Optional 3D models `public/models/bens_hut.glb` + `public/models/obi_wan.glb` (start with a modified `house.glb` and `humanoid.glb`, then swap `.glb` models in).
- **Rules & details**:
  - Exterior only (no interior).
  - Add physics colliders (`RigidBody type="fixed"`), `configureShadows`, and `PoiLabel` (`"Obi-Wan's Hut"`).
  - Mount `<BensHut />` inside `src/scene/Experience.tsx`.
- **Interaction logic (`ObiWan.tsx`)**:
  - Before you have the disc (`!hasDisc`): a cryptic greeting that doesn't give his name away (*"You're far from the farm, kid. These dunes aren't safe after dark."*).
  - When `step === 'visit_ben'`, pressing `E` opens two cards after each other (max 2 lines per card):
    - *"Now that's a voice I hoped I'd never hear in trouble. This disc must leave Tatooine, and not on any ship the Empire can search."*
    - *"Go to Mos Eisley and find a smuggler. Be careful who you ask."*
  - Closing the second card calls `advanceTo('find_han')`. Obi-Wan gives no item, only the tip.
  - The disc stays in the inventory: the player still has to bring it to Han.
  - Objective becomes *"Find a smuggler in Mos Eisley."*

### Step 5.2 — Checkpoint 6: Han Solo in Mos Eisley
- **Files**:
  - New `src/scene/pois/mos-eisley/MosEisley.tsx` (or expand `src/scene/pois/cantina/Cantina.tsx`)
  - New `src/scene/pois/mos-eisley/DockingBay.tsx` (open-air bay with low walls) and `Falcon.tsx` (parked ship)
  - New `src/scene/pois/cantina/Han.tsx` (using `StoryNPC`, optional Chewie mesh beside him)
  - New `src/scene/pois/cantina/HoloBounty.tsx` (a small glowing holo-projector prop outside the Cantina door — **no paper wanted poster** per the "no paper props" rule!)
- **World building**:
  - Reuse existing `House1.tsx`–`House4.tsx` / `Cafe.tsx` patterns or new Mos Eisley building `.glb`s around `Cantina` (`[-240, 1, -80]`) with barrels, crates, and a `PoiLabel` for `"Mos Eisley"`. Keep clear driving lanes to the Cantina entrance, the docking bay and `Graffiti`.
  - The Cantina sits close to the edge of the map (`x = -240`), so place the docking bay on the inner side and check that the Falcon fits.
  - The bay has no roof, so the Falcon can take off in the finale (Step 6.3).
- **Interaction logic**:
  - **Holo-bounty prop** by the Cantina door: Press `E` (or proximity label) to inspect a flickering holo-bounty with Han's debt to Jabba. This hints at Act 3.
  - **Han (`Han.tsx`)**:
    - Before Obi-Wan's tip (`step` earlier than `'find_han'`): Han brushes you off (*"Scram, kid. Unless you're hiring a pilot with no questions asked, keep walking."*).
    - When `step === 'find_han'`: *"Get a disc off this rock, no questions asked? Easy. Except my intake vent is shot. Try the Jawas, they'll trade anything."* Closing calls `meetHan()` (`metHan = true`, `step = 'get_vent'`).
    - When `step === 'get_vent'`: a short reminder about the intake vent.
  - Objective becomes *"Get an intake vent from the Jawas."*

### Step 5.3 — Checkpoint 7: Jawa Sandcrawler & Jawas Junk Merge (Intake Vent + Speeder Boost)
- **Files**: `src/store/useJawasJunkMergeStore.ts`, `src/ui/JawasJunkMergeUI.tsx`, `src/ui/JawasJunkMergeResult.tsx`, `src/scene/pois/jawa-camp/JawaInteraction.tsx`, `src/scene/vehicle/useVehicleDrive.ts`, `src/ui/InventoryHUD.tsx`.
- **Note on existing labels**: Level 7 is called *"Intake vent"* in `JawasJunkMergeUI.tsx` and `Progress.md`, so the story item and the merge piece are the same thing. `level_7.glb` can be used to render the inventory image. Level 11 is `"Podracer Engine"`.
- **What to change**:
  0. **Intro card**: when `step === 'get_vent'`, pressing E at the Jawas first shows *"Utinni!"* plus a 1-line goal (*"Merge scrap until you've built an intake vent."*), then starts Jawas Junk Merge.
  1. **Level 7 Reward (`hasVent`) in `useJawasJunkMergeStore.ts`**:
     - Inside `mergePieces`, when `nextLevel >= 7` and `useStoryStore.getState().step === 'get_vent'` (see the out-of-order rule in Step 1.1):
       - Call `useStoryStore.getState().grantVent()` (`hasVent = true`, `step = 'return_vent'`).
       - Set a flag `ventUnlockedThisRun: true` in `useJawasJunkMergeStore` (reset on `restart()`) so `JawasJunkMergeUI.tsx` shows an in-game banner (*"Intake Vent earned! You can keep playing or exit."*).
     - `nextLevel` is `null` when two level 11 pieces merge, so check for that first.
  2. **Goal indicator**: highlight the intake vent in the evolution list in `JawasJunkMergeUI.tsx` while `step === 'get_vent'`.
  3. **Soft Gate in `useJawasJunkMergeStore.ts` / `JawasJunkMergeResult.tsx`**:
     - In `endGame`, if `step === 'get_vent'`, call `useStoryStore.getState().incrementJawaLosses()`. The guard inside that action still checks for `'get_coil'`, so update it.
     - Also count a run when the player exits via `requestClose` mid-game on that step. Otherwise someone who keeps quitting instead of reaching game over never gets the pity vent. Don't count an exit without any dropped pieces.
     - Once `jawaLosses >= 3`, grant `hasVent` via pity: *"Utinni! The Jawas take pity on you and trade a dented intake vent anyway."*
     - Level 7 is harder than the level 6 from the first plan. Playtest it, and lower the pity threshold to 2 if it takes too long.
  4. **Level 11 Bonus (`hasSpeederBoost`)**:
     - Inside `mergePieces`, when `nextLevel === 11`:
       - Call `useStoryStore.getState().unlockSpeederBoost()`.
       - Show a `"Podracer Boost Unlocked!"` toast in `JawasJunkMergeUI.tsx`.
     - In `src/scene/vehicle/useVehicleDrive.ts`:
       - Read `useStoryStore.getState().hasSpeederBoost` inside `useBeforePhysicsStep`. When `true`, increase `ACCELERATION` (e.g. `80 -> 115`) and `MAX_SPEED` (e.g. `130 -> 175`), and optionally intensify `useBoostGlow.ts` emissive intensity.
  5. **Inventory & Objective Update**:
     - Replace the Signal Coil in `InventoryHUD.tsx` with the Intake Vent (new image, e.g. `src/assets/inventory/intake_vent.webp`).
     - Objective becomes *"Bring the intake vent to Han in Mos Eisley."*

### Step 5.4 — Checkpoint 8: Handing Over the Vent
- **Files**: `src/scene/pois/cantina/Han.tsx`, `src/scene/pois/mos-eisley/Falcon.tsx`
- **Behavior**:
  - When `step === 'return_vent'`, the prompt at Han becomes `Press E to give the intake vent`.
  - Dialogue: *"That'll fit. One more thing, kid: I can't leave while Jabba's got hunters on me. He doesn't know your face."*
  - Closing calls `deliverVent()` (`hasVent = false`, `ventDelivered = true`, `step = 'visit_jabba'`).
  - From then on Han stands next to the Falcon in the docking bay instead of at the Cantina. Show the repair with sparks, a work light and an open panel (Chewie optional).
  - Talking to Han during the Jabba quest gives a reminder (*"Still patching her up. How's it going with the slug?"*).
  - Jabba's Palace unlocks on `Minimap.tsx`. Objective becomes *"Settle Han's business at Jabba's Palace."*

---

## Phase 6: Act 3 — Off the Planet

New landmark in this phase: **Jabba's Palace**.

### Step 6.1 — Checkpoint 9a & 9c: Jabba's Palace (`src/scene/pois/jabbas-palace/`)
- **New files**:
  - `src/scene/pois/jabbas-palace/JabbasPalace.tsx` (gate, round towers, colliders, `PoiLabel`)
  - `src/scene/pois/jabbas-palace/GateEye.tsx` (droid eye that pops out of the gate and follows the player)
  - `src/scene/pois/jabbas-palace/BibFortuna.tsx` (using `StoryNPC`)
- **Rules & details**:
  - Exterior only: the gate never fully opens. Jabba is never seen, only heard laughing behind it.
  - The palace is visible from the start, but the gate eye sends you away before `step === 'visit_jabba'` (*"The eye blinks at you, mutters something rude and disappears."*).
- **Interaction logic**:
  - **9a, `step === 'visit_jabba'`**: the eye scans the player and Bib Fortuna appears in front of the gate: *"Solo sends a child? Jabba wants the cargo he dropped by the Sarlacc. All three crates."* Closing calls `advanceTo('find_cargo')`.
  - **During `'find_cargo'`**: a reminder with the number of crates still missing.
  - **9c, `step === 'return_cargo'`**: *"The mighty Jabba is amused. Solo has more time. Not much."* plus the Hutt laugh. Closing calls `settleJabba()` (`jabbaSettled = true`, `step = 'board_falcon'`).
  - After `jabbaSettled`, `HoloBounty.tsx` goes dark. Objective becomes *"Return to Han in Mos Eisley."*

### Step 6.2 — Checkpoint 9b: Jabba's Lost Cargo
- **New file**: `src/scene/pois/sarlacc-pit/LostCargo.tsx`
- **Behavior**:
  - Three half-buried crates (reuse `public/models/crate.glb`) around the Sarlacc Pit (`[162, -5.5, 162]`), each with a blinking light. Only show them during `step === 'find_cargo'`.
  - Press `E` at a crate to pick it up: `collectCargo(id)` adds the id to `cargoFound: string[]`. Ignore ids that are already in the list.
  - The third crate sets `step = 'return_cargo'` in the same action.
  - The objective shows the counter: *"Find Jabba's lost cargo near the Sarlacc Pit (1/3)."* `getObjectiveText` therefore also needs `cargoFound`.
  - Place one crate temptingly close to the edge of the pit, but keep all three reachable.
  - There is nothing to lose here, so no soft gate is needed. The crates ping on the minimap.
  - Show a single inventory entry (`Jabba's Cargo 2/3`), and remove it when `jabbaSettled` is true.
  - Optional: show the collected crates on the back of the landspeeder.

### Step 6.3 — Checkpoint 10: The Falcon & Finale
- **New files**:
  - `src/scene/pois/mos-eisley/FalconFinale.tsx` (handles the takeoff)
  - `src/ui/StoryCompleteOverlay.tsx` (displays `"Story complete"` + continue free roam button)
- **Setup when `step === 'board_falcon'`**:
  - The repair props are gone, the ramp is down and the engines hum with a soft blue glow.
  - Han isn't outside anymore: he's on board. The interaction sits at the ramp: `Press E to hand over the data disc`.
- **Visual & Gameplay Sequence (per `Story.md`)**:
  1. **Beat 1 — Handover**: Han's line from the ship: *"She's fixed, and nobody's shooting at me. Hand me the disc, kid. I'll take it from here."* Closing the card calls `handOverDisc()` (`finalePlaying = true`).
  2. Lock speeder input during the short (~8–10s) finale (`finalePlaying` in `useStoryStore`), and move the camera to a spot where the whole ship and the sky are visible. Move the speeder out of the bay if it's parked under the Falcon.
  3. **Beat 2 — Engines**: the ramp closes, the engines light up, dust blows outward and the camera shakes a little.
  4. **Beat 3 — Takeoff**: the Falcon lifts straight up, hovers, turns and tilts its nose up (GSAP timeline on the ship group). Turn off its collider first.
  5. **Beat 4 — Departure**: it accelerates into the sky, shrinks to a bright dot and vanishes with a small flash.
  6. **Beat 5 — Completion**:
     - `completeChapter1()` sets `hasDisc = false`, `chapter = 2`, `step = 'epilogue'`, `finalePlaying = false`. Its current guard (`metHan`) is true much earlier now, so check for `step === 'board_falcon'` instead.
     - Show the `"Story complete"` overlay (`StoryCompleteOverlay.tsx`) with a button to resume free roam.
- **Reload during the finale**: `finalePlaying` isn't saved, so the disc only leaves the inventory in `completeChapter1()`. After a reload the player still has it and can hand it over again, instead of getting stuck.
- After the finale the docking bay stays empty and Han is gone.

---

## Phase 7: Epilogue & Homestead Payoff

Rule: *"Free roam continues. If you drive back to the Homestead, the porch light is on and Beru waits outside with a plate of food."*

### Step 7.1 — Epilogue State at `Homestead.tsx` / `House.tsx`
- Read `chapter === 2` from `useStoryStore`:
  1. **Porch Light**: Conditionally render a warm `<pointLight>` / emissive lantern mesh outside the `House.tsx` doorway when `chapter === 2`.
  2. **Beru with Plate of Food**: Position Beru outside with a small food/plate mesh (no paper props) and an updated `StoryNPC` interaction:
     - *"There's food on the porch. Whatever you did out there, I'm glad you did it."*
  3. **Top Objective HUD**: When `chapter === 2`, update the objective line to something clean like *"Story complete — explore Tatooine or head back to the Homestead"* (and after talking to Beru in the epilogue, *"Free roam — explore Tatooine"*).

---

## Phase 8: Optional Pitches & Easter Eggs (Post-Story Polish)

Implement these after the Chapter 1 loop works end-to-end.

### Step 8.1 — Optional Pitches (`Story.md`)
1. **Krayt Dragon Skeleton**:
   - New `src/scene/props/KraytSkeleton.tsx` placed along the natural driving route between Homestead and Obi-Wan's Hut as a visual landmark/signpost.
2. **Moisture Vaporizer Beacons (Fast Travel)**:
   - Reuse existing `public/models/vaporizer.glb` via `src/scene/props/VaporizerBeacon.tsx`.
   - Place 4–6 vaporizers near major regions; entering a proximity sensor lights up its beacon (`discoveredVaporizers: string[]` in `useStoryStore`) and reveals it on `Minimap.tsx`.
   - Clicking a discovered vaporizer on an expanded minimap (or pressing `E` at one to pick a destination) triggers `useTransitionStore.getState().play(...)` and teleports `playerBody` (`setTranslation` + reset `linvel`) to the target vaporizer.
3. **Extra Business at Jabba's Palace**: only if the cargo quest feels too short. `Story.md` lists three options (rancor snack, double or nothing, tracker sweep). Each would be one extra step between `'return_cargo'` and `'board_falcon'`.

### Step 8.2 — Easter Eggs (`Story.md`)
- **Escape Pod (`src/scene/props/EscapePod.tsx`)**: Add `Press E` interaction so inspecting the pod plays a garbled piece of Leia's message, without names, from the start of the game. It must **not** change `step`, grant items or spoil the full recording at R2: it's lore only.
- **Sarlacc Pit (`src/scene/pois/sarlacc-pit/SarlaccPit.tsx`)**: Add a sensor inside the pit mouth that triggers a dramatic knockback/screen-fade respawn back to the pit rim (pure danger). Collected cargo crates (Step 6.2) are kept after a fall.
- **Tusken Raider Camp (`src/scene/pois/tusken-camp/TuskenCamp.tsx`)**: Place along an alternate route toward Obi-Wan's Hut with warning `PoiLabel` / keep-out zone (nudges player away or bounces speeder back).
- **Crashed TIE Fighter (`src/scene/props/CrashedTie.tsx`)**: Smoking wreckage near the Escape Pod / dunes ("the scout that chased the pod").
- **Podrace Finish Line (`src/scene/props/PodraceArch.tsx`)**: Arch/banner props out in the desert; inspecting it gives a secret clue/trophy unlocked if `hasSpeederBoost === true` (level 11 Podracer Engine).
- **Small Desert Props**: Speeder horn (`H` key / mobile button), blue milk prop at Homestead (`chapter === 2`), blaster burn mark on Cantina exterior, holographic/metal Welcome sign & 404 sign (no paper!), and rolling tumbleweed prop (`useFrame` wind drift).

---

## Recommended Build Order & Testing Checklist

Implement and verify one slice at a time in `npm run dev` (with `VITE_DEBUG=true` in `.env` so `DebugUI` + `OrbitControls` + hitbox view are available):

1. **Milestone 1 (Foundation)**: `useStoryStore.ts`, unified `activeInteract` in `useUIStore.ts` + `JoyStick.tsx`, `ObjectiveHUD.tsx`, `DialogueCard.tsx`, `InventoryHUD.tsx`.
   - *Verify*: Talking to a test NPC pauses speeder movement, shows 1–2 lines, updates top objective, works with both `E` and mobile tap. One E press opens the card without instantly closing it. E inside Jawas Junk Merge still only drops pieces. With `VITE_EXPO=true`, reloading starts the story from the beginning.
2. **Milestone 2 (World & Minimap)**: `landmarks.ts`, `Minimap.tsx`, `StoryNPC.tsx`, Act 1 (`Beru.tsx` + `R2Unit.tsx` hologram).
   - *Verify*: Driving from Homestead -> R2 updates objective from *"Find the runaway droid"* to *"Find a new memory chip. Try Watto in Mos Espa."*
3. **Milestone 3 (R2 rewrite & Watto's Chance Cubes)**: `useWattosChanceCubesStore.ts` chip reward + soft gate, `R2Unit.tsx` chip install + Leia's recording + disc eject, new `STEP_ORDER` + save migration.
   - *Verify*: Winning 3 in a row AND hitting the pity count both grant the chip. Installing it plays the insert sound, then Leia's message, then gives the disc. The objective becomes *"Find Obi-Wan's hut and ask for help"* and the hut appears on the minimap. An old save on a removed step (`'get_coil'`, `'go_relay'`) still loads.
4. **Milestone 4 (Obi-Wan, Han & the Jawas)**: `BensHut.tsx` + `ObiWan.tsx`, Mos Eisley + `Han.tsx` + `HoloBounty.tsx`, `DockingBay.tsx` + `Falcon.tsx` (parked), `useJawasJunkMergeStore.ts` level 7 vent + soft gate + level 11 boost.
   - *Verify*: Hut -> Han -> Jawas -> Han. Level 7 and the pity count both grant the vent, it shows in the inventory, and it disappears when handed to Han. Level 11 visibly increases speeder top speed. **Out-of-order test**: on a fresh story, play Jawas Junk Merge to level 7 and win 3 dice rolls *before* talking to Beru. No items are granted and the objective still says "Talk to Beru".
5. **Milestone 5 (Jabba's Palace & Finale)**: `JabbasPalace.tsx` + `BibFortuna.tsx` + `LostCargo.tsx`, then `FalconFinale.tsx` + `StoryCompleteOverlay.tsx`.
   - *Verify*: Crates can be collected in any order, the counter goes 0/3 to 3/3, and progress survives a reload. Handing over the disc starts the takeoff, and the story ends on `chapter === 2`.
6. **Milestone 6 (Epilogue & Polish)**: Homestead porch light + Beru food epilogue, then Optional Pitches & Easter Eggs, followed by `npm run build` and `npm run lint` to confirm zero TypeScript or bundle errors.
