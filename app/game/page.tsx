import Link from "next/link";

export default function GamePlaceholder() {
  return (
    <main className="placeholder-screen">
      <section aria-labelledby="placeholder-title" className="placeholder-card">
        <p className="placeholder-kicker">MISSION INITIALIZING</p>
        <h1 id="placeholder-title">YOUR STORY STARTS HERE</h1>
        <p>
          The escape-room experience is under construction. Your mission will
          begin here in a future update.
        </p>
        <Link className="placeholder-back" href="/">
          BACK TO MAIN MENU
        </Link>
      </section>
    </main>
  );
}
