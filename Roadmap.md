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
  - `src/scene/pois/mos-espa/MosEspa.tsx` (`[135, -0.6, -150]`) & `Watto.tsx` (handles `E` key + `isWattoNearby` to launch `'dice'` mode)
  - `src/scene/pois/jawa-camp/JawaCamp.tsx` (`[-140, 0, 180]`) & `JawaInteraction.tsx` (handles `E` key + `isJawaNearby` to launch `'suika'` mode)
  - `src/scene/pois/cantina/Cantina.tsx` (`[-240, 1, -80]`)
  - `src/scene/pois/sarlacc-pit/SarlaccPit.tsx` (`[162, -5.5, 162]`)
  - `src/scene/props/EscapePod.tsx` (`[-25, -1, -200]`)
- **Existing Stores & UI**:
  - `src/store/useGameStore.ts` (`gameMode: 'explore' | 'dice' | 'suika'`, `started`, `controlsOpen`)
  - `src/store/useUIStore.ts` (`isWattoNearby`, `isJawaNearby`, `isGraffitiNearby`, `isMobile`)
  - `src/store/useDiceStore.ts` (tracks `streak`, `bestStreak`, `lastWon`, `showResult`)
  - `src/store/useSuikaStore.ts` (tracks `highestLevel`, `phase`, `score`, `bestScore`)
  - `src/ui/JoyStick.tsx` (mobile action buttons)
  - `src/assets/hilt.png` (already present in assets)
  - `public/models/vaporizer.glb` (already present in public models)
- **Expo mode**: `VITE_EXPO === 'true'` (see `src/ui/ControlsOverlay.tsx`) — every visitor must start fresh, which affects story persistence (see Step 1.1).
- **Missing assets (biggest scope risk)**: there are **no models yet** for Beru, the Hermit, Han, Chewie, Ben's Hut, Mos Eisley buildings or the Relay. Plan placeholder meshes from day one and swap `.glb`s in later, so the story loop can be tested end-to-end before the art is done.

---

## Phase 1: Core Story State, Interaction Framework & HUD

Build the shared state and UI layer first so every NPC, minigame, and landmark plugs into one consistent system.

### Step 1.1 — Create `src/store/useStoryStore.ts`
Create a persisted Zustand store (matching `useDiceStore.ts` / `useSuikaStore.ts` patterns) to track progression:

- **Core state**:
  - `chapter: number` (starts at `1`; set to `2` after the Relay finale)
  - `step: StoryStep` (e.g. `'talk_beru' | 'find_r2' | 'get_chip' | 'return_r2' | 'get_coil' | 'visit_ben' | 'find_han' | 'go_relay' | 'epilogue'`) — makes objective text and NPC dialogue lookup deterministic instead of checking 6 booleans everywhere.
  - **Flags from `Story.md`**:
    - `hasChip: boolean`
    - `chipInstalled: boolean`
    - `hasDisc: boolean`
    - `hasCoil: boolean`
    - `hasHilt: boolean`
    - `metHan: boolean`
    - `hasSpeederBoost: boolean` (unlocked via Jawa Junkyard level 11 bonus)
  - **Soft-gate counters** (Rule: *"after a few failed attempts, the NPC takes pity and gives the item"*):
    - `wattoLosses: number` (incremented on Chance Cube loss; grant `hasChip` at e.g. 3–5 losses if not already owned)
    - `jawaLosses: number` (incremented on Junkyard game over below level 6; grant `hasCoil` at e.g. 2–3 failed runs if not already owned)
  - **Dialogue & notification UI state** (or keep transient UI state in `useUIStore.ts`):
    - `activeDialogue: { speaker: string; lines: string[]; image?: string; onClose?: () => void } | null`
    - `itemToast: { title: string; image?: string } | null`
- **Actions**:
  - `advanceTo(step)`, `grantChip()`, `installChipAndEjectDisc()`, `grantCoil()`, `grantHiltAndTip()`, `meetHan()`, `completeChapter1()`, `unlockSpeederBoost()`, `incrementWattoLosses()`, `incrementJawaLosses()`, `resetStory()` (for testing/replay).
- **Derived selector / helper**:
  - `getObjectiveText(state)` returning the single objective line for the top HUD (e.g. *"Talk to Beru at the Homestead"* -> *"Find the runaway droid"* -> *"Find a new memory chip. Try Watto in Mos Espa."* -> ...).
  - `isStepAtLeast(step)` using a fixed `STEP_ORDER` array, so components can ask "has the player reached X yet?" without long `||` chains.
