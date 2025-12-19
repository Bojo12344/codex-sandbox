import "./globals.css";
import Link from "next/link";
import React from "react";

export const metadata = {
  title: "Twitch AI Moderator",
  description: "Moderation dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="container">
          <header className="card">
            <h1>Twitch AI Moderator</h1>
            <nav className="nav">
              <Link href="/dashboard/logs">Logs</Link>
              <Link href="/dashboard/settings">Settings</Link>
              <Link href="/dashboard/quiz">Quiz</Link>
              <Link href="/dashboard/sandbox">Sandbox</Link>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
