# 7. Limitations and Future Improvements

## Current Limitations

### Browser Storage

- Saves exist only in `localStorage` for the current browser and origin.
- Clearing browser data removes progress.
- Private or restricted browser storage can prevent saving.
- There is no account system or cross-device synchronization.

### Device Compatibility

- The room scene is optimized as a wide illustrated world.
- On phones, the user can pan sideways and switch to a whole-room view.
- The CSS has responsive behavior, but the repository does not include a device test matrix.
- Touch, mouse, and keyboard have not been documented with automated browser tests.

### Accessibility

The interface includes labels, live regions, and dialog roles, but there is no recorded accessibility audit. Potential improvements include:

- complete focus management in dialogs
- focus trapping
- stronger contrast validation
- screen-reader end-to-end testing
- keyboard hotspot navigation

### Testing

- No unit, integration, or end-to-end test suite is installed.
- Save validation has no test fixtures.
- Puzzle answers and progression dependencies are not covered by automated tests.
- Live browser behavior is not recorded by screenshots or test reports.

### Puzzle and Difficulty Design

- The puzzle set is finite.
- The 20-minute timer is fixed by `gameConfig`.
- There is no difficulty selection.
- Hint usage is fixed to three hints per playthrough.
- There is no adaptive hint or difficulty system.

### Content

- The game contains four rooms.
- Inventory contains four items.
- Puzzle types are item use, code entry, switch sequence, and keypad entry.
- There are no dialogue characters, branching paths, or alternate endings.

### Offline and Networking

- The Next.js application can be loaded while online, but no service worker or explicit offline mode is present.
- No backend or API is implemented.
- There is no remote leaderboard or cloud save.

### Performance and Assets

- Large JPEG room/menu assets are loaded through `next/image`.
- The project does not include an asset-size audit or performance measurement.
- No unsupported performance claims are made in this documentation.

## Future Improvements

### Gameplay

- Add more rooms and puzzle categories
- Add puzzle difficulty modes
- Add optional hints or an adaptive hint system
- Add randomized non-ambiguous codes
- Add collectible lore or optional objectives
- Add multiple endings or branching routes

### Save Progress

- Add named save slots
- Export/import save data
- Add cloud saves and account authentication
- Add save timestamps and conflict handling
- Preserve settings separately from game progress

### UX and Accessibility

- Add keyboard hotspot navigation
- Improve modal focus trapping and restoration
- Add screen-reader instructions for puzzles
- Provide high-contrast and text-size settings
- Provide captions for future audiovisual clues
- Improve touch target sizing based on device testing

### Audio and Atmosphere

- Add environmental ambient audio
- Add interaction, unlock, and alert sounds
- Add optional mute and volume settings
- Respect system sound and reduced-motion preferences

### Technical Quality

- Add Vitest or Jest unit tests
- Add React Testing Library component tests
- Add Playwright end-to-end tests
- Test save corruption and storage restrictions
- Add CI build, lint, and test workflows
- Add visual regression testing
- Split and verify large asset loading with Lighthouse or similar tools

### Deployment

- Document preview deployments
- Add production smoke-test automation
- Add versioned environment and deployment configuration
- Add observability and error reporting, if future content requires it

These items are proposals only. They are not implemented in the current source.
