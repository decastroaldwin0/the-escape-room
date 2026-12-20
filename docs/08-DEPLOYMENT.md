# 8. Deployment

## Production Information

- **Hosting:** Vercel
- **Application:** https://the-escape-room-seven.vercel.app/
- **Repository:** https://github.com/decastroaldwin0/the-escape-room
- **Production branch:** `main`
- **Framework:** Next.js 16.5.3

The local Git repository is on `main`, and `origin` points to the repository above.

## Build Configuration

```bash
npm run build
npm run start
```

- `npm run build` runs the Next.js production build.
- `npm run start` serves the production output locally.

The current `package.json` build command is `next build`, and the start command is `next start`.

The Next.js configuration enables:

- Cache Components
- Partial Prefetching
- Tailwind/Turbopack CSS rules
- the `agentFeedback` experiment

## Deployment Process

A standard Vercel deployment for this repository uses:

1. Create or sign in to a Vercel account.
2. Connect the GitHub repository.
3. Import `decastroaldwin0/the-escape-room`.
4. Select Next.js as the framework.
5. Use `npm run build` as the build command.
6. Use the standard Next.js output/build configuration.
7. Deploy the `main` branch.
8. Open the assigned production URL.

The repository does not contain a Vercel configuration file or deployment transcript. The confirmed external URL and the production branch may require manual verification in the Vercel project settings.

## Continuous Deployment

Commits pushed to the production branch can trigger Vercel automatic deployment when Git integration is enabled. The repository's GitHub remote and current `main` branch support this workflow. Whether each branch and pull request has preview-deployment settings enabled is not available from the source repository and should be checked in Vercel.

## Environment Variables

No environment variables are read or referenced by the source code. No secrets are required for the current build.

If future integrations require environment variables, they should be configured in Vercel Project Settings and exposed in source code only through documented server/client boundaries.

## Production Verification

### Verified

- The production URL is responsive as an HTTP page.
- The deployed title and main-menu image reference were returned.
- A local production build completed successfully.

### Production Build Output

The verified build reported:

- Next.js 16.5.3
- successful compilation
- successful TypeScript checking
- static page generation
- routes for `/`, `/game`, `/game/continue`, and `/_not-found`

### Not Yet Recorded

The repository does not contain evidence of:

- Vercel build logs
- deployment dates
- a deployed browser interaction test
- uptime or performance measurements
- a completed desktop/mobile device test

A production smoke test should at minimum confirm:

1. `/` loads the menu artwork.
2. New Game creates a playable session.
3. Continue behaves correctly with and without a save.
4. All room assets and item images load.
5. Puzzles and inventory interactions work.
6. Save and refresh behavior works.
7. Victory and game-over routes and dialogs appear.
