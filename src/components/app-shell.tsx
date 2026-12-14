"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const navigation = [
  { href: "/", label: "Overview", icon: "▦" },
  { href: "/pantry", label: "My pantry", icon: "▤" },
  { href: "/recipes", label: "Recipes", icon: "✳" },
  { href: "/shopping", label: "Shopping list", icon: "🛒" },
  { href: "/meal-planner", label: "Meal planner", icon: "▦" },
  { href: "/kitchen-quest", label: "Kitchen Quest", icon: "✦" },
  { href: "/kitchen-journal", label: "Kitchen Journal", icon: "✎" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <Link className="brand" href="/">
          <span className="brand-mark"><span /></span>
          <span>Food &amp; Bloom</span>
        </Link>
        <p className="nav-caption">YOUR KITCHEN</p>
        <nav className="nav-list" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link
              className={`nav-item ${pathname === item.href ? "active" : ""}`}
              href={item.href}
              key={item.href}
            >
              <span className="nav-symbol" aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="sidebar-tip">
          <span>✦</span>
          <strong>A little less waste,<br />a lot more delicious.</strong>
          <small>Your kitchen helper, every day.</small>
        </div>
        <div className="profile">
          <div className="avatar">✿</div>
          <div><strong>My kitchen</strong><span>Your private space</span></div>
          <span className="profile-menu">···</span>
        </div>
      </aside>
      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>My kitchen</span><b>/</b><strong>{navigation.find((item) => item.href === pathname)?.label ?? "Overview"}</strong></div>
          <div className="topbar-actions"><span className="today-label">A fresh start to a delicious day</span><button className="icon-button" aria-label="Notifications">♧<i /></button></div>
        </header>
        <div className="content">{children}</div>
      </main>
    </div>
  );
}
