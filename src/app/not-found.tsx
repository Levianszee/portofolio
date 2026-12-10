import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main-content" className="not-found-page" tabIndex={-1}>
      <div>
        <span className="mono">404 / PAGE NOT FOUND</span>
        <h1>This page isn’t here.</h1>
        <p>The address may be old, or the project has been removed.</p>
        <Link href="/">Return to the portfolio <span aria-hidden="true">→</span></Link>
      </div>
    </main>
  );
}
