# 2. Game Design

## Visual Direction

THE ESCAPE ROOM uses a dark industrial art style. Room and menu artwork shows metal doors, pipes, control panels, laboratory equipment, and surveillance hardware. The interface uses a cream, orange, blue, and dark-ink palette against the illustrated environments.

The global variables in `app/globals.css` define:

- `--facility-ink`: dark interface background
- `--facility-blue`: metal-blue panels
- `--facility-orange`: active/attention highlights
- `--facility-cream`: primary light text
- `--background` and `--foreground`: application-level defaults

Typography combines the Next.js `Geist` and `Geist Mono` fonts with the CSS font stack for headings and console-style labels.

## Main Menu

The `/` route renders `app/components/main-menu.tsx`.

The menu uses a full-stage illustrated background and:

- invisible desktop hotspots aligned to plates in the main-menu artwork
- a separate mobile control panel for portrait layouts
- New Game
- Continue
- How to Play

The Continue control is disabled unless a valid save is available or storage reports unavailable/invalid status. The New Game action prompts before replacing an existing save. How to Play opens a four-step instruction dialog.

Main-menu transitions respect `prefers-reduced-motion`; normal navigation includes a short transition veil.

![Main menu artwork](../public/images/main%20menue.jpeg)

## Gameplay Interface

The `/game` and `/game/continue` routes render `GameScreen`.

The interface contains:

- room title and room index
- 20-minute countdown
- hint button and hint panel
- full-room illustration
- clickable environmental hotspots
- current objective panel
- inventory panel
- interaction feedback panel

The room artwork is a wide scene. On narrow screens, the stage supports horizontal dragging and a **SEE WHOLE ROOM** / **ZOOM IN** control.

## Hotspot and Feedback Behavior

Hotspots show search, collectible, lock, completed, or exit indicators. Selecting a hotspot can:

- display a description
- collect an item
- open a puzzle
- report an unmet item or puzzle prerequisite
- start a room transition

An interaction status region announces titles and descriptions. Missing items and invalid inputs use warning styling; successful puzzle actions use success styling.

## Inventory

The inventory shows all four item slots and only renders collected items. Selecting an inventory item toggles it as the active item. The item must still be selected when interacting with an item-based puzzle or an exit that requires the item.

The item definitions and assets are located in:

- `app/game/data/items.ts`
- `public/images/items/`

## Puzzle Interfaces

Three modal puzzle formats are implemented:

- item puzzles for the ventilation panel and storage cabinet
- a surveillance terminal code form
- a four-switch sequence panel
- a digit keypad

Invalid code or sequence attempts provide a reset or error message. Puzzle dialogs support close controls and backdrop dismissal.

## Hint System

Hints are specific to each objective. One hint is consumed when revealed, to a maximum of three total hints. The hint panel opens in the header and preserves only the latest revealed hint for the current objective. Revealing hints is disabled while puzzle or transition UI locks gameplay.

## Responsiveness

The project includes feature-specific CSS files for:

- menu
- layout
- header
- room view
- objectives
- inventory
- interaction feedback
- hints
- puzzles
- victory/game-over
- animations

Portrait/mobile menu content is separate from the desktop hotspot navigation. The game stage also changes behavior on narrow viewports.

## Accessibility

Implemented considerations include:

- semantic landmarks and headings
- descriptive labels for controls and hotspots
- live regions for feedback, hints, puzzle errors, and objectives
- dialog roles and close controls
- reduced-motion behavior
- numeric keypad input filtering
- `inert` on gameplay while transitions or end states are active

The repository does not contain an accessibility audit or automated screen-reader test report.
