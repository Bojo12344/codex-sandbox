import Link from "next/link";

export default function HomePage() {
  return (
    <div className="card">
      <h2>Welcome</h2>
      <p>Use the navigation to view logs, adjust settings, complete the onboarding quiz, or run sandbox judgments.</p>
      <div className="nav">
        <Link href="/dashboard/logs">Open Logs</Link>
        <Link href="/dashboard/settings">Adjust Settings</Link>
      </div>
    </div>
  );
}
