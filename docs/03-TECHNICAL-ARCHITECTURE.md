# 3. Technical Architecture

## Technology Stack

| Area | Technology | Verified use |
|---|---|---|
| Framework | Next.js 16.5.3 | App Router, static routes, `next/image`, `next/link`, `next/navigation` |
| UI | React 19.3.1 | Client components and hooks |
| React rendering | React DOM 19.3.1 | Included by Next.js and React |
| Language | TypeScript | Typed components, data models, hooks, and save validation |
| Styling | Tailwind CSS 4.3.3 | Tailwind package and CSS import are configured; the application is primarily styled with custom CSS |
| Fonts | `Geist`, `Geist Mono` | Root layout font variables |
| Persistence | Browser Web Storage | `localStorage` save data and `sessionStorage` new-game intent |
| Hosting | Vercel | Production deployment |

## Application Entry Points

The root layout is `app/layout.tsx`. It supplies metadata, fonts, and `app/globals.css`.

| Route | Entry file | Behavior |
|---|---|---|
| `/` | `app/page.tsx` | Renders `MainMenu` |
| `/game` | `app/game/page.tsx` | Starts a new session or resumes only according to the launch-intent logic |
| `/game/continue` | `app/game/continue/page.tsx` | Requires a valid saved game |

## Component Architecture

### Main Components

| Component | Location | Responsibility |
|---|---|---|
| `MainMenu` | `app/components/main-menu.tsx` | Save availability, menu navigation, dialogs |
| `GameScreen` | `app/game/components/game-screen.tsx` | Launch handling and gameplay coordinator |
| `GameHeader` | `app/game/components/game-header.tsx` | Room metadata, timer, hints |
| `RoomView` | `app/game/components/room-view.tsx` | Room artwork and hotspot controls |
| `ObjectivePanel` | `app/game/components/objective-panel.tsx` | Current objective |
| `InventoryPanel` | `app/game/components/inventory-panel.tsx` | Collected item selection |
| `InteractionPanel` | `app/game/components/interaction-panel.tsx` | Feedback messages |
| `PuzzleModal` | `app/game/components/puzzle-modal.tsx` | Puzzle type dispatch |
| `PuzzleDialog` | `app/game/components/puzzle-dialog.tsx` | Modal shell |
| `SecurityTerminalPuzzle` | `app/game/components/puzzle-panels.tsx` | Code entry |
| `CircuitPuzzle` | `app/game/components/puzzle-panels.tsx` | Switch sequence |
| `FinalAccessPuzzle` | `app/game/components/puzzle-panels.tsx` | Final keypad |
| `VictoryScreen` | `app/game/components/victory-screen.tsx` | Victory state |
| `GameOverScreen` | `app/game/components/game-over-screen.tsx` | Timeout state |
| `TransitionOverlay` | `app/game/components/transition-overlay.tsx` | Room transition animation |

## Data and Logic Organization

Static game definitions are separated from runtime state:

- `data/rooms.ts`: four rooms and hotspot metadata
- `data/puzzles.ts`: puzzle types, prerequisites, codes, and sequences
- `data/items.ts`: inventory item catalog
- `data/objectives.ts`: objective conditions
- `data/hints.ts`: objective hint text
- `data/game-config.ts`: timer and hint limits
- `hooks/use-inventory.ts`: inventory state
- `hooks/use-puzzle-progress.ts`: solved-puzzle state
- `hooks/use-hints.ts`: hint usage state
- `lib/save-game.ts`: save creation, validation, read/write, and clearing
- `lib/item-usage.ts`: item-target matching
- `lib/format.ts`: countdown formatting

## State Management

The game uses React local state and custom hooks rather than an external state library.

`GameSession` maintains:

- current room index
- completed room IDs
- active and feedback UI
- puzzle modal
- item collection animation
- room transition phase
- game status
- remaining seconds
- hint panel and revealed hint
- save errors

The inventory, puzzle progress, and hint hooks maintain their own state and expose callbacks.

## Application Architecture

```mermaid
flowchart TB
    A[Next.js App Router] --> B[Root Layout]
    B --> C[Main Menu Route]
    B --> D[New Game Route]
    B --> E[Continue Route]
    C --> F[Save Library]
    D --> G[GameScreen]
    E --> G
    G --> H[Inventory Hook]
    G --> I[Puzzle Progress Hook]
    G --> J[Hint Hook]
    G --> K[Room and UI Components]
    F --> L[localStorage]
    F --> M[sessionStorage]
    K --> N[Puzzle Modal]
    K --> O[Room Transition]
    K --> P[Victory or Game Over]
```

## Component Relationships

```mermaid
flowchart LR
    GS[GameScreen] --> GH[GameHeader]
    GS --> RV[RoomView]
    GS --> OP[ObjectivePanel]
    GS --> IP[InventoryPanel]
    GS --> FP[InteractionPanel]
    GS --> PM[PuzzleModal]
    GS --> TO[TransitionOverlay]
    GS --> VS[VictoryScreen]
    GS --> GO[GameOverScreen]
    PM --> PD[PuzzleDialog]
    PM --> PP[Puzzle Panels]
    GH --> HP[HintPanel]
```

## Gameplay State Transitions

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> Playing: valid/new session
    Loading --> Unavailable: no continue save or storage failure
    Playing --> Puzzle: open valid puzzle
    Puzzle --> Playing: close or solve
    Playing --> Transition: exit requirements met
    Transition --> Playing: arrive in next room
    Transition --> Victory: leave final chamber
    Playing --> GameOver: countdown reaches zero
    GameOver --> Playing: restart
    Victory --> Playing: play again
```

## Puzzle Validation

Puzzle definitions specify:

- room
- prerequisite puzzle IDs
- required item ID for item gates
- success text
- puzzle kind
- code or sequence where applicable

For item puzzles, the user must collect the item and select it. For code puzzles, entered text is checked against the definition. For switch puzzles, wrong switches reset the attempt. The final keypad completes only when all digits match and then marks the puzzle solved.

## Save and Load Architecture

The save key is `the-escape-room.save` in `localStorage`. A save contains:

- save format version
- status
- current room
- unlocked, completed, and objective IDs
- inventory
- solved puzzles
- remaining seconds
- hints remaining and objective hint steps
- revealed hint
- update timestamp

The save library validates each field and rejects incompatible or internally inconsistent data. Invalid JSON or a failed validation removes the save.

`sessionStorage` key `the-escape-room.new-game-intent` marks an explicit fresh-game launch and is consumed when the game route initializes.

## Data Flow

1. A hotspot click enters `selectHotspot`.
2. The function checks puzzle/item prerequisites.
3. It collects an item, opens a puzzle, or starts an exit transition.
4. Inventory and puzzle hooks update React state.
5. Room completion and objective conditions are recalculated.
6. Components receive derived state and update the UI.
7. `GameSession` creates and writes a save snapshot whenever relevant state changes.

## Project Directory

```text
app/
  layout.tsx
  page.tsx
  globals.css
  components/
    main-menu.tsx
  game/
    page.tsx
    continue/page.tsx
    components/
    data/
    hooks/
    lib/
  styles/
public/
  images/
    main menue.jpeg
    rooms/
    items/
docs/
next.config.ts
package.json
tsconfig.json
eslint.config.mjs
```
