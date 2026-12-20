# 5. AI Utilization

## AI Tools Used

The development of **THE ESCAPE ROOM** involved AI-assisted development tools to support coding, technical problem-solving, debugging, and code organization.

The tools used during development were:

- **GitHub Copilot** – Used as an AI coding assistant to support code writing, code suggestions, and implementation tasks.
- **Antigravity** – Used as an AI-assisted development environment to help with coding tasks, project improvements, and code organization.
- **ChatGPT** – Used as an assistant for technical explanations, problem-solving, development guidance, and improving implementation approaches.

These tools served as development aids. The developer remained responsible for reviewing the generated suggestions, integrating changes into the project, and checking the resulting implementation.

## AI-Assisted Development

AI assistance supported different areas of the project's development, including:

- Developing and improving React components.
- Implementing game features and gameplay-related functionality.
- Organizing room and puzzle-related code.
- Troubleshooting errors and resolving implementation issues.
- Improving responsive layouts and styling.
- Reviewing code structure and identifying maintainability improvements.

AI-generated suggestions were treated as assistance rather than automatically accepted solutions. Their suitability depended on the project's requirements and the resulting implementation.

## AI-Assisted Refactoring

### Evidence

The refactor commit `f61a74e`, titled **"implement refactor for maintanable,"** changed 27 files and significantly reorganized the game's component and styling structure.

The `app/game/components/game-screen.tsx` file was reduced through the extraction of responsibilities into smaller components and modules.

The commit's changes included:

- 77 additions
- 758 deletions
- A net reduction of 681 lines in `game-screen.tsx`

The refactoring also reorganized the game's styling into feature-specific CSS files.

New or focused modules included:

- Game header
- Hints
- Inventory
- Objectives
- Interaction feedback
- Puzzle modal and dialog
- Room view
- Transitions
- Victory and game-over states
- Shared component types

### Before-and-After Comparison

| Concern         | Before refactor                         | After refactor                               |
| --------------- | --------------------------------------- | -------------------------------------------- |
| Game UI         | Large monolithic `game-screen.tsx`      | Coordinator with focused components          |
| Styling         | Large global CSS responsibility         | Feature-specific CSS files                   |
| Shared UI types | Less clearly separated                  | Shared `types.ts` module                     |
| Room rendering  | Part of broader game markup             | Dedicated `room-view.tsx`                    |
| Inventory       | Inline UI and state presentation        | `inventory-panel.tsx` and `use-inventory.ts` |
| Puzzle UI       | Responsibilities less clearly separated | Dedicated puzzle components                  |
| End states      | Part of broader game interface          | Dedicated victory and game-over components   |

### Maintainability Improvements

The refactoring improved the separation of concerns by organizing the code into more focused areas:

- `data/` – Game-related data.
- `hooks/` – Reusable state and behavior.
- `lib/` – Supporting logic, including save and item functionality.
- `components/` – User interface components.
- `app/styles/` – Feature-specific styling.

This structure makes the code easier to navigate, maintain, and debug. It also reduces the number of responsibilities handled by the main game screen component.

## Human Review and Verification

AI assistance did not replace developer involvement. Generated suggestions and code changes required review and integration into the existing project.

Development activities included:

- Reviewing and integrating code changes.
- Using Git branches and commits to manage development.
- Refactoring components to improve maintainability.
- Checking the application through local development.
- Running the production build to verify successful compilation.
- Deploying the application using Vercel.

A successful production build confirms that the project compiles and its routes can be generated. However, it does not independently prove that every gameplay interaction works correctly.

## AI Limitations

AI-assisted development has limitations. Generated code and suggestions may contain:

- Incorrect assumptions about gameplay behavior.
- State synchronization problems.
- Invalid or unexpected save data.
- Accessibility omissions.
- Responsive layout regressions.
- Unnecessary complexity or poorly integrated refactoring.

For this reason, AI-generated work must be reviewed and tested before being considered part of the final application.

AI tools were used to support development, but the final implementation and its quality remained the developer's responsibility.