- **Out-of-order rule (important)**: Watto and the Jawas are playable from the very start. Story rewards are **only** granted when the player is on the matching step:
  - Chip only when `step === 'get_chip'` (after seeing R2's broken hologram).
  - Coil only when `step === 'get_coil'` (after R2 ejects the disc).
  - Loss counters (`wattoLosses`, `jawaLosses`) also only count on those steps.
  - Otherwise a player who plays the Junkyard first would get the coil before the chip and the objective line would break. Before the step, the minigames are just free play.
- **Each `grant*()` action sets the next `step` itself.** Don't advance the step from a UI button such as "Exit": a player who leaves the minigame some other way would get stuck.
- **Persistence & expo mode**:
  - Persist with `zustand/middleware` `persist` (name e.g. `'story'`), but **skip persistence (or reset on start) when `VITE_EXPO === 'true'`**, so the next expo visitor doesn't start halfway through Act 2.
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
   - `useSuikaInput.ts` uses `KeyE` to drop pieces, so the global handler must ignore E unless `gameMode === 'explore'`, and also while `useTransitionStore` is active (otherwise the E press that opens the Junkyard can also count during the transition).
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
   - Renders speaker name (e.g., `Beru`, `R2 Unit`, `Watto`, `Jawas`, `Hermit`, `Han`), 1–2 lines of text, optional item/hologram thumbnail (e.g., `hilt.png` when the Hermit hands over the hilt, or a flickering blue hologram badge for R2's message), and a `Continue [E]` / tap button to dismiss.
   - While `activeDialogue` is open, pause vehicle throttle/steering in `src/scene/vehicle/useVehicleDrive.ts` (similar to the `gameMode !== 'explore'` check) so the player doesn't accidentally drive away mid-sentence, and let `E` / `Space` / `Enter` / click close the card cleanly.
3. **Item / Keepsake Strip or Toast (`src/ui/InventoryHUD.tsx`)**:
   - Minimal corner badge strip or brief toast showing collected story items (Memory Chip, Data Disc, Signal Coil, Hilt via `src/assets/hilt.png`) so the player always has tangible feedback without needing text-heavy menus or paper props.
4. **Debug Shortcuts (`src/ui/DebugUI.tsx`)**:
   - Under `VITE_DEBUG === 'true'`, add buttons to jump to any story step, grant items, or reset `useStoryStore` so you can test Act 2, Act 3, and the Epilogue without replaying from scratch every time.

---

## Phase 2: Minimap & World Landmark Registry

Rule: *"Story targets (hut, relay) appear on the minimap once unlocked."*

### Step 2.1 — Create a Central World Coordinates Registry (`src/utils/landmarks.ts`)
Right now positions are hardcoded inside individual components (`Homestead` at `[-10, -1.9, 50]`, `R2Unit` at `[-80, 1.75, -100]`, `MosEspa` at `[135, -0.6, -150]`, `JawaCamp` at `[-140, 0, 180]`, `Cantina` at `[-240, 1, -80]`, `SarlaccPit` at `[162, -5.5, 162]`, `EscapePod` at `[-25, -1, -200]`).

1. Export a typed `LANDMARKS` map from `src/utils/landmarks.ts` holding `[x, y, z]`, display label, type (`'poi' | 'story' | 'vaporizer'`), and unlock condition.
2. Refactor existing POIs to import their `POSITION` from `landmarks.ts` so the 3D scene and minimap never drift out of sync.
3. Pick open coordinates for the new landmarks (checking against `Desert.tsx` / `Wall.tsx` bounds):
   - **Old Ben's Hut**: e.g. deep desert ridge away from Mos Espa & Homestead (for example `[210, 0, 20]` or `[-210, 0, 140]` — verify terrain height in `desert_floor.glb` first using `OrbitControls` / debug mode!).
   - **The Relay**: remote edge of the desert (e.g. `[220, 0, -210]` or `[-230, 0, -220]`).

### Step 2.2 — Build the Minimap (`src/ui/Minimap.tsx` + `src/styles/minimap.css`)
- Render a lightweight HTML/SVG radar in a corner (e.g., bottom-right on desktop, top-right on mobile so it doesn't collide with `JoyStick.tsx`).
- Read `vehiclePosition` (and speeder heading/yaw if desired) via a `requestAnimationFrame` loop or throttled React state (e.g. 15–20 Hz, or direct DOM transform via `ref` to avoid React re-renders every frame!).
- **What it displays**:
  - Player dot/arrow at center (or within the desert bounds).
  - Static known landmarks (Homestead, Mos Espa, Jawa Sandcrawler, Cantina — subtle icons/dots).
  - **Unlocked story targets** highlighted with a pulsing beacon ring:
    - *R2 Unit*: show a ping once `step === 'find_r2'` (R2 sits at `[-80, -100]`, far from the Homestead, and has no other signposting). Also show it again during `'return_r2'`. Without this, "Find the runaway droid" is a blind search. *(Needs a small Story.md rule change, see the feedback list.)*
    - *Watto / Jawas*: highlight the current target while on `'get_chip'` / `'get_coil'`.
    - *Old Ben's Hut*: hidden until `hasCoil === true` (unlocked after Jawas trade the coil).
    - *Cantina / Mos Eisley*: highlighted once `hasHilt === true` (Hermit's tip).
    - *The Relay*: hidden until `metHan === true` (unlocked after talking to Han).
  - Optional: discovered Moisture Vaporizer beacons (Phase 7).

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
  - **During Epilogue (`chapter === 2`)**: covered in Phase 6.

### Step 3.3 — Checkpoint 2: R2 Unit (Dunes)
- **Files**: `src/scene/props/R2Unit.tsx`, optional hologram visual (glowing blue translucent cone/mesh or sprite above R2 when interacting).
- **Behavior**:
  - Currently `R2Unit.tsx` triggers on `onIntersectionEnter` without `E`. Keep the `Rotate_head` animation and `R2D2.mp3` beep on proximity enter, **and** add `Press E to inspect droid` via `useUIStore.activeInteract`.
  - **Replace the current label** *"These are not the droids you're looking for..."*: it now contradicts the story (this *is* the droid you're looking for). Keep the joke only once the story is done (`chapter === 2`), or move it to an easter egg.
  - Before `step === 'find_r2'` (player hasn't talked to Beru yet), R2 still beeps, and E plays a short garbled hologram only. Don't skip Act 1. Alternatively, let the R2 interaction also move the player to `'get_chip'` if they find him first; pick one and keep it consistent.
  - **First encounter (`!hasChip && !chipInstalled`)**:
    - Pressing `E` triggers a flickering blue hologram effect above R2 (a simple pulsing `<mesh>` cone/cylinder + point light) and opens `DialogueCard`:
      - *"A flickering hologram of a woman asks for 'the hermit in the desert' — then breaks into static. The droid's memory chip is cracked."*
    - Advances `step` to `'get_chip'` (Objective: *"Find a new memory chip. Try Watto in Mos Espa."*).
  - **Return encounter (`hasChip && !chipInstalled`)**: Covered in Phase 4 (Checkpoint 4).
  - **After chip installed (`chipInstalled`)**: Re-interacting replays a short summary of the woman's plea or directs you to the Jawas / Hermit.
  - Rule check: *R2 stays where he is found. He does not ride along.*

---

## Phase 4: Act 2 — Parts & Answers (Minigames, Soft Gates & R2 Return)

### Step 4.1 — Checkpoint 3: Watto & Chance Cube (Memory Chip)
- **Files**: `src/store/useDiceStore.ts`, `src/ui/ChanceCubeUI.tsx`, `src/ui/ChanceCubeResult.tsx`, `src/scene/pois/mos-espa/Watto.tsx`, `src/scene/minigame/watto-chance-cube/WattoVoice.tsx`.
- **What to change**:
  0. **Intro card**: when `step === 'get_chip'`, pressing E at Watto first shows a 1-line `DialogueCard` (*"A memory chip? Win three on the cube and it's yours."*), then starts the minigame on close. That way the player knows the goal before the transition.
  1. **Win condition in `useDiceStore.ts`**:
     - `Story.md`: *"Guess 3 colors correctly and he hands over the chip."*
     - **Decision: 3 in a row** (`nextStreak >= 3`). It reuses the existing `streak`, matches the existing streak UI, and the soft gate covers unlucky players. (It's a 50/50 red/blue cube, so 3 in a row is ~12.5% per attempt. Most players will get the pity grant, which is fine for a story beat. Switch to "3 total correct" if playtests feel too grindy.)
     - Only when `useStoryStore.getState().step === 'get_chip'` (see the out-of-order rule in Step 1.1).
     - Call `useStoryStore.getState().grantChip()` (sets `hasChip` **and** `step = 'return_r2'` in one action).
  2. **Soft Gate in `useDiceStore.ts`**:
     - When `won === false` and `step === 'get_chip'`, call `useStoryStore.getState().incrementWattoLosses()`.
     - If `wattoLosses >= 4` (tunable threshold), trigger Watto's pity grant: `grantChip()`, and show a custom pity banner in `ChanceCubeResult.tsx` (*"Bah! Take the old chip and get out of my shop, kid!"*).
     - Note: `ChanceCubeResult` already blocks re-rolling after a loss (`roll` returns early when `showResult && lastWon === false`), so the pity banner should replace that loss screen, not stack on top of it.
  3. **UI Feedback in `ChanceCubeUI.tsx` & `ChanceCubeResult.tsx`**:
     - Show a subtle goal indicator while `!hasChip` (e.g. `Goal: 3 correct guesses` or 3 chip pips).
     - When the chip is won (or gifted via pity), show a clear `"Memory Chip Acquired!"` modal with an `Exit` button that closes the minigame (`requestClose`). The step was already set to `'return_r2'` by `grantChip()` (Objective: *"Bring the chip back to the droid."*).
  4. **Post-chip Watto**: You can still replay Chance Cube for fun/high streak, with `Watto.tsx` still accessible.

### Step 4.2 — Checkpoint 4: R2 Unit Again (Data Disc)
- **Files**: `src/scene/props/R2Unit.tsx`
- **Behavior**:
  - When `hasChip && !chipInstalled`, pressing `E` at R2:
    - Plays `Rotate_head` + `R2D2.mp3`, stabilizes the blue hologram light/cone (no longer flickering static).
    - Calls `installChipAndEjectDisc()` (`chipInstalled = true`, `hasDisc = true`, `step = 'get_coil'`).
    - Shows `DialogueCard`:
      - *"The full message plays: the signal is too weak to cross the sky alone, and the hermit will know how to send it. R2 ejects a data disc — you'll need a booster coil from the Jawas."*
    - Objective updates to: *"Get a signal coil from the Jawas."*

### Step 4.3 — Checkpoint 5: Jawa Sandcrawler & Junkyard (Signal Coil + Speeder Boost)
- **Files**: `src/store/useSuikaStore.ts`, `src/ui/EngineSuikaUI.tsx`, `src/ui/EngineSuikaResult.tsx`, `src/scene/pois/jawa-camp/JawaInteraction.tsx`, `src/scene/vehicle/useVehicleDrive.ts`.
- **Note on existing labels**: Level 6 is called *"Ancient artifact"* everywhere (`EngineSuikaUI.tsx`, `Story.md`, `Progress.md`); use that name in banner/objective text too. Level 11 is `"Podracer Engine"`.
- **What to change**:
  0. **Intro card**: when `step === 'get_coil'`, pressing E at the Jawas first shows *"Utinni!"* plus a 1-line goal (*"Build something old and shiny: reach the artifact."*), then starts the Junkyard.
  1. **Level 6 Reward (`hasCoil`) in `useSuikaStore.ts`**:
     - Inside `mergePieces`, when `nextLevel >= 6` and `useStoryStore.getState().step === 'get_coil'` (see the out-of-order rule in Step 1.1):
       - Call `useStoryStore.getState().grantCoil()` (`hasCoil = true`, `step = 'visit_ben'`).
       - Set a flag `coilUnlockedThisRun: true` in `useSuikaStore` (reset on `restart()`) so `EngineSuikaUI.tsx` shows an in-game banner (*"Signal Coil Earned! You can keep playing or exit."*).
  2. **Soft Gate in `useSuikaStore.ts` / `EngineSuikaResult.tsx`**:
     - In `endGame`, if `step === 'get_coil'`, call `useStoryStore.getState().incrementJawaLosses()`.
     - Also count a run when the player exits via `requestClose` mid-game on that step. Otherwise someone who keeps quitting instead of reaching game over never gets the pity coil.
     - Once `jawaLosses >= 3`, grant `hasCoil` via pity: *"Utinni! The Jawas take pity on you and trade a battered signal coil anyway."*
  3. **Level 11 Bonus (`hasSpeederBoost`)**:
     - Inside `mergePieces`, when `nextLevel === 11`:
       - Call `useStoryStore.getState().unlockSpeederBoost()`.
       - Show a `"Podracer Boost Unlocked!"` toast in `EngineSuikaUI.tsx`.
     - In `src/scene/vehicle/useVehicleDrive.ts`:
       - Read `useStoryStore.getState().hasSpeederBoost` inside `useBeforePhysicsStep`. When `true`, increase `ACCELERATION` (e.g. `80 -> 115`) and `MAX_SPEED` (e.g. `130 -> 175`), and optionally intensify `useBoostGlow.ts` emissive intensity.
  4. **Minimap & Objective Update**:
     - As soon as `hasCoil === true`, Old Ben's Hut appears on `Minimap.tsx` and the top objective becomes *"Take the disc and the coil to the hermit."*

---

## Phase 5: New Landmarks & Act 3 — Sending It

`Story.md` specifies 3 new landmarks: **Old Ben's Hut**, **Mos Eisley (around Cantina)**, and **The Relay**.

### Step 5.1 — Checkpoint 6: Old Ben's Hut (`src/scene/pois/bens-hut/`)
- **New files**:
  - `src/scene/pois/bens-hut/BensHut.tsx`
  - `src/scene/pois/bens-hut/Hermit.tsx` (using `StoryNPC`)
  - Optional 3D model `public/models/bens_hut.glb` + `public/models/hermit.glb` (or compose exterior geometry/modified house + NPC placeholder first, then swap `.glb` models in).
- **Rules & details**:
  - Exterior only (no interior).
  - Add physics colliders (`RigidBody type="fixed"`), `configureShadows`, and `PoiLabel` (`"Hermit's Hut"`).
  - Mount `<BensHut />` inside `src/scene/Experience.tsx`.
- **Interaction logic (`Hermit.tsx`)**:
  - Before you have the disc & coil (`!hasDisc || !hasCoil`): Hermit says a cryptic 1-line greeting (*"You're far from the farm, kid. Come back if you've got something that needs sending."*).
  - Once `hasDisc && hasCoil && !hasHilt`:
    - Pressing `E` opens `DialogueCard` showing `src/assets/hilt.png` alongside the Hermit's lines:
      - *"Your aunt keeps her promises, doesn't she. This belonged to someone you never knew."*
      - *"The Empire listens to every official channel. Find the smuggler at the Cantina — he knows an old relay off the charts."*
    - Calls `grantHiltAndTip()` (`hasHilt = true`, `step = 'find_han'`).
    - Objective becomes *"Find the smuggler at the Cantina."*

### Step 5.2 — Checkpoint 7: Mos Eisley & Han at the Cantina
- **Files**:
  - New `src/scene/pois/mos-eisley/MosEisley.tsx` (or expand `src/scene/pois/cantina/Cantina.tsx`)
  - New `src/scene/pois/cantina/Han.tsx` (using `StoryNPC`, optional Chewie mesh beside him)
  - New `src/scene/pois/cantina/HoloBounty.tsx` (a small glowing holo-projector prop outside the Cantina door — **no paper wanted poster** per Rule #8!)
- **World building**:
  - Reuse existing `House1.tsx`–`House4.tsx` / `Cafe.tsx` patterns or new Mos Eisley building `.glb`s around `Cantina` (`[-240, 1, -80]`) with barrels, crates, and a `PoiLabel` for `"Mos Eisley"`. Keep clear driving lanes to the Cantina entrance and `Graffiti`.
- **Interaction logic**:
  - **Holo-bounty prop** by the Cantina door: Press `E` (or proximity label) to inspect a flickering holo-bounty hinting at Han's debt to Jabba. (Jabba's Palace itself is a separate landmark, built later.)
  - **Han (`Han.tsx`)**:
    - Before Hermit's tip (`!hasHilt`): Han brushes you off (*"Scram, kid. Unless you're hiring a pilot with no questions asked, keep walking."*).
    - With Hermit's tip (`hasHilt && !metHan`):
      - Pressing `E` plays dialogue: *"Kid, everything leaving this rock gets read by somebody. Except what goes through my relay. Patrol's circling — meet me there, and don't look interesting."*
      - Calls `meetHan()` (`metHan = true`, `step = 'go_relay'`).
      - **The Relay** unlocks on `Minimap.tsx`, and objective updates to *"Drive to the relay."*
    - After `metHan`: **hide Han (and Chewie) at the Cantina**, because he's now waiting at the Relay. After `chapter === 2`, he's gone from both ("forget I was ever here"); optionally he returns to the Cantina with a throwaway line.
    - "Don't look interesting" is flavour only. No stealth mechanic is needed; the patrol pays off in the finale blackout.

### Step 5.3 — Checkpoint 8: The Relay & Finale (`src/scene/pois/relay/`)
- **New files**:
  - `src/scene/pois/relay/Relay.tsx` (cracked landing pad, comms dish, mast with blinking lights, Han standing by the console once `metHan` is true)
  - `src/scene/pois/relay/RelayFinale.tsx` (handles the scripted finale animation, patrol shadow, screen dim, and transmission beam)
  - `src/ui/StoryCompleteOverlay.tsx` (displays `"Story complete"` + continue free roam button)
- **Visual & Gameplay Sequence (per `Story.md`)**:
  1. Player drives onto the cracked landing pad (`BallCollider` sensor) and presses `E` (only active when `metHan && chapter === 1`).
  2. Lock speeder input during the short (~8–10s) finale sequence (`finalePlaying` flag in `useStoryStore` or `useUIStore`), and optionally smoothly frame the camera toward the dish/pad (or keep follow camera angled cleanly).
  3. **Beat 1 — Wiring**: Han dialogue line (*"Hold tight — wiring in the coil and feeding the disc..."*).
  4. **Beat 2 — Patrol Shadow & Blackout**:
     - An overhead shadow mesh (or moving dark shadow caster across the landing pad) sweeps over the pad.
     - Mast/pad lights cut out and an overlay dims the screen (`opacity: 0 -> 0.85 -> 0` via GSAP or CSS transition) for ~2.5–3 seconds while engine/ambient audio dips.
  5. **Beat 3 — Transmission**:
     - Dish rotates smoothly toward the sky (`useFrame` rotation lerp).
     - Mast beacon lights blink.
     - A thin glowing vertical/angled cylinder beam (`MeshBasicMaterial` with `toneMapped={false}`, additive/transparent) shoots up into the sky.
  6. **Beat 4 — Completion**:
     - Han's final line: *"That's away. Forget I was ever here, kid."*
     - `completeChapter1()` sets `chapter = 2`, `step = 'epilogue'`.
     - Show `"Story complete"` overlay (`StoryCompleteOverlay.tsx`) with a button to resume free roam.

---

## Phase 6: Epilogue & Homestead Payoff

Rule: *"Free roam continues. If you drive back to the Homestead, the porch light is on and Beru waits outside with a plate of food."*

### Step 6.1 — Epilogue State at `Homestead.tsx` / `House.tsx`
- Read `chapter === 2` from `useStoryStore`:
  1. **Porch Light**: Conditionally render a warm `<pointLight>` / emissive lantern mesh outside the `House.tsx` doorway when `chapter === 2`.
  2. **Beru with Plate of Food**: Position Beru outside with a small food/plate mesh (no paper props) and an updated `StoryNPC` interaction:
     - *"There's food on the porch. Whatever you did out there, I'm glad you did it."*
  3. **Top Objective HUD**: When `chapter === 2`, update the objective line to something clean like *"Story complete — explore Tatooine or head back to the Homestead"* (and after talking to Beru in the epilogue, *"Free roam — explore Tatooine"*).

---

## Phase 7: Optional Pitches & Easter Eggs (Post-Story Polish)

Implement these after the Chapter 1 loop works end-to-end.

### Step 7.1 — Optional Pitches (`Story.md`)
1. **Krayt Dragon Skeleton**:
   - New `src/scene/props/KraytSkeleton.tsx` placed along the natural driving route between Homestead/Jawas and Old Ben's Hut as a visual landmark/signpost.
2. **Moisture Vaporizer Beacons (Fast Travel)**:
   - Reuse existing `public/models/vaporizer.glb` via `src/scene/props/VaporizerBeacon.tsx`.
   - Place 4–6 vaporizers near major regions; entering a proximity sensor lights up its beacon (`discoveredVaporizers: string[]` in `useStoryStore`) and reveals it on `Minimap.tsx`.
   - Clicking a discovered vaporizer on an expanded minimap (or pressing `E` at one to pick a destination) triggers `useTransitionStore.getState().play(...)` and teleports `playerBody` (`setTranslation` + reset `linvel`) to the target vaporizer.

### Step 7.2 — Easter Eggs (`Story.md`)
- **Escape Pod (`src/scene/props/EscapePod.tsx`)**: Add `Press E` interaction so inspecting the pod plays the woman's full hologram message even from the start of the game. It must **not** change `step` or grant items: it's lore only.
- **Sarlacc Pit (`src/scene/pois/sarlacc-pit/SarlaccPit.tsx`)**: Add a sensor inside the pit mouth that triggers a dramatic knockback/screen-fade respawn back to the pit rim (pure danger).
- **Tusken Raider Camp (`src/scene/pois/tusken-camp/TuskenCamp.tsx`)**: Place along an alternate route toward Old Ben's Hut with warning `PoiLabel` / keep-out zone (nudges player away or bounces speeder back).
- **Crashed TIE Fighter (`src/scene/props/CrashedTie.tsx`)**: Smoking wreckage near the Escape Pod / dunes ("the scout that chased the pod").
- **Podrace Finish Line (`src/scene/props/PodraceArch.tsx`)**: Arch/banner props out in the desert; inspecting it gives a secret clue/trophy unlocked if `hasSpeederBoost === true` (level 11 Podracer Engine).
- **Small Desert Props**: Speeder horn (`H` key / mobile button), blue milk prop at Homestead (`chapter === 2`), blaster burn mark on Cantina exterior, holographic/metal Welcome sign & 404 sign (no paper!), and rolling tumbleweed prop (`useFrame` wind drift).

---

## Recommended Build Order & Testing Checklist

Implement and verify one slice at a time in `npm run dev` (with `VITE_DEBUG=true` in `.env` so `DebugUI` + `OrbitControls` + hitbox view are available):

1. **Milestone 1 (Foundation)**: `useStoryStore.ts`, unified `activeInteract` in `useUIStore.ts` + `JoyStick.tsx`, `ObjectiveHUD.tsx`, `DialogueCard.tsx`, `InventoryHUD.tsx`.
   - *Verify*: Talking to a test NPC pauses speeder movement, shows 1–2 lines, updates top objective, works with both `E` and mobile tap. One E press opens the card without instantly closing it. E inside the Junkyard still only drops pieces. With `VITE_EXPO=true`, reloading starts the story from the beginning.
2. **Milestone 2 (World & Minimap)**: `landmarks.ts`, `Minimap.tsx`, `StoryNPC.tsx`, Act 1 (`Beru.tsx` + `R2Unit.tsx` hologram).
   - *Verify*: Driving from Homestead -> R2 updates objective from *"Find the runaway droid"* to *"Find a new memory chip. Try Watto in Mos Espa."*
3. **Milestone 3 (Minigame Loops & Act 2)**: `useDiceStore.ts` chip reward + soft gate, `R2Unit.tsx` chip install + disc eject, `useSuikaStore.ts` level 6 coil + soft gate + level 11 boost.
   - *Verify*: Both winning normally AND hitting the soft-gate failure count grant the story items; level 11 visibly increases speeder top speed; Old Ben's Hut appears on minimap after coil. **Out-of-order test**: on a fresh story, play the Junkyard to level 6 and win 3 dice rolls *before* talking to Beru. No items are granted and the objective still says "Talk to Beru".
4. **Milestone 4 (New POIs & Finale)**: `BensHut.tsx` + `Hermit.tsx` (`hilt.png`), Mos Eisley + `Han.tsx` + `HoloBounty.tsx`, `Relay.tsx` + `RelayFinale.tsx` + `StoryCompleteOverlay.tsx`.
   - *Verify*: Full Act 3 flow from Hut -> Cantina -> Relay blackout/beam cutscene -> `chapter === 2`.
5. **Milestone 5 (Epilogue & Polish)**: Homestead porch light + Beru food epilogue, then Optional Pitches & Easter Eggs, followed by `npm run build` and `npm run lint` to confirm zero TypeScript or bundle errors.
