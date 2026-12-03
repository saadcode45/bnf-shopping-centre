"use client";

import { useState } from "react";
import { TIKTOK, waGeneral } from "../lib/products";

// Minimal stroke icons only — no emoji, no clutter.
function IconHome() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5 9.5V21h14V9.5" />
    </svg>
  );
}
function IconGrid() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </svg>
  );
}
function IconPlay() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 4.5v15l13-7.5-13-7.5Z" />
    </svg>
  );
}
function IconChat() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12Z" />
    </svg>
  );
}
function IconPin() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

const TABS = [
  { id: "home", label: "Home", href: "#top", Icon: IconHome },
  { id: "shop", label: "Shop", href: "#shop", Icon: IconGrid },
  { id: "tiktok", label: "TikTok", href: TIKTOK, Icon: IconPlay, external: true },
  { id: "whatsapp", label: "WhatsApp", href: waGeneral, Icon: IconChat, external: true },
  { id: "visit", label: "Visit", href: "#visit", Icon: IconPin },
];

export default function TabBar() {
  const [active, setActive] = useState("home");
  return (
    <nav className="tabbar" aria-label="Store navigation">
      {TABS.map(({ id, label, href, Icon, external }) => (
        <a
          key={id}
          className={`tab${active === id ? " tab-active" : ""}`}
          href={href}
          onClick={() => setActive(id)}
          {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
        >
          <Icon />
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}
