# 1. Game Concept

## Title and Description

THE ESCAPE ROOM is a first-person, browser-based puzzle adventure set inside an industrial facility. The player navigates one illustrated room at a time and interacts with visible objects to inspect clues, collect items, solve puzzles, and unlock the next area.

The implementation does not provide a character profile or authored narrative cutscenes. Its story is communicated through room descriptions, objective text, feedback, and facility-system UI.

## Story and Setting

The player appears to wake inside a damaged facility:

1. The **Awakening Room** contains a bunk bed, work desk, ventilation panel, storage locker, and reinforced exit.
2. The **Security Office** contains surveillance monitors, a console, cabinets, and a restricted terminal.
3. The **Power Laboratory** contains a workbench, generator, switchboard, and emergency exit.
4. The **Final Exit Chamber** contains a mechanical bulkhead and final access panel.

The implied goal is to escape the facility by recovering credentials and restoring power. No explicit backstory is presented in the source.

## Objectives

The player must:

- Find and collect a screwdriver.
- Open the ventilation panel and collect a small metal key.
- Unlock the storage cabinet and collect a security keycard.
- Use the keycard at the security terminal.
- Recover the security access code and power reset sequence.
- Find and install an electrical fuse.
- Restore power in the recovered switch order.
- Enter the reversed power sequence at the final keypad.
- Open the emergency bulkhead.

## Target Audience

The game is suitable for casual puzzle players who enjoy visual exploration, short logic tasks, and guided objectives. The interface can also support an academic demonstration of web application architecture.

## Core Gameplay

Gameplay combines:

- **Exploration:** selecting hotspots positioned over room artwork
- **Inspection:** viewing descriptions and interaction feedback
- **Inventory:** selecting and applying collected items
- **Puzzle-solving:** code entry, sequence entry, and item-use puzzles
- **Progression:** completing prerequisite puzzles and unlocking exits
- **Time pressure:** a countdown that ends the playthrough at zero
- **Hints:** up to three objective clues for the whole playthrough

## Progression

```mermaid
flowchart LR
    A[Awakening Room] --> B[Security Office]
    B --> C[Power Laboratory]
    C --> D[Final Exit Chamber]
    D --> E[Victory]
```

Each room provides a dynamic current objective. Room exits become available only after required items and puzzles are satisfied. The final bulkhead leads to the victory state rather than to a fourth room transition.

## Player Experience

The interface provides current objectives, feedback messages, live time, hints, inventory slots, room transitions, and explicit locked/unlocked exit indicators. It is designed to keep progress understandable without a separate menu or in-game map.
