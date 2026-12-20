# 6. Testing and QA

## Testing Methodology

The repository contains no automated test files or test-runner dependency. Therefore, this section distinguishes verified checks from proposed test cases.

### Verified Checks

| Check | Result |
|---|---|
| `npm run build` on 2026-12-20 | Passed |
| Next.js TypeScript checking | Passed |
| Static page generation | Passed: `/`, `/game`, `/game/continue`, `/_not-found` |
| `npm run lint` | Passed with no reported errors |
| Live URL HTTP/HTML fetch | Confirmed the deployed page responds and includes the THE ESCAPE ROOM title |

### Build Results

The current production build used Next.js 16.5.3 and reported:

- successful compilation
- successful TypeScript checking
- 6 static pages generated
- static routes for `/`, `/game`, `/game/continue`, and `/_not-found`
- Cache Components and Partial Prefetching enabled

## Functional Test Matrix

The following scenarios are derived from the implementation but are not confirmed as automated or recorded browser test runs.

| Test ID | Feature | Test Procedure | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| FT-01 | Main menu | Open `/` | Menu artwork and New Game, Continue, and How to Play controls appear | Live HTML title confirmed; visual interaction not recorded | Proposed |
| FT-02 | New Game | Choose New Game with no save | Fresh Awakening Room session starts | Implemented; browser run not recorded | Proposed |
| FT-03 | New Game confirmation | Start with a valid save | Confirmation dialog asks before replacement | Implemented | Proposed |
| FT-04 | Continue | Continue with no save | Continue control unavailable and direct continue launch reports no save | Implemented | Proposed |
| FT-05 | Continue | Continue with valid save | Game loads saved room and progress | Implemented validation and initialization | Proposed |
| FT-06 | Collect screwdriver | Inspect hotspot beside work desk | Item enters inventory and is selected | Implemented | Proposed |
| FT-07 | Ventilation item puzzle | Select screwdriver and inspect vent | Puzzle solved and hidden compartment revealed | Implemented | Proposed |
| FT-08 | Invalid item use | Use selected screwdriver on an unrelated object | NO EFFECT feedback appears | Implemented | Proposed |
| FT-09 | Cabinet item puzzle | Collect and select small key, inspect locker | Cabinet unlocks and keycard becomes collectible | Implemented | Proposed |
| FT-10 | Security code | Enter `4261` in terminal | Puzzle solved and maintenance clue appears | Implemented | Proposed |
| FT-11 | Invalid security code | Enter another code | Access denied and input clears | Implemented | Proposed |
| FT-12 | Fuse puzzle | Select fuse and inspect switchboard | Fuse installs | Implemented | Proposed |
| FT-13 | Circuit sequence | Activate 3, 1, 4, 2 | Power restored | Implemented | Proposed |
| FT-14 | Wrong circuit sequence | Press a wrong switch | Sequence resets and error appears | Implemented | Proposed |
| FT-15 | Final keypad | Enter 2, 4, 1, 3 | Final puzzle solves | Implemented | Proposed |
| FT-16 | Invalid keypad | Enter another complete sequence | Attempt clears with access-denied message | Implemented | Proposed |
| FT-17 | Hint | Reveal clues for current objective | Hint count decreases and clue appears | Implemented | Proposed |
| FT-18 | Hint exhaustion | Reveal more than three hints | No hints remain | Implemented | Proposed |
| FT-19 | Timer | Let countdown reach zero | Game Over dialog appears | Implemented | Proposed |
| FT-20 | Victory | Complete final bulkhead action | Victory dialog shows time and hint count | Implemented | Proposed |
| FT-21 | Restart | Use Restart or Play Again | Fresh session replaces the previous run | Implemented | Proposed |
| FT-22 | Save refresh | Refresh during gameplay | Valid save restores current room/state | Implemented | Proposed |

## Edge Cases

| Case | Implementation Behavior | Test Status |
|---|---|---|
| Missing save | Main menu disables Continue; continue route reports unavailable | Proposed browser verification |
| Corrupted save JSON | Save reader removes it and reports invalid/none | Implemented |
| Schema or progression inconsistency | Save validation rejects the save and removes it | Implemented |
| Local storage blocked | Read/write operations catch errors and show unavailable/save warning | Proposed browser verification |
| Invalid puzzle answer | Code and sequence puzzles reset or display errors | Proposed browser verification |
| Repeated item collection | Already-collected item reports ALREADY COLLECTED | Proposed browser verification |
| Browser refresh | Save is restored by launch logic | Proposed browser verification |
| Back navigation | Route behavior uses Next.js navigation and GameScreen remount logic | Proposed browser verification |
| Missing image asset | Next.js or browser image behavior may report the missing asset | Not specifically tested |
| Reduced motion | Menu and room transitions use shorter transitions | Implemented; browser preference testing proposed |

## Save Validation Coverage

`isValidSaveGame` checks:

- save version
- status
- current and unlocked rooms
- completed rooms and objectives
- item and puzzle IDs
- remaining time bounds
- hint counts and objective hint steps
- item/puzzle progression dependencies
- revealed-hint consistency
- victory, game-over, and playing status consistency

This validation is a strong code-level defense but is not covered by an automated unit test suite.

## Deployment Testing

The production URL was checked with a direct HTTP page fetch. The response confirmed the title and menu artwork reference. No login or automated interaction test is available in the repository. A manual browser pass should verify:

- all menu actions
- room image loading
- hotspot clicks
- puzzle dialogs
- save/continue behavior
- timer behavior
- victory/game-over states
- desktop and phone layouts
