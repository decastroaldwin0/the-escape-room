# THE ESCAPE ROOM

THE ESCAPE ROOM is a browser-based, single-player escape-room puzzle game built with Next.js. The player explores four illustrated industrial rooms, collects tools and a security keycard, solves item-based and logic puzzles, and restores facility power before a 20-minute countdown ends.

**Genre:** Puzzle, point-and-click adventure

**Purpose:** A complete web game project demonstrating route-based navigation, React state management, browser persistence, responsive UI design, puzzle progression, and AI-assisted software development.

## Main Features

- Four sequential rooms: Awakening Room, Security Office, Power Laboratory, and Final Exit Chamber
- Environmental hotspots for inspection, item collection, puzzle access, and exits
- Inventory with four collectible items
- Six puzzle mechanics covering tool use, access codes, switch sequences, and keypad entry
- Three-use hint system with objective-specific clues
- 20-minute countdown and game-over state
- Local save/load through browser storage
- Victory screen with remaining time and hint usage
- Desktop and mobile layouts
- Reduced-motion support and accessible status/dialog elements

## Live Application

- Production: https://the-escape-room-seven.vercel.app/
- Repository: https://github.com/decastroaldwin0/the-escape-room

## Screens and Artwork

The project includes actual illustrated game assets:

![Main menu artwork](public/images/main%20menue.jpeg)

![Awakening Room](public/images/rooms/awakening-room.jpeg)

![Security Office](public/images/rooms/security-office.jpeg)

![Power Laboratory](public/images/rooms/power-laboratory.jpeg)

![Final Exit Chamber](public/images/rooms/final-exit-chamber.jpeg)

## Technology

- Next.js 16.5.3
- React 19.3.1
- React DOM 19.3.1
- TypeScript 5
- Tailwind CSS 4.3.3
- CSS modules are not used; component styles are organized in `app/styles/*.css`
- Next.js Font (`Geist` and `Geist Mono`)
- Browser `localStorage` and `sessionStorage`

## Prerequisites

- Node.js with npm
- A current browser
- Internet access for npm package installation

## Installation

```bash
git clone https://github.com/decastroaldwin0/the-escape-room.git
cd the-escape-room
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Build

```bash
npm run build
npm run start
```

- `npm run build` creates an optimized production build and runs Next.js compilation and TypeScript checking.
- `npm run start` serves the completed production build locally.

Additional checks:

```bash
npm run lint
```

## Project Structure

```text
app/
├── page.tsx                  # Main menu route
├── layout.tsx                # Root layout and fonts
├── globals.css               # Global imports and variables
├── components/
│   └── main-menu.tsx         # Menu, save status, and dialogs
├── game/
│   ├── page.tsx              # New-game route
│   ├── continue/page.tsx     # Continue route
│   ├── components/           # Game UI and puzzle components
│   ├── data/                 # Rooms, puzzles, items, objectives, hints
│   ├── hooks/                # Inventory, puzzle, and hint state hooks
│   └── lib/                  # Save validation and item logic
└── styles/                   # Feature-specific CSS
public/
└── images/
    ├── main menue.jpeg
    ├── rooms/
    └── items/
docs/
└── 01-GAME-CONCEPT.md
    02-GAME-DESIGN.md
    03-TECHNICAL-ARCHITECTURE.md
    04-GAMEPLAY-GUIDE.md
    05-AI-UTILIZATION.md
    06-TESTING-AND-QA.md
    07-LIMITATIONS-AND-FUTURE-IMPROVEMENTS.md
    08-DEPLOYMENT.md
```

## Documentation

- [Game Concept](docs/01-GAME-CONCEPT.md)
- [Game Design](docs/02-GAME-DESIGN.md)
- [Technical Architecture](docs/03-TECHNICAL-ARCHITECTURE.md)
- [Gameplay Guide](docs/04-GAMEPLAY-GUIDE.md)
- [AI Utilization](docs/05-AI-UTILIZATION.md)
- [Testing and QA](docs/06-TESTING-AND-QA.md)
- [Limitations and Future Improvements](docs/07-LIMITATIONS-AND-FUTURE-IMPROVEMENTS.md)
- [Deployment](docs/08-DEPLOYMENT.md)

## Deployment

The application is hosted on Vercel and deployed from the `main` branch in the linked GitHub repository. Vercel runs `npm run build` and serves the generated Next.js application. No environment variables are currently referenced by the source code.

## Known Limitations

- Progress is stored only in the current browser.
- No automated test suite is included in the repository.
- A timer and hint system is single-player and not synchronized across devices.
- Puzzle and environment content is finite.
- The live application can be reviewed from the production URL, but the repository does not contain a recorded automated browser test report.
