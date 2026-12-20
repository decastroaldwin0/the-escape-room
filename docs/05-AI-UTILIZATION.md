# 5. AI Utilization

## Scope of Available Evidence

The repository shows Git commits and current source code, but it does not record the names of AI tools, prompts, model versions, or a complete development session log. This document therefore describes only activities supported by commit history and source evidence. It does not invent a tool or claim specific AI-generated features.

## AI-Assisted Development

The project was developed in stages represented by feature branches and merge commits:

- puzzle-system implementation
- timer and hint implementation
- save/load and victory implementation
- responsive layout implementation
- maintainability-oriented refactoring
- main-menu design implementation

AI assistance plausibly supported code generation and technical problem-solving, but the repository alone does not identify exact AI tools or which commits used AI. Human oversight is evident only from the committed implementation and subsequent refactor; the documentation should not assign unsupported claims to a named assistant.

Based on the implemented code, AI-assisted work could have included:

- generating React components and data models
- implementing room and puzzle definitions
- debugging state and navigation behavior
- organizing CSS and responsive behavior
- adding validation and persistence

These are documented areas of contribution, not verified transcripts of AI behavior.

## AI-Assisted Refactoring

### Evidence

The refactor commit `f61a74e` is titled “implement refactor for maintanable.” It changed 27 files and removed 835 lines from `app/game/components/game-screen.tsx` as represented by the numstat comparison:

- 77 additions
- 758 deletions
- net reduction of 681 lines

The commit also replaced a 3,726-line-deletion/12-line-addition section in `app/globals.css` with 12 feature-specific style files.

The commit added focused modules for:

- game header
- hints
- inventory
- objectives
- interaction feedback
- puzzle modal and dialog
- room view
- transitions
- victory and game-over states
- shared component types

## Before-and-After Comparison

| Concern | Before refactor | After refactor |
|---|---|---|
| Game UI | Large monolithic `game-screen.tsx` | Coordinator plus focused components |
| Styling | Large global CSS responsibility | Feature-specific files imported by `globals.css` |
| Shared UI types | Embedded or broadly scoped | `app/game/components/types.ts` |
| Room rendering | Part of broader game markup | `room-view.tsx` |
| Inventory | Inline UI/state presentation | `inventory-panel.tsx` and `use-inventory.ts` |
| Puzzle UI | Monolithic or separate less clearly | Puzzle modal, dialog, and panels |
| End states | Inline markup | Dedicated victory/game-over components |

The exact pre-refactor line count and complete diff are available in Git history, but no repository report identifies the AI coding agent or its prompt. The commit evidence is sufficient to verify the structural result.

## Maintainability Improvements

The refactor improves separation of concerns:

- static data is in `data/`
- reusable state behavior is in `hooks/`
- save and item logic is in `lib/`
- visual components are in `components/`
- feature CSS is in `app/styles/`

This makes it easier to locate puzzle, inventory, hint, and save behavior. It also reduces the number of responsibilities owned by the game session coordinator.

## Functionality Preservation

The refactor occurred after puzzle, timer, hint, save/load, and victory features were added. The current source retains those features. The current production build successfully compiles and generates all routes, so the refactor is consistent with preserved Next.js integration. Direct end-to-end browser test evidence is not recorded in the repository.

## Human Oversight

The repository demonstrates human review and commit-level control through:

- feature branch and merge workflow
- source review and follow-up commits
- responsive layout and final menu design commits
- the maintainability refactor commit
- the project’s current production build and deployment

Developer confirmation is still needed for:

- which AI tools were used
- whether separate AI agents handled generation and refactoring
- review procedures for individual AI suggestions
- whether AI tools generated tests or only source code

## AI Limitations

AI assistance may introduce:

- incorrect assumptions about gameplay behavior
- state synchronization bugs
- invalid save data
- accessibility omissions
- CSS responsive regressions
- overcomplicated or poorly integrated refactors

For this project, verification should include compilation, linting, focused functional tests, manual browser testing, and save-data edge testing. The repository currently records build and lint checks, but not an automated test suite or a completed browser test matrix.
