# 4. Gameplay Guide

## Getting Started

1. Open the live application or run `npm run dev`.
2. On the main menu, choose **NEW GAME**.
3. If a save exists, confirm that you want to replace it.
4. The Awakening Room begins with a 20-minute countdown.

## Main Menu

- **New Game:** starts a fresh playthrough or asks for confirmation before clearing an existing save.
- **Continue:** available only when a valid save exists.
- **How to Play:** opens the game instructions.

The interface also reports save status as save ready, checking, unavailable, or no save.

## Controls

- Desktop: move the pointer over the room and click highlighted hotspot controls.
- Mobile: drag horizontally to look around a wider room, then tap a hotspot.
- Use inventory buttons to select or deselect an item.
- Use the hint button to open clues.
- Keyboard: Tab and Enter/Space can activate standard buttons and links.
- Escape closes the How to Play dialog and is also used for the puzzle/menu dialogs where implemented.
- **SEE WHOLE ROOM** changes the mobile room to a full-room view.

No dedicated keyboard movement system is implemented.

## Environmental Exploration

Each room has named hotspots. Clicking one may:

- display a description
- collect an item
- open a puzzle
- report a missing item or prerequisite
- unlock and start an exit transition

Locked exits display a lock and report required progress when inspected.

## Room 1: Awakening Room

1. Inspect and collect the **Screwdriver** beside the work desk.
2. Select the screwdriver and inspect the **Ventilation Panel**.
3. Collect the **Small Metal Key** from the hidden compartment.
4. Select the key and inspect the **Storage Locker**.
5. Collect the **Security Keycard**.
6. Select the keycard and interact with the **Reinforced Exit**.

## Room 2: Security Office

1. Select the **Security Keycard** and inspect the **Restricted Security Terminal**.
2. Review surveillance records in timestamp order.
3. Enter the code `4261`.
4. The terminal reveals the power reset sequence `3, 1, 4, 2`.
5. Interact with the **Laboratory Access Door**.

## Room 3: Power Laboratory

1. Collect the **Electrical Fuse** from the workbench.
2. Select the fuse and interact with the **Switchboard**.
3. Activate switches `3`, `1`, `4`, `2`, in that exact order.
4. Interact with the **Emergency Exit**.

## Room 4: Final Exit Chamber

1. Select the **Security Keycard** and inspect the **Final Access Panel**.
2. Enter the reversed power sequence: `2`, `4`, `1`, `3`.
3. Interact with the **Emergency Bulkhead**.
4. The victory screen confirms completion.

## Inventory

The inventory starts empty. Collected items appear as image buttons. Selecting a collected item marks it active. Selecting it again deselects it.

Items have specific uses:

| Item | Use |
|---|---|
| Screwdriver | Ventilation panel |
| Small Metal Key | Storage locker |
| Security Keycard | Security terminal and final panel |
| Electrical Fuse | Power switchboard |

Using an item on an unrelated object produces a **NO EFFECT** message.

## Hints

The hint panel contains three hints for a playthrough. Hints are objective-specific and revealed one at a time. The final panel text has no further hint text once exhausted.

Hints do not automatically solve puzzles or change progress.

## Objective and Feedback Panels

The objective panel shows the title, description, and step count. The interaction panel shows:

- selected or collected items
- required prerequisites
- successful puzzle actions
- invalid or no-effect item use

## Saving and Continuing

The game saves its state in browser `localStorage` after relevant state changes. Continuing from the menu uses `/game/continue`.

Invalid or corrupted saves are discarded automatically. Browser storage restrictions are reported in the menu or game warning UI.

## Victory and Game Over

Victory occurs after unlocking the final bulkhead and shows:

- remaining time
- hints used
- Play Again
- Return to Main Menu

Game Over occurs if the countdown reaches zero. Restart clears the save and starts a new session; Return to Main Menu preserves no active run.
