#!/usr/bin/env node
/**
 * Md. Shamsuddoha — Bespoke Dual-Theme Kinetic SVG Engine (v4)
 * - Engineered on a 1000px viewport so text renders razor-sharp and large on GitHub (~896px)
 * - Dedicated separate Light Theme art direction: crisp high-contrast ink, elevated drop-shadow
 *   white cards on cool slate-alabaster canvas, and vivid colored/holographic animation beams
 *   (never invisible white-on-white!).
 * - Zero dependencies; auto-syncs live GitHub metrics via GitHub Actions every 12h.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const ASSETS_DIR = path.join(ROOT, "assets");
fs.mkdirSync(ASSETS_DIR, { recursive: true });

const USERNAME = process.env.GITHUB_USERNAME || "shamsuddoha123";
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || "";

const THEMES = {
  dark: {
    mode: "dark",
    bg0: "#09090b",
    bg1: "#111118",
    bgCard: "#15151f",
    bgPill: "#1e1e2b",
    fg: "#f8f5ef",
    fgSoft: "#d4cfc4",
    muted: "#9a958b",
    border: "rgba(248,245,239,0.14)",
    borderStrong: "rgba(248,245,239,0.24)",
    grid: "rgba(248,245,239,0.05)",
    accent: "#f97316",
    accentSoft: "#fb923c",
    accent2: "#14b8a6",
    accent2Soft: "#2dd4bf",
    accent3: "#facc15",
    silver: "#cbd5e1",
    bronze: "#f59e0b",
    glow1: "#f97316",
    glow2: "#14b8a6",
    auroraOp1: "0.32",
    auroraOp2: "0.30",
    scanBeamColor: "#2dd4bf",
    scanBeamOp: "0.22",
    cardGlintColor: "#ffffff",
    cardGlintOp: "0.14",
    barGlintColor: "#ffffff",
    barGlintOp: "0.48",
    btnGlintColor: "#ffffff",
    btnGlintOp: "0.22",
    termBg: "#0d0d14",
    termBar: "#171722",
    barTrack: "#242433",
    scanHighlight: "rgba(249,115,22,0.13)",
    crtSweepColor: "#2dd4bf",
    crtSweepOp: "0.11",
    cardShadow: "rgba(0,0,0,0.45)",
    radarStrokeW: "1.4",
    radarOp: "0.75",
    sparkOp: "0.9",
    nameStops: ["#f8f5ef", "#f97316", "#2dd4bf", "#f8f5ef", "#facc15", "#f97316"],
    wave1Op: "0.40",
    wave2Op: "0.30",
    wave3Op: "0.22",
    footerPillBg: "rgba(9,9,11,0.58)",
    footerPillText: "#f8f5ef",
  },
  // Dedicated high-contrast, ultra-clear Light Mode art direction
  light: {
    mode: "light",
    bg0: "#eef2f6",
    bg1: "#f8fafc",
    bgCard: "#ffffff",
    bgPill: "#e2e8f0",
    fg: "#090d16",
    fgSoft: "#1e293b",
    muted: "#334155",
    border: "#cbd5e1",
    borderStrong: "#94a3b8",
    grid: "rgba(15,23,42,0.065)",
    accent: "#ea580c",
    accentSoft: "#c2410c",
    accent2: "#0d9488",
    accent2Soft: "#0f766e",
    accent3: "#d97706",
    silver: "#475569",
    bronze: "#b45309",
    glow1: "#f97316",
    glow2: "#0d9488",
    auroraOp1: "0.26",
    auroraOp2: "0.24",
    // Vibrant colored animated sweeps so motion is crystal clear on light surfaces!
    scanBeamColor: "#0d9488",
    scanBeamOp: "0.20",
    cardGlintColor: "#ea580c",
    cardGlintOp: "0.18",
    barGlintColor: "#ffffff",
    barGlintOp: "0.75",
    btnGlintColor: "#ea580c",
    btnGlintOp: "0.24",
    termBg: "#ffffff",
    termBar: "#e2e8f0",
    barTrack: "#cbd5e1",
    scanHighlight: "rgba(234,88,12,0.14)",
    crtSweepColor: "#0d9488",
    crtSweepOp: "0.16",
    cardShadow: "rgba(15,23,42,0.10)",
    radarStrokeW: "2.2",
    radarOp: "0.95",
    sparkOp: "1",
    nameStops: ["#090d16", "#c2410c", "#0f766e", "#090d16", "#b45309", "#ea580c"],
    wave1Op: "0.55",
    wave2Op: "0.42",
    wave3Op: "0.30",
    footerPillBg: "rgba(255,255,255,0.92)",
    footerPillText: "#090d16",
  },
};

const SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif";
const MONO = "'Cascadia Code', 'JetBrains Mono', 'Fira Code', 'SFMono-Regular', Consolas, 'Liberation Mono', monospace";

function esc(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

const FALLBACK_METRICS = {
  publicRepos: 52,
  originalRepos: 51,
  followers: 8,
  totalStars: 0,
  totalForks: 2,
  updatedLabel: "LIVE · SYNCED",
  languages: [
    { name: "Dart / Flutter", pct: 33.0, color: "#0284C7" },
    { name: "TypeScript / Web", pct: 20.8, color: "#EA580C" },
    { name: "Python & ML", pct: 20.6, color: "#0D9488" },
    { name: "C / C++ Systems", pct: 14.6, color: "#D97706" },
    { name: "Java / SQL / PHP", pct: 11.0, color: "#7C3AED" },
  ],
};

async function fetchLiveMetrics() {
  if (process.env.SKIP_FETCH === "1") return FALLBACK_METRICS;

  const headers = {
    "User-Agent": "shamsuddoha123-profile-builder",
    Accept: "application/vnd.github+json",
  };
  if (GITHUB_TOKEN) headers.Authorization = `Bearer ${GITHUB_TOKEN}`;

  try {
    const userRes = await fetch(`https://api.github.com/users/${USERNAME}`, { headers });
    if (!userRes.ok) throw new Error(`User API ${userRes.status}`);
    const user = await userRes.json();

    const reposRes = await fetch(
      `https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed`,
      { headers }
    );
    if (!reposRes.ok) throw new Error(`Repos API ${reposRes.status}`);
    const repos = await reposRes.json();

    const own = repos.filter((r) => !r.fork);
    const totalStars = own.reduce((a, r) => a + (r.stargazers_count || 0), 0);
    const totalForks = own.reduce((a, r) => a + (r.forks_count || 0), 0);

    const rawLangs = {};
    const sample = GITHUB_TOKEN ? own : own.slice(0, 18);
    for (const repo of sample) {
      try {
        const lRes = await fetch(repo.languages_url, { headers });
        if (!lRes.ok) continue;
        const lData = await lRes.json();
        for (const [k, v] of Object.entries(lData)) {
          rawLangs[k] = (rawLangs[k] || 0) + Number(v);
        }
      } catch {
        // skip individual repo error
      }
    }

    const buckets = {
      "Dart / Flutter": rawLangs.Dart || 0,
      "Python & ML": (rawLangs.Python || 0) + Math.round((rawLangs["Jupyter Notebook"] || 0) * 0.45),
      "TypeScript / Web":
        (rawLangs.TypeScript || 0) +
        (rawLangs.JavaScript || 0) +
        (rawLangs.HTML || 0) +
        (rawLangs.CSS || 0),
      "C / C++ Systems": (rawLangs["C++"] || 0) + (rawLangs.C || 0),
      "Java / SQL / PHP":
        (rawLangs.Java || 0) + (rawLangs.PLpgSQL || 0) + (rawLangs.PHP || 0) + (rawLangs.Kotlin || 0),
    };

    const palette = {
      "Dart / Flutter": "#0284C7",
      "Python & ML": "#0D9488",
      "TypeScript / Web": "#EA580C",
      "C / C++ Systems": "#D97706",
      "Java / SQL / PHP": "#7C3AED",
    };

    const totalBytes = Object.values(buckets).reduce((a, b) => a + b, 0);
    let languages = FALLBACK_METRICS.languages;
    if (totalBytes > 0) {
      languages = Object.entries(buckets)
        .map(([name, val]) => ({
          name,
          pct: Math.max(2.0, Number(((val / totalBytes) * 100).toFixed(1))),
          color: palette[name],
        }))
        .sort((a, b) => b.pct - a.pct);
      const sum = languages.reduce((a, l) => a + l.pct, 0);
      languages = languages.map((l, idx) => ({
        ...l,
        pct:
          idx === 0
            ? Number(
                (
                  100 -
                  languages
                    .slice(1)
                    .reduce((a, x) => a + Number(((x.pct / sum) * 100).toFixed(1)), 0)
                ).toFixed(1)
              )
            : Number(((l.pct / sum) * 100).toFixed(1)),
      }));
    }

    const now = new Date();
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    const updatedLabel = `SYNCED ${months[now.getUTCMonth()]} ${String(now.getUTCDate()).padStart(2, "0")}, ${now.getUTCFullYear()}`;

    return {
      publicRepos: user.public_repos ?? own.length,
      originalRepos: own.length,
      followers: user.followers ?? 8,
      totalStars,
      totalForks,
      updatedLabel,
      languages,
    };
  } catch (err) {
    console.warn("Using fallback GitHub metrics:", err.message);
    return FALLBACK_METRICS;
  }
}

/* ============================================================================
   1. HERO BANNER (1000 x 404) — CRISP LARGE TYPOGRAPHY + HIGH-CONTRAST MOTION
   ============================================================================ */
function buildHeroSvg(t, metrics) {
  const isLight = t.mode === "light";
  const roles = [
    "Full Stack Developer · Next.js · NestJS · TS",
    "Flutter Mobile Architect · Cross-Platform",
    "Applied AI / ML & Computer Vision Builder",
    "Software Engineer · Clean & Scalable Systems",
  ];

  const statsPills = [
    { val: `${metrics.publicRepos}+`, lbl: "PUBLIC REPOS", col: t.accent },
    { val: "9+", lbl: "SHIPPED APPS", col: t.accent2 },
    { val: "6", lbl: "AWARDS WON", col: t.accent3 },
    { val: "15+", lbl: "CORE TECH", col: isLight ? "#7C3AED" : t.accentSoft },
  ];

  const stars = [
    [82, 82, 2.2, 2.3],
    [230, 62, 1.9, 3.0],
    [420, 72, 2.4, 2.1],
    [615, 66, 2.0, 2.7],
    [930, 82, 2.5, 2.2],
    [960, 200, 2.1, 2.9],
    [940, 315, 2.3, 2.4],
    [660, 355, 2.2, 2.6],
    [160, 366, 2.1, 2.8],
  ];

  const risingSparks = [
    [120, 386, 2.6, 4.6, 0, t.accent],
    [340, 390, 2.3, 5.2, 1.2, t.accent2],
    [570, 388, 2.6, 4.9, 2.3, t.accent3],
    [720, 392, 2.4, 4.4, 0.7, t.accent2],
    [905, 386, 2.7, 5.0, 1.8, t.accent],
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="404" viewBox="0 0 1000 404" fill="none">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1000" y2="404" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="50%" stop-color="${t.bg1}"/>
      <stop offset="100%" stop-color="${t.bg0}"/>
    </linearGradient>

    <radialGradient id="aurora1" cx="20%" cy="20%" r="54%">
      <stop offset="0%" stop-color="${t.glow1}" stop-opacity="${t.auroraOp1}"/>
      <stop offset="55%" stop-color="${t.glow1}" stop-opacity="${isLight ? "0.08" : "0.08"}"/>
      <stop offset="100%" stop-color="${t.glow1}" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="aurora2" cx="82%" cy="74%" r="54%">
      <stop offset="0%" stop-color="${t.glow2}" stop-opacity="${t.auroraOp2}"/>
      <stop offset="55%" stop-color="${t.glow2}" stop-opacity="${isLight ? "0.08" : "0.07"}"/>
      <stop offset="100%" stop-color="${t.glow2}" stop-opacity="0"/>
    </radialGradient>

    <linearGradient id="scanBand" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.scanBeamColor}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.scanBeamColor}" stop-opacity="${t.scanBeamOp}"/>
      <stop offset="100%" stop-color="${t.scanBeamColor}" stop-opacity="0"/>
    </linearGradient>

    <linearGradient id="nameGrad" x1="0%" y1="0%" x2="200%" y2="0%">
      <stop offset="0%" stop-color="${t.nameStops[0]}"/>
      <stop offset="28%" stop-color="${t.nameStops[1]}"/>
      <stop offset="48%" stop-color="${t.nameStops[2]}"/>
      <stop offset="66%" stop-color="${t.nameStops[3]}"/>
      <stop offset="86%" stop-color="${t.nameStops[4]}"/>
      <stop offset="100%" stop-color="${t.nameStops[5]}"/>
      <animate attributeName="x1" values="-100%;100%" dur="5s" repeatCount="indefinite"/>
      <animate attributeName="x2" values="100%;300%" dur="5s" repeatCount="indefinite"/>
    </linearGradient>

    <linearGradient id="accentLine" x1="0" y1="0" x2="1000" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0.1"/>
      <stop offset="25%" stop-color="${t.accent}" stop-opacity="1"/>
      <stop offset="50%" stop-color="${t.accent3}" stop-opacity="1"/>
      <stop offset="75%" stop-color="${t.accent2}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${t.accent2}" stop-opacity="0.1"/>
    </linearGradient>

    <linearGradient id="topBeam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accent2}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0"/>
    </linearGradient>

    <radialGradient id="coreOrb" cx="35%" cy="30%" r="68%">
      <stop offset="0%" stop-color="${isLight ? "#ffedd5" : "#fff4e6"}"/>
      <stop offset="28%" stop-color="${t.accent}"/>
      <stop offset="66%" stop-color="${isLight ? "#c2410c" : "#ea580c"}"/>
      <stop offset="100%" stop-color="${t.accent2}"/>
    </radialGradient>

    <linearGradient id="ringStroke" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="1"/>
      <stop offset="50%" stop-color="${t.accent2}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${t.accent3}" stop-opacity="1"/>
    </linearGradient>

    <linearGradient id="ringStroke2" x1="100%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${t.accent2}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="${isLight ? "0.75" : "0.45"}"/>
    </linearGradient>

    <pattern id="draftGrid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="${t.grid}" stroke-width="1"/>
    </pattern>

    <filter id="cardSh" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="${t.cardShadow}"/>
    </filter>

    <filter id="softGlow" x="-45%" y="-45%" width="190%" height="190%">
      <feGaussianBlur stdDeviation="${isLight ? "4" : "7"}" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>

    <clipPath id="frameClip">
      <rect x="1" y="1" width="998" height="402" rx="20"/>
    </clipPath>
  </defs>

  <style>
    .scan-beam { animation: scanMove 5.8s ease-in-out infinite; }
    @keyframes scanMove {
      0%   { transform: translateX(-240px); opacity: 0; }
      14%  { opacity: 1; }
      86%  { opacity: 1; }
      100% { transform: translateX(1060px); opacity: 0; }
    }
    .pulse-dot { animation: pulseFade 1.4s ease-in-out infinite; }
    @keyframes pulseFade { 0%, 100% { opacity: 1; } 50% { opacity: 0.25; } }

    .role-0 { animation: roleCycle 14s ease-in-out infinite 0s; }
    .role-1 { animation: roleCycle 14s ease-in-out infinite -10.5s; }
    .role-2 { animation: roleCycle 14s ease-in-out infinite -7s; }
    .role-3 { animation: roleCycle 14s ease-in-out infinite -3.5s; }
    @keyframes roleCycle {
      0%   { opacity: 1; transform: translateY(0px); }
      20%  { opacity: 1; transform: translateY(0px); }
      24%  { opacity: 0; transform: translateY(-9px); }
      95%  { opacity: 0; transform: translateY(9px); }
      100% { opacity: 1; transform: translateY(0px); }
    }

    .caret-blink { animation: blink 0.8s step-end infinite; }
    @keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }

    .wave-dash { stroke-dasharray: 22 10; animation: dashFlow 2.0s linear infinite; }
    @keyframes dashFlow { to { stroke-dashoffset: -128; } }

    .float-core { animation: floatY 4.0s ease-in-out infinite; }
    .bob-1 { animation: bobSm 3.4s ease-in-out infinite 0s; }
    .bob-2 { animation: bobSm 3.8s ease-in-out infinite 0.8s; }
    .bob-3 { animation: bobSm 3.6s ease-in-out infinite 1.6s; }
    .bob-4 { animation: bobSm 4.0s ease-in-out infinite 2.4s; }
    @keyframes floatY { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-8px); } }
    @keyframes bobSm  { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-5px); } }
  </style>

  <g clip-path="url(#frameClip)">
    <rect width="1000" height="404" fill="url(#bgGrad)"/>
    <rect width="1000" height="404" fill="url(#draftGrid)"/>

    <!-- Drifting Aurora Orbs -->
    <ellipse cx="190" cy="70" rx="410" ry="240" fill="url(#aurora1)">
      <animate attributeName="cx" values="150;270;150" dur="9s" repeatCount="indefinite"/>
      <animate attributeName="cy" values="55;120;55" dur="7.5s" repeatCount="indefinite"/>
    </ellipse>
    <ellipse cx="830" cy="310" rx="390" ry="230" fill="url(#aurora2)">
      <animate attributeName="cx" values="860;740;860" dur="10s" repeatCount="indefinite"/>
      <animate attributeName="cy" values="325;250;325" dur="8.5s" repeatCount="indefinite"/>
    </ellipse>

    <!-- Sweeping Vertical Holographic Scan Band -->
    <rect class="scan-beam" x="0" y="0" width="180" height="404" fill="url(#scanBand)"/>

    <!-- Twinkling Starfield -->
    ${stars
      .map(
        ([cx, cy, r, dur], i) => `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${i % 3 === 0 ? t.accent : i % 3 === 1 ? t.accent2 : t.accent3}">
      <animate attributeName="opacity" values="${t.sparkOp};0.15;${t.sparkOp}" dur="${dur}s" repeatCount="indefinite"/>
      <animate attributeName="r" values="${r};${(r * 1.45).toFixed(1)};${r}" dur="${dur}s" repeatCount="indefinite"/>
    </circle>`
      )
      .join("")}

    <!-- Rising Ambient Sparks -->
    ${risingSparks
      .map(
        ([x, y, r, dur, delay, col]) => `
    <circle cx="${x}" cy="${y}" r="${r}" fill="${col}">
      <animate attributeName="cy" values="${y};58" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;${t.sparkOp};0" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/>
    </circle>`
      )
      .join("")}

    <!-- Top Status Chrome -->
    <rect x="0" y="0" width="1000" height="44" fill="${t.termBar}"/>
    <line x1="0" y1="44" x2="1000" y2="44" stroke="${t.border}" stroke-width="1.2"/>
    <line x1="0" y1="1.5" x2="1000" y2="1.5" stroke="url(#accentLine)" stroke-width="3"/>
    <rect x="-180" y="0" width="180" height="3.5" fill="url(#topBeam)">
      <animate attributeName="x" values="-180;1060" dur="3.8s" repeatCount="indefinite"/>
    </rect>

    <!-- Window Dots & Status -->
    <circle cx="26" cy="22" r="5.5" fill="${t.accent}"/>
    <circle cx="44" cy="22" r="5.5" fill="${t.accent3}"/>
    <circle cx="62" cy="22" r="5.5" fill="${t.accent2}"/>
    <circle class="pulse-dot" cx="92" cy="22" r="4.5" fill="#16a34a"/>
    <text x="105" y="26.5" font-family="${MONO}" font-size="12.5" font-weight="700" letter-spacing="1.1" fill="${t.fg}">SHAMSUDDOHA // DEV STUDIO</text>

    <!-- Live Equalizer Bars -->
    <g transform="translate(622, 13)">
      ${[
        [0, 17, "0.85s", t.accent],
        [6, 17, "0.60s", t.accentSoft],
        [12, 17, "1.05s", t.accent2],
        [18, 17, "0.70s", t.accent2Soft],
        [24, 17, "0.90s", t.accent3],
      ]
        .map(
          ([x, maxH, dur, col]) => `
      <rect x="${x}" y="4" width="3.5" height="12" rx="1.75" fill="${col}">
        <animate attributeName="height" values="4;${maxH};6;14;4" dur="${dur}" repeatCount="indefinite"/>
        <animate attributeName="y" values="13;0;11;3;13" dur="${dur}" repeatCount="indefinite"/>
      </rect>`
        )
        .join("")}
    </g>
    <text x="974" y="26.5" text-anchor="end" font-family="${MONO}" font-size="12.5" font-weight="700" letter-spacing="0.7" fill="${t.accent2Soft}">NOAKHALI, BD · IIT NSTU</text>

    <!-- LEFT CONTENT STAGE -->
    <g transform="translate(42, 70)">
      <!-- Eyebrow Pill -->
      <rect x="0" y="0" width="352" height="30" rx="15" fill="${t.bgCard}" stroke="${t.borderStrong}" stroke-width="1.2" ${isLight ? 'filter="url(#cardSh)"' : ""}/>
      <circle cx="17" cy="15" r="4.5" fill="${t.accent}">
        <animate attributeName="r" values="3.5;5.8;3.5" dur="1.7s" repeatCount="indefinite"/>
      </circle>
      <text x="31" y="19.5" font-family="${MONO}" font-size="11.5" font-weight="700" letter-spacing="1.0" fill="${t.fgSoft}">HELLO WORLD · BUILDING SYSTEMS</text>

      <!-- Large Display Name -->
      <text x="0" y="88" font-family="${SANS}" font-size="54" font-weight="800" letter-spacing="-1.4" fill="url(#nameGrad)">Md. Shamsuddoha</text>

      <!-- Subtitle -->
      <text x="2" y="118" font-family="${MONO}" font-size="14" font-weight="700" letter-spacing="0.4" fill="${t.muted}">@shamsuddoha123 · Full-Stack Web, Flutter &amp; Applied AI</text>

      <!-- Animated Role Bar -->
      <rect x="0" y="136" width="584" height="48" rx="12" fill="${t.termBg}" stroke="${t.borderStrong}" stroke-width="1.3" ${isLight ? 'filter="url(#cardSh)"' : ""}/>
      <rect x="0" y="136" width="5" height="48" rx="2.5" fill="${t.accent}">
        <animate attributeName="fill" values="${t.accent};${t.accent2};${t.accent3};${t.accent}" dur="6s" repeatCount="indefinite"/>
      </rect>
      <text x="18" y="165.5" font-family="${MONO}" font-size="15.5" font-weight="800" fill="${t.accent2}">&gt;_</text>

      <g font-family="${MONO}" font-size="15" font-weight="700" fill="${t.fg}">
        ${roles
          .map((role, idx) => `<text class="role-${idx}" x="48" y="165.5">${esc(role)}</text>`)
          .join("\n        ")}
      </g>
      <rect class="caret-blink" x="558" y="151" width="9.5" height="19" rx="2" fill="${t.accent}"/>

      <!-- 4 Bold Stat Cards -->
      <g transform="translate(0, 202)">
        ${statsPills
          .map((s, i) => {
            const x = i * 149;
            return `
        <g transform="translate(${x}, 0)">
          <rect width="138" height="72" rx="13" fill="${t.bgCard}" stroke="${t.borderStrong}" stroke-width="1.2" ${isLight ? 'filter="url(#cardSh)"' : ""}/>
          <rect x="10" y="1" width="42" height="3.5" rx="1.75" fill="${s.col}">
            <animate attributeName="x" values="10;86;10" dur="${(3.4 + i * 0.5).toFixed(1)}s" repeatCount="indefinite"/>
          </rect>
          <text x="14" y="38" font-family="${SANS}" font-size="27" font-weight="800" fill="${t.fg}">${esc(s.val)}</text>
          <text x="14" y="58" font-family="${MONO}" font-size="11" font-weight="700" letter-spacing="0.5" fill="${t.muted}">${esc(s.lbl)}</text>
        </g>`;
          })
          .join("")}
      </g>
    </g>

    <!-- RIGHT SIDE HYPER-ANIMATED 3D ORBITAL CORE (Bold & unmistakable in BOTH Light & Dark!) -->
    <g transform="translate(806, 212)">
      <!-- Triple High-Visibility Radar Pulse Ripples -->
      <circle cx="0" cy="0" r="56" stroke="${t.accent}" stroke-width="${t.radarStrokeW}" fill="none">
        <animate attributeName="r" values="52;142" dur="3.4s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="${t.radarOp};0" dur="3.4s" repeatCount="indefinite"/>
      </circle>
      <circle cx="0" cy="0" r="56" stroke="${t.accent2}" stroke-width="${t.radarStrokeW}" fill="none">
        <animate attributeName="r" values="52;142" dur="3.4s" begin="1.13s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="${t.radarOp};0" dur="3.4s" begin="1.13s" repeatCount="indefinite"/>
      </circle>
      <circle cx="0" cy="0" r="56" stroke="${t.accent3}" stroke-width="${t.radarStrokeW}" fill="none">
        <animate attributeName="r" values="52;142" dur="3.4s" begin="2.26s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="${t.radarOp};0" dur="3.4s" begin="2.26s" repeatCount="indefinite"/>
      </circle>

      <!-- Dual Counter-Rotating Calibration Dials -->
      <circle cx="0" cy="0" r="134" stroke="${t.borderStrong}" stroke-width="${isLight ? "1.6" : "1.2"}" stroke-dasharray="6 7" fill="none">
        <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="28s" repeatCount="indefinite"/>
      </circle>
      <circle cx="0" cy="0" r="118" stroke="${t.accent2}" stroke-opacity="${isLight ? "0.55" : "0.35"}" stroke-width="1.5" stroke-dasharray="14 10" fill="none">
        <animateTransform attributeName="transform" type="rotate" from="360 0 0" to="0 0 0" dur="18s" repeatCount="indefinite"/>
      </circle>

      <!-- Gyroscopic Orbit Ring 1 -->
      <g transform="rotate(-24)">
        <ellipse cx="0" cy="0" rx="126" ry="48" stroke="url(#ringStroke)" stroke-width="${isLight ? "2.6" : "2.1"}" fill="none"/>
        <circle r="7.5" fill="${t.accent}" stroke="${isLight ? "#ffffff" : "none"}" stroke-width="${isLight ? "1.5" : "0"}" filter="url(#softGlow)">
          <animateMotion dur="5.0s" repeatCount="indefinite" path="M -126 0 A 126 48 0 1 0 126 0 A 126 48 0 1 0 -126 0"/>
        </circle>
        <circle r="4.2" fill="${t.accent3}" opacity="0.8">
          <animateMotion dur="5.0s" begin="-0.15s" repeatCount="indefinite" path="M -126 0 A 126 48 0 1 0 126 0 A 126 48 0 1 0 -126 0"/>
        </circle>
      </g>

      <!-- Gyroscopic Orbit Ring 2 -->
      <g transform="rotate(34)">
        <ellipse cx="0" cy="0" rx="118" ry="44" stroke="url(#ringStroke2)" stroke-width="${isLight ? "2.4" : "1.9"}" stroke-dasharray="12 6" fill="none"/>
        <circle r="7" fill="${t.accent2}" stroke="${isLight ? "#ffffff" : "none"}" stroke-width="${isLight ? "1.5" : "0"}" filter="url(#softGlow)">
          <animateMotion dur="6.4s" repeatCount="indefinite" path="M 118 0 A 118 44 0 1 1 -118 0 A 118 44 0 1 1 118 0"/>
        </circle>
      </g>

      <!-- Gyroscopic Orbit Ring 3 -->
      <g transform="rotate(86)">
        <ellipse cx="0" cy="0" rx="104" ry="38" stroke="${t.accent3}" stroke-opacity="${isLight ? "0.85" : "0.6"}" stroke-width="${isLight ? "2" : "1.5"}" fill="none"/>
        <circle r="6" fill="${t.accent3}" stroke="${isLight ? "#ffffff" : "none"}" stroke-width="${isLight ? "1.5" : "0"}">
          <animateMotion dur="7.6s" repeatCount="indefinite" path="M -104 0 A 104 38 0 1 0 104 0 A 104 38 0 1 0 -104 0"/>
        </circle>
      </g>

      <!-- Breathing Core Sphere -->
      <g class="float-core">
        <circle cx="0" cy="0" r="60" fill="${t.accent}" opacity="${isLight ? "0.26" : "0.26"}" filter="url(#softGlow)">
          <animate attributeName="r" values="52;68;52" dur="3.0s" repeatCount="indefinite"/>
        </circle>
        <circle cx="0" cy="0" r="48" fill="url(#coreOrb)" stroke="${isLight ? "#ffffff" : t.borderStrong}" stroke-width="2"/>
        <ellipse cx="0" cy="0" rx="48" ry="16" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1.3" fill="none"/>
        <ellipse cx="0" cy="0" rx="20" ry="48" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1.3" fill="none">
          <animate attributeName="rx" values="7;42;7" dur="3.8s" repeatCount="indefinite"/>
        </ellipse>
        <ellipse cx="0" cy="0" rx="40" ry="48" stroke="#ffffff" stroke-opacity="0.32" stroke-width="1.1" fill="none">
          <animate attributeName="rx" values="42;7;42" dur="3.8s" repeatCount="indefinite"/>
        </ellipse>
        <text x="0" y="9" text-anchor="middle" font-family="${SANS}" font-size="25" font-weight="800" letter-spacing="1.5" fill="#ffffff">MS</text>
      </g>

      <!-- Floating Bobbing Domain Pills -->
      <g transform="translate(-142, -104)">
        <g class="bob-1">
          <rect width="84" height="28" rx="14" fill="${t.bgCard}" stroke="${t.accent}" stroke-width="1.6" ${isLight ? 'filter="url(#cardSh)"' : ""}/>
          <text x="42" y="18.5" text-anchor="middle" font-family="${MONO}" font-size="11.5" font-weight="800" fill="${t.fg}">FLUTTER</text>
        </g>
      </g>
      <g transform="translate(64, -112)">
        <g class="bob-2">
          <rect width="86" height="28" rx="14" fill="${t.bgCard}" stroke="${t.accent2}" stroke-width="1.6" ${isLight ? 'filter="url(#cardSh)"' : ""}/>
          <text x="43" y="18.5" text-anchor="middle" font-family="${MONO}" font-size="11.5" font-weight="800" fill="${t.fg}">NEXT.JS</text>
        </g>
      </g>
      <g transform="translate(-144, 80)">
        <g class="bob-3">
          <rect width="82" height="28" rx="14" fill="${t.bgCard}" stroke="${t.accent3}" stroke-width="1.6" ${isLight ? 'filter="url(#cardSh)"' : ""}/>
          <text x="41" y="18.5" text-anchor="middle" font-family="${MONO}" font-size="11.5" font-weight="800" fill="${t.fg}">AI / ML</text>
        </g>
      </g>
      <g transform="translate(66, 86)">
        <g class="bob-4">
          <rect width="88" height="28" rx="14" fill="${t.bgCard}" stroke="${t.accent}" stroke-width="1.6" ${isLight ? 'filter="url(#cardSh)"' : ""}/>
          <text x="44" y="18.5" text-anchor="middle" font-family="${MONO}" font-size="11.5" font-weight="800" fill="${t.fg}">NEST.JS</text>
        </g>
      </g>
    </g>

    <!-- Bottom Animated Telemetry Line + Racing Spark -->
    <path class="wave-dash" d="M 42 384 L 350 384 L 370 374 L 386 392 L 404 384 L 620 384 L 638 374 L 654 392 L 672 384 L 958 384" stroke="url(#accentLine)" stroke-width="${isLight ? "2.4" : "1.9"}" fill="none"/>
    <circle r="4.5" fill="${t.accent2}" stroke="${isLight ? "#ffffff" : "none"}" stroke-width="${isLight ? "1.5" : "0"}">
      <animateMotion dur="3.8s" repeatCount="indefinite" path="M 42 384 L 350 384 L 370 374 L 386 392 L 404 384 L 620 384 L 638 374 L 654 392 L 672 384 L 958 384"/>
    </circle>
  </g>

  <rect x="1" y="1" width="998" height="402" rx="20" stroke="${t.borderStrong}" stroke-width="1.5" fill="none"/>
</svg>`;
}

/* ============================================================================
   2. LIVE TERMINAL (1000 x 304) — CRISP 14px READOUT + HIGH-CONTRAST SCANNER
   ============================================================================ */
function buildTerminalSvg(t) {
  const isLight = t.mode === "light";
  const lines = [
    { key: "role", val: "Full Stack & Flutter Dev · AI/ML & Vision Builder", col: t.fg },
    { key: "education", val: "B.Sc. (Hons) Software Engineering @ IIT, NSTU", col: t.accent2Soft },
    { key: "flagships", val: "ParkFinity · KhaiKhai · ExchangeBD · Fire Detection", col: t.fg },
    { key: "awards", val: "Champion ARC 2.0 · Runner-Up IUT Automech · ISIF", col: t.accent3 },
    { key: "craft", val: "\"Clean architecture underneath; delight on top.\"", col: t.fgSoft },
    { key: "status", val: "[OPEN] Ready for SWE, Full-Stack & Flutter roles", col: t.accent },
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="304" viewBox="0 0 1000 304" fill="none">
  <defs>
    <linearGradient id="tBg" x1="0" y1="0" x2="1000" y2="304" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.termBg}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <linearGradient id="tAccent" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${t.accent2}"/>
    </linearGradient>
    <linearGradient id="glassSweep" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.crtSweepColor}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.crtSweepColor}" stop-opacity="${t.crtSweepOp}"/>
      <stop offset="100%" stop-color="${t.crtSweepColor}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="termClip">
      <rect x="1" y="1" width="998" height="302" rx="18"/>
    </clipPath>
  </defs>

  <style>
    .t-arrow { animation: arrowPulse 4.8s ease-in-out infinite; }
    .t-a0 { animation-delay: 0s; }
    .t-a1 { animation-delay: 0.8s; }
    .t-a2 { animation-delay: 1.6s; }
    .t-a3 { animation-delay: 2.4s; }
    .t-a4 { animation-delay: 3.2s; }
    .t-a5 { animation-delay: 4.0s; }
    @keyframes arrowPulse { 0%, 100% { opacity: 0.4; } 15% { opacity: 1; } 32% { opacity: 0.4; } }
    .blink-c { animation: cBlink 0.8s step-end infinite; }
    @keyframes cBlink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
    .sweep-bar { animation: barSweep 3.2s ease-in-out infinite; }
    @keyframes barSweep { 0% { transform: translateX(0px); } 50% { transform: translateX(118px); } 100% { transform: translateX(0px); } }
  </style>

  <g clip-path="url(#termClip)">
    <rect width="1000" height="304" fill="url(#tBg)"/>

    <!-- Visible vertical CRT scanner sweep -->
    <rect x="0" y="42" width="1000" height="48" fill="url(#glassSweep)">
      <animate attributeName="y" values="38;304" dur="5.2s" repeatCount="indefinite"/>
    </rect>

    <!-- Title Bar -->
    <rect width="1000" height="42" fill="${t.termBar}"/>
    <line x1="0" y1="42" x2="1000" y2="42" stroke="${t.border}" stroke-width="1.2"/>
    <circle cx="24" cy="21" r="5.8" fill="#ef4444"/>
    <circle cx="44" cy="21" r="5.8" fill="#eab308"/>
    <circle cx="64" cy="21" r="5.8" fill="#22c55e"/>
    <text x="500" y="25.5" text-anchor="middle" font-family="${MONO}" font-size="13" font-weight="700" fill="${t.fgSoft}">zsh — shamsuddoha@nstu-iit: ~/workspace</text>
    <text x="974" y="25.5" text-anchor="end" font-family="${MONO}" font-size="12.5" font-weight="700" fill="${t.accent2Soft}">UTF-8 · EN/BN</text>

    <!-- Left Monogram Emblem -->
    <g transform="translate(114, 172)">
      <circle cx="0" cy="0" r="68" fill="${t.bgCard}" stroke="${t.borderStrong}" stroke-width="1.5"/>
      <circle cx="0" cy="0" r="58" stroke="url(#tAccent)" stroke-width="2.6" stroke-dasharray="16 8" fill="none">
        <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="13s" repeatCount="indefinite"/>
      </circle>
      <circle cx="0" cy="0" r="45" stroke="${t.accent2}" stroke-opacity="${isLight ? "0.7" : "0.45"}" stroke-width="1.8" stroke-dasharray="5 6" fill="none">
        <animateTransform attributeName="transform" type="rotate" from="360 0 0" to="0 0 0" dur="9s" repeatCount="indefinite"/>
      </circle>
      <circle cx="58" cy="0" r="4.5" fill="${t.accent}">
        <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="5.5s" repeatCount="indefinite"/>
      </circle>
      <circle cx="-45" cy="0" r="3.6" fill="${t.accent2}">
        <animateTransform attributeName="transform" type="rotate" from="360 0 0" to="0 0 0" dur="7.5s" repeatCount="indefinite"/>
      </circle>
      <text x="0" y="8" text-anchor="middle" font-family="${SANS}" font-size="28" font-weight="800" fill="${t.fg}">MS</text>
      <text x="0" y="26" text-anchor="middle" font-family="${MONO}" font-size="10.5" font-weight="800" letter-spacing="1.2" fill="${t.accent}">DEV.LAB</text>
    </g>

    <!-- Vertical Divider -->
    <line x1="210" y1="62" x2="210" y2="274" stroke="${t.borderStrong}" stroke-width="1.2" stroke-dasharray="4 4"/>

    <!-- Command Readout -->
    <g transform="translate(234, 78)">
      <!-- High-visibility stepping active row band + bright left marker -->
      <g>
        <rect x="-10" y="13" width="746" height="25" rx="6" fill="${t.scanHighlight}"/>
        <rect x="-10" y="13" width="3.5" height="25" rx="1.75" fill="${t.accent}"/>
        <animateTransform attributeName="transform" type="translate" values="0 0;0 28;0 56;0 84;0 112;0 140;0 0" keyTimes="0;0.166;0.333;0.5;0.666;0.833;1" dur="7.2s" repeatCount="indefinite"/>
      </g>

      <text x="0" y="0" font-family="${MONO}" font-size="14.5" font-weight="800">
        <tspan fill="${t.accent2Soft}">shamsuddoha@dev</tspan>
        <tspan fill="${t.muted}">:</tspan>
        <tspan fill="${t.accent}">~</tspan>
        <tspan fill="${t.muted}">$ </tspan>
        <tspan fill="${t.fg}">whoami --verbose --stack</tspan>
      </text>

      ${lines
        .map((row, idx) => {
          const y = 31 + idx * 28;
          return `
      <g font-family="${MONO}" font-size="14">
        <text x="2" y="${y}" class="t-arrow t-a${idx}" fill="${t.accent}" font-weight="800">▸</text>
        <text x="19" y="${y}" fill="${t.muted}" font-weight="800">${esc(row.key)}</text>
        <text x="114" y="${y}" fill="${t.borderStrong}" font-weight="700">::</text>
        <text x="138" y="${y}" fill="${row.col}" font-weight="${idx === 5 || idx === 1 ? "700" : "600"}">${esc(row.val)}</text>
      </g>`;
        })
        .join("")}

      <text x="0" y="204" font-family="${MONO}" font-size="13.5" font-weight="700" fill="${t.fgSoft}">
        <tspan fill="${t.accent2Soft}" font-weight="800">❯</tspan> Ready to build something unforgettable
      </text>
      <rect class="blink-c" x="336" y="191" width="9" height="16" rx="2" fill="${t.accent}"/>
    </g>

    <!-- Bottom Progress Sweep -->
    <rect x="794" y="274" width="176" height="5" rx="2.5" fill="${t.barTrack}"/>
    <rect class="sweep-bar" x="794" y="274" width="58" height="5" rx="2.5" fill="url(#tAccent)"/>
  </g>
  <rect x="1" y="1" width="998" height="302" rx="18" stroke="${t.borderStrong}" stroke-width="1.5" fill="none"/>
</svg>`;
}

/* ============================================================================
   3. DUAL-TRACK INFINITE TECH MARQUEE (1000 x 226) — CRISP 14px PILLS
   ============================================================================ */
function buildTechOrbitSvg(t) {
  const isLight = t.mode === "light";
  const row1 = [
    { name: "TypeScript", color: "#2563EB" },
    { name: "Next.js 16", color: "#EA580C" },
    { name: "React 19", color: "#0891B2" },
    { name: "NestJS", color: "#E11D48" },
    { name: "Node.js", color: "#16A34A" },
    { name: "Flutter", color: "#0284C7" },
    { name: "Dart", color: "#0D9488" },
    { name: "Python", color: "#CA8A04" },
    { name: "PostgreSQL", color: "#2563EB" },
    { name: "Firebase", color: "#D97706" },
    { name: "Supabase", color: "#059669" },
    { name: "Docker", color: "#0284C7" },
  ];

  const row2 = [
    { name: "TensorFlow", color: "#EA580C" },
    { name: "OpenCV", color: "#0D9488" },
    { name: "YOLO / CBAM", color: "#DC2626" },
    { name: "scikit-learn", color: "#EA580C" },
    { name: "Three.js", color: "#7C3AED" },
    { name: "Java / Swing", color: "#C2410C" },
    { name: "C / C++", color: "#1D4ED8" },
    { name: "Prisma ORM", color: "#0F766E" },
    { name: "AWS Cloud", color: "#D97706" },
    { name: "Stripe API", color: "#4F46E5" },
    { name: "SSLCommerz", color: "#15803D" },
    { name: "GitHub Actions", color: "#2563EB" },
  ];

  function buildTrack(items, y) {
    const gap = 14;
    let cursor = 0;
    const placed = items.map((item) => {
      const w = Math.max(122, Math.round(item.name.length * 9.0 + 50));
      const obj = { ...item, x: cursor, w };
      cursor += w + gap;
      return obj;
    });
    const totalW = cursor;

    const renderSet = (offsetX) =>
      placed
        .map(
          (p, i) => `
      <g transform="translate(${p.x + offsetX}, ${y})">
        <rect width="${p.w}" height="46" rx="23" fill="${t.bgCard}" stroke="${t.borderStrong}" stroke-width="1.3"/>
        <circle cx="22" cy="23" r="9.5" fill="${p.color}" opacity="${isLight ? "0.28" : "0.24"}">
          <animate attributeName="r" values="6.5;11.5;6.5" dur="${(2.0 + (i % 4) * 0.4).toFixed(2)}s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="${isLight ? "0.42;0.10;0.42" : "0.35;0.08;0.35"}" dur="${(2.0 + (i % 4) * 0.4).toFixed(2)}s" repeatCount="indefinite"/>
        </circle>
        <circle cx="22" cy="23" r="5.2" fill="${p.color}"/>
        <text x="39" y="28" font-family="${MONO}" font-size="14" font-weight="700" fill="${t.fg}">${esc(p.name)}</text>
      </g>`
        )
        .join("");

    return { totalW, svg: renderSet(0) + renderSet(totalW) };
  }

  const tr1 = buildTrack(row1, 76);
  const tr2 = buildTrack(row2, 140);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="226" viewBox="0 0 1000 226" fill="none">
  <defs>
    <linearGradient id="mBg" x1="0" y1="0" x2="1000" y2="226" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="50%" stop-color="${t.bg1}"/>
      <stop offset="100%" stop-color="${t.bg0}"/>
    </linearGradient>
    <linearGradient id="mSweep" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accent}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${t.accent2}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="fadeLeft" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.bg0}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${t.bg0}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="fadeRight" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.bg0}" stop-opacity="0"/>
      <stop offset="100%" stop-color="${t.bg0}" stop-opacity="1"/>
    </linearGradient>
    <clipPath id="mClip">
      <rect x="1" y="1" width="998" height="224" rx="18"/>
    </clipPath>
  </defs>

  <style>
    .track-fwd { animation: scrollFwd 20s linear infinite; }
    @keyframes scrollFwd { from { transform: translateX(0px); } to { transform: translateX(-${tr1.totalW}px); } }
    .track-rev { animation: scrollRev 23s linear infinite; }
    @keyframes scrollRev { from { transform: translateX(-${tr2.totalW}px); } to { transform: translateX(0px); } }
  </style>

  <g clip-path="url(#mClip)">
    <rect width="1000" height="226" fill="url(#mBg)"/>

    <circle cx="30" cy="34" r="5" fill="${t.accent}">
      <animate attributeName="opacity" values="1;0.3;1" dur="1.6s" repeatCount="indefinite"/>
    </circle>
    <text x="45" y="39" font-family="${MONO}" font-size="13" font-weight="800" letter-spacing="1.4" fill="${t.fg}">ENGINEERING ARSENAL // PRODUCTION STACK</text>
    <text x="970" y="39" text-anchor="end" font-family="${MONO}" font-size="12.5" font-weight="700" fill="${t.accent2Soft}">24 TECHNOLOGIES</text>
    <line x1="24" y1="56" x2="976" y2="56" stroke="${t.border}" stroke-width="1.2"/>
    <rect x="-200" y="54.5" width="220" height="3" fill="url(#mSweep)">
      <animate attributeName="x" values="-220;1040" dur="3.2s" repeatCount="indefinite"/>
    </rect>

    <g class="track-fwd">${tr1.svg}</g>
    <g class="track-rev">${tr2.svg}</g>

    <rect x="0" y="58" width="84" height="166" fill="url(#fadeLeft)"/>
    <rect x="916" y="58" width="84" height="166" fill="url(#fadeRight)"/>
  </g>
  <rect x="1" y="1" width="998" height="224" rx="18" stroke="${t.borderStrong}" stroke-width="1.5" fill="none"/>
</svg>`;
}

/* ============================================================================
   4. FLAGSHIP SHOWCASE (1000 x 336) — LARGE READABLE CARDS + COLORED SHIMMER
   ============================================================================ */
function buildProjectsShowcaseSvg(t) {
  const isLight = t.mode === "light";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="336" viewBox="0 0 1000 336" fill="none">
  <defs>
    <linearGradient id="pBg" x1="0" y1="0" x2="1000" y2="336" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <linearGradient id="beam1" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${t.accent3}"/>
    </linearGradient>
    <linearGradient id="beam2" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent2}"/>
      <stop offset="100%" stop-color="#0284c7"/>
    </linearGradient>
    <linearGradient id="beam3" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#dc2626"/>
      <stop offset="50%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${t.accent3}"/>
    </linearGradient>
    <!-- Tinted shimmer beams so light mode shimmer is vividly visible! -->
    <linearGradient id="glint1" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.cardGlintColor}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.cardGlintColor}" stop-opacity="${t.cardGlintOp}"/>
      <stop offset="100%" stop-color="${t.cardGlintColor}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="glint2" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${isLight ? "#0d9488" : "#ffffff"}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${isLight ? "#0d9488" : "#ffffff"}" stop-opacity="${t.cardGlintOp}"/>
      <stop offset="100%" stop-color="${isLight ? "#0d9488" : "#ffffff"}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="glint3" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${isLight ? "#dc2626" : "#ffffff"}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${isLight ? "#dc2626" : "#ffffff"}" stop-opacity="${t.cardGlintOp}"/>
      <stop offset="100%" stop-color="${isLight ? "#dc2626" : "#ffffff"}" stop-opacity="0"/>
    </linearGradient>
    <filter id="cShadow" x="-10%" y="-10%" width="120%" height="125%">
      <feDropShadow dx="0" dy="4" stdDeviation="5" flood-color="${t.cardShadow}"/>
    </filter>
    <clipPath id="pClip">
      <rect x="1" y="1" width="998" height="334" rx="18"/>
    </clipPath>
    <clipPath id="cardClip">
      <rect width="306" height="248" rx="16"/>
    </clipPath>
  </defs>

  <style>
    .card-float-1 { animation: cFloat 4.0s ease-in-out infinite 0s; }
    .card-float-2 { animation: cFloat 4.0s ease-in-out infinite 1.2s; }
    .card-float-3 { animation: cFloat 4.0s ease-in-out infinite 2.4s; }
    @keyframes cFloat { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-6px); } }
    .route-dash { stroke-dasharray: 6 5; animation: routeFlow 1.4s linear infinite; }
    @keyframes routeFlow { to { stroke-dashoffset: -22; } }
  </style>

  <g clip-path="url(#pClip)">
    <rect width="1000" height="336" fill="url(#pBg)"/>

    <circle cx="30" cy="34" r="5" fill="${t.accent2}">
      <animate attributeName="r" values="3.8;6;3.8" dur="1.8s" repeatCount="indefinite"/>
    </circle>
    <text x="45" y="39" font-family="${MONO}" font-size="13" font-weight="800" letter-spacing="1.4" fill="${t.fg}">FLAGSHIP ARCHITECTURES // SHIPPED END-TO-END</text>
    <text x="974" y="39" text-anchor="end" font-family="${MONO}" font-size="12" font-weight="700" fill="${t.muted}">FULL CATALOG BELOW ↓</text>

    <!-- CARD 1: ParkFinity -->
    <g transform="translate(24, 62)">
      <g class="card-float-1" ${isLight ? 'filter="url(#cShadow)"' : ""}>
        <g clip-path="url(#cardClip)">
          <rect width="306" height="248" rx="16" fill="${t.bgCard}"/>
          <rect x="-120" y="-20" width="96" height="288" transform="skewX(-20)" fill="url(#glint1)">
            <animate attributeName="x" values="-150;430" dur="4.6s" begin="0s" repeatCount="indefinite"/>
          </rect>
          <rect x="0" y="0" width="306" height="5" fill="url(#beam1)"/>
        </g>
        <rect width="306" height="248" rx="16" stroke="${t.borderStrong}" stroke-width="1.3" fill="none"/>

        <!-- Animated Radar Map Pin -->
        <g transform="translate(262, 50)">
          <circle cx="0" cy="0" r="24" fill="${t.accent}" fill-opacity="${isLight ? "0.16" : "0.18"}"/>
          <circle cx="0" cy="0" r="10" stroke="${t.accent}" stroke-width="${isLight ? "2.2" : "1.5"}" fill="none">
            <animate attributeName="r" values="8;26" dur="2.0s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="1;0" dur="2.0s" repeatCount="indefinite"/>
          </circle>
          <circle cx="0" cy="0" r="10" stroke="${t.accent3}" stroke-width="${isLight ? "1.8" : "1.2"}" fill="none">
            <animate attributeName="r" values="8;26" dur="2.0s" begin="1.0s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="0.9;0" dur="2.0s" begin="1.0s" repeatCount="indefinite"/>
          </circle>
          <path d="M0 -11 C-6 -11 -10 -6.5 -10 -1 C-10 6 0 13 0 13 C0 13 10 6 10 -1 C10 -6.5 6 -11 0 -11 Z" fill="${t.accent}"/>
          <circle cx="0" cy="-1.5" r="3.5" fill="#ffffff"/>
        </g>

        <rect x="18" y="22" width="166" height="26" rx="13" fill="${t.bgPill}"/>
        <circle cx="31" cy="35" r="3.5" fill="${t.accent}">
          <animate attributeName="opacity" values="1;0.2;1" dur="1.4s" repeatCount="indefinite"/>
        </circle>
        <text x="41" y="39.5" font-family="${MONO}" font-size="11" font-weight="800" fill="${t.accent}">FLAGSHIP · FULL-STACK</text>

        <text x="18" y="84" font-family="${SANS}" font-size="24" font-weight="800" fill="${t.fg}">ParkFinity</text>
        <text x="18" y="109" font-family="${SANS}" font-size="13.5" font-weight="700" fill="${t.fgSoft}">Smart Parking Marketplace</text>

        <text x="18" y="138" font-family="${SANS}" font-size="13" font-weight="500" fill="${t.muted}">Google Maps discovery, QR check-in/out,</text>
        <text x="18" y="158" font-family="${SANS}" font-size="13" font-weight="500" fill="${t.muted}">SSLCommerz / bKash / Nagad &amp; analytics.</text>

        <g transform="translate(18, 194)" font-family="${MONO}" font-size="12" font-weight="700">
          <rect width="78" height="30" rx="8" fill="${t.bgPill}"/><text x="39" y="19.5" text-anchor="middle" fill="${t.fg}">Flutter</text>
          <rect x="86" width="78" height="30" rx="8" fill="${t.bgPill}"/><text x="125" y="19.5" text-anchor="middle" fill="${t.fg}">Node.js</text>
          <rect x="172" width="98" height="30" rx="8" fill="${t.bgPill}"/><text x="221" y="19.5" text-anchor="middle" fill="${t.fg}">PostgreSQL</text>
        </g>
      </g>
    </g>

    <!-- CARD 2: KhaiKhai & ExchangeBD -->
    <g transform="translate(347, 62)">
      <g class="card-float-2" ${isLight ? 'filter="url(#cShadow)"' : ""}>
        <g clip-path="url(#cardClip)">
          <rect width="306" height="248" rx="16" fill="${t.bgCard}"/>
          <rect x="-120" y="-20" width="96" height="288" transform="skewX(-20)" fill="url(#glint2)">
            <animate attributeName="x" values="-150;430" dur="4.6s" begin="1.5s" repeatCount="indefinite"/>
          </rect>
          <rect x="0" y="0" width="306" height="5" fill="url(#beam2)"/>
        </g>
        <rect width="306" height="248" rx="16" stroke="${t.borderStrong}" stroke-width="1.3" fill="none"/>

        <!-- Animated Real-Time Delivery Route -->
        <g transform="translate(262, 50)">
          <circle cx="0" cy="0" r="24" fill="${t.accent2}" fill-opacity="${isLight ? "0.16" : "0.18"}"/>
          <path class="route-dash" d="M -14 10 Q -4 -14 14 -6" stroke="${t.accent2}" stroke-width="2.4" fill="none"/>
          <circle cx="-14" cy="10" r="4" fill="${t.accent2}"/>
          <circle cx="14" cy="-6" r="4" fill="${t.accent}"/>
          <circle r="4" fill="#0284c7">
            <animateMotion dur="2.0s" repeatCount="indefinite" path="M -14 10 Q -4 -14 14 -6"/>
          </circle>
          <circle cx="14" cy="-6" r="4" stroke="${t.accent}" stroke-width="1.8" fill="none">
            <animate attributeName="r" values="4;14" dur="1.7s" repeatCount="indefinite"/>
            <animate attributeName="opacity" values="1;0" dur="1.7s" repeatCount="indefinite"/>
          </circle>
        </g>

        <rect x="18" y="22" width="164" height="26" rx="13" fill="${t.bgPill}"/>
        <circle cx="31" cy="35" r="3.5" fill="${t.accent2}">
          <animate attributeName="opacity" values="1;0.2;1" dur="1.4s" begin="0.4s" repeatCount="indefinite"/>
        </circle>
        <text x="41" y="39.5" font-family="${MONO}" font-size="11" font-weight="800" fill="${t.accent2Soft}">MOBILE · REAL-TIME</text>

        <text x="18" y="84" font-family="${SANS}" font-size="24" font-weight="800" fill="${t.fg}">KhaiKhai Suite</text>
        <text x="18" y="109" font-family="${SANS}" font-size="13.5" font-weight="700" fill="${t.fgSoft}">Delivery &amp; ExchangeBD Apps</text>

        <text x="18" y="138" font-family="${SANS}" font-size="13" font-weight="500" fill="${t.muted}">Customer + admin dashboards, Stripe,</text>
        <text x="18" y="158" font-family="${SANS}" font-size="13" font-weight="500" fill="${t.muted}">live chat, FCM push &amp; biometric auth.</text>

        <g transform="translate(18, 194)" font-family="${MONO}" font-size="12" font-weight="700">
          <rect width="84" height="30" rx="8" fill="${t.bgPill}"/><text x="42" y="19.5" text-anchor="middle" fill="${t.fg}">Riverpod</text>
          <rect x="92" width="84" height="30" rx="8" fill="${t.bgPill}"/><text x="134" y="19.5" text-anchor="middle" fill="${t.fg}">Firebase</text>
          <rect x="184" width="84" height="30" rx="8" fill="${t.bgPill}"/><text x="226" y="19.5" text-anchor="middle" fill="${t.fg}">Stripe</text>
        </g>
      </g>
    </g>

    <!-- CARD 3: Fire Detection AI -->
    <g transform="translate(670, 62)">
      <g class="card-float-3" ${isLight ? 'filter="url(#cShadow)"' : ""}>
        <g clip-path="url(#cardClip)">
          <rect width="306" height="248" rx="16" fill="${t.bgCard}"/>
          <rect x="-120" y="-20" width="96" height="288" transform="skewX(-20)" fill="url(#glint3)">
            <animate attributeName="x" values="-150;430" dur="4.6s" begin="3.0s" repeatCount="indefinite"/>
          </rect>
          <rect x="0" y="0" width="306" height="5" fill="url(#beam3)"/>
        </g>
        <rect width="306" height="248" rx="16" stroke="${t.borderStrong}" stroke-width="1.3" fill="none"/>

        <!-- Animated CV Targeting Reticle -->
        <g transform="translate(262, 50)">
          <circle cx="0" cy="0" r="24" fill="#dc2626" fill-opacity="${isLight ? "0.14" : "0.18"}"/>
          <g stroke="${t.accent}" stroke-width="2.2" fill="none">
            <path d="M-13 -7 L-13 -13 L-7 -13"/>
            <path d="M7 -13 L13 -13 L13 -7"/>
            <path d="M-13 7 L-13 13 L-7 13"/>
            <path d="M7 13 L13 13 L13 7"/>
            <animateTransform attributeName="transform" type="scale" values="0.96;1.14;0.96" dur="1.8s" repeatCount="indefinite"/>
          </g>
          <line x1="-12" y1="-8" x2="12" y2="-8" stroke="#dc2626" stroke-width="2">
            <animate attributeName="y1" values="-10;10;-10" dur="1.9s" repeatCount="indefinite"/>
            <animate attributeName="y2" values="-10;10;-10" dur="1.9s" repeatCount="indefinite"/>
          </line>
          <circle cx="0" cy="1" r="5" fill="${t.accent3}">
            <animate attributeName="r" values="3.5;6;3.5" dur="1.3s" repeatCount="indefinite"/>
          </circle>
        </g>

        <rect x="18" y="22" width="176" height="26" rx="13" fill="${t.bgPill}"/>
        <circle cx="31" cy="35" r="3.5" fill="#dc2626">
          <animate attributeName="opacity" values="1;0.2;1" dur="1.1s" repeatCount="indefinite"/>
        </circle>
        <text x="41" y="39.5" font-family="${MONO}" font-size="11" font-weight="800" fill="${isLight ? "#dc2626" : t.accentSoft}">COMPUTER VISION · AI</text>

        <text x="18" y="84" font-family="${SANS}" font-size="24" font-weight="800" fill="${t.fg}">Fire Detection AI</text>
        <text x="18" y="109" font-family="${SANS}" font-size="13.5" font-weight="700" fill="${t.fgSoft}">Real-Time CV &amp; ML Pipelines</text>

        <text x="18" y="138" font-family="${SANS}" font-size="13" font-weight="500" fill="${t.muted}">HSV contour segmentation, alert boxes,</text>
        <text x="18" y="158" font-family="${SANS}" font-size="13" font-weight="500" fill="${t.muted}">auto-snapshot + scikit-learn ML study.</text>

        <g transform="translate(18, 194)" font-family="${MONO}" font-size="12" font-weight="700">
          <rect width="76" height="30" rx="8" fill="${t.bgPill}"/><text x="38" y="19.5" text-anchor="middle" fill="${t.fg}">Python</text>
          <rect x="84" width="76" height="30" rx="8" fill="${t.bgPill}"/><text x="122" y="19.5" text-anchor="middle" fill="${t.fg}">OpenCV</text>
          <rect x="168" width="102" height="30" rx="8" fill="${t.bgPill}"/><text x="219" y="19.5" text-anchor="middle" fill="${t.fg}">TensorFlow</text>
        </g>
      </g>
    </g>
  </g>
  <rect x="1" y="1" width="998" height="334" rx="18" stroke="${t.borderStrong}" stroke-width="1.5" fill="none"/>
</svg>`;
}

/* ============================================================================
   5. COMPETITIVE PODIUM HONORS (1000 x 204) — CRISP LARGE TEXT + TINTED GLINT
   ============================================================================ */
function buildHonorsSvg(t) {
  const isLight = t.mode === "light";
  const medals = [
    {
      rank: "1ST · CHAMPION",
      title: "AUST Rover Challenge",
      sub: "ARC 2.0 · National Robotics (2025)",
      col: isLight ? "#d97706" : t.accent3,
      x: 24,
      delay: "0s",
    },
    {
      rank: "2ND · RUNNER-UP",
      title: "IUT Automech 2025",
      sub: "Int'l Robotics Hackathon",
      col: isLight ? "#334155" : t.silver,
      x: 347,
      delay: "1.3s",
    },
    {
      rank: "3RD · BRONZE MEDAL",
      title: "ISIF / IYSA 2025",
      sub: "Int'l Science & Innovation Fair",
      col: isLight ? "#c2410c" : t.bronze,
      x: 670,
      delay: "2.6s",
    },
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="204" viewBox="0 0 1000 204" fill="none">
  <defs>
    <linearGradient id="hBg" x1="0" y1="0" x2="1000" y2="204" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="50%" stop-color="${t.bg1}"/>
      <stop offset="100%" stop-color="${t.bg0}"/>
    </linearGradient>
    <linearGradient id="hGlint" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${isLight ? "#d97706" : "#ffffff"}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${isLight ? "#d97706" : "#ffffff"}" stop-opacity="${isLight ? "0.22" : "0.18"}"/>
      <stop offset="100%" stop-color="${isLight ? "#d97706" : "#ffffff"}" stop-opacity="0"/>
    </linearGradient>
    <filter id="hSh" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="${t.cardShadow}"/>
    </filter>
    <clipPath id="hClip">
      <rect x="1" y="1" width="998" height="202" rx="18"/>
    </clipPath>
    <clipPath id="mCardClip">
      <rect width="306" height="124" rx="14"/>
    </clipPath>
  </defs>

  <g clip-path="url(#hClip)">
    <rect width="1000" height="204" fill="url(#hBg)"/>

    <circle cx="30" cy="32" r="5" fill="${t.accent3}">
      <animate attributeName="r" values="3.8;6;3.8" dur="2.0s" repeatCount="indefinite"/>
    </circle>
    <text x="45" y="37" font-family="${MONO}" font-size="13" font-weight="800" letter-spacing="1.3" fill="${t.fg}">COMPETITIVE PODIUM // NATIONAL &amp; INT&apos;L HONORS</text>
    <text x="974" y="37" text-anchor="end" font-family="${MONO}" font-size="12" font-weight="800" fill="${t.accent3}">6 AWARDS · 2025</text>

    ${medals
      .map(
        (m, i) => `
    <g transform="translate(${m.x}, 56)" ${isLight ? 'filter="url(#hSh)"' : ""}>
      <g clip-path="url(#mCardClip)">
        <rect width="306" height="124" rx="14" fill="${t.bgCard}"/>
        <rect x="-100" y="-10" width="84" height="148" transform="skewX(-22)" fill="url(#hGlint)">
          <animate attributeName="x" values="-120;420" dur="4.2s" begin="${m.delay}" repeatCount="indefinite"/>
        </rect>
        <rect x="0" y="0" width="5" height="124" fill="${m.col}"/>
      </g>
      <rect width="306" height="124" rx="14" stroke="${t.borderStrong}" stroke-width="1.3" fill="none"/>

      <!-- Rotating Star Halo -->
      <g transform="translate(46, 62)">
        <circle cx="0" cy="0" r="27" fill="${m.col}" fill-opacity="${isLight ? "0.16" : "0.16"}"/>
        <circle cx="0" cy="0" r="23" stroke="${m.col}" stroke-width="2" stroke-dasharray="7 5" fill="none">
          <animateTransform attributeName="transform" type="rotate" from="${i % 2 === 0 ? "0" : "360"} 0 0" to="${i % 2 === 0 ? "360" : "0"} 0 0" dur="12s" repeatCount="indefinite"/>
        </circle>
        <polygon points="0,-12 3.6,-4 12,-3 5.5,2.5 7.5,11 0,6.5 -7.5,11 -5.5,2.5 -12,-3 -3.6,-4" fill="${m.col}">
          <animateTransform attributeName="transform" type="scale" values="0.92;1.12;0.92" dur="2.2s" begin="${m.delay}" repeatCount="indefinite"/>
        </polygon>
      </g>

      <text x="86" y="38" font-family="${MONO}" font-size="11.5" font-weight="800" letter-spacing="0.8" fill="${m.col}">${esc(m.rank)}</text>
      <text x="86" y="68" font-family="${SANS}" font-size="18.5" font-weight="800" fill="${t.fg}">${esc(m.title)}</text>
      <text x="86" y="94" font-family="${SANS}" font-size="12.5" font-weight="600" fill="${t.muted}">${esc(m.sub)}</text>
    </g>`
      )
      .join("")}
  </g>
  <rect x="1" y="1" width="998" height="202" rx="18" stroke="${t.borderStrong}" stroke-width="1.5" fill="none"/>
</svg>`;
}

/* ============================================================================
   6. LIVE TELEMETRY & CODE DNA (1000 x 324) — LARGE METRICS + BRIGHT MOTION
   ============================================================================ */
function buildTelemetrySvg(t, metrics) {
  const isLight = t.mode === "light";
  const kpis = [
    { label: "PUBLIC REPOS", value: `${metrics.publicRepos}`, sub: `${metrics.originalRepos} original`, col: t.accent },
    { label: "TECH STACK", value: "15+", sub: "core tools", col: t.accent2 },
    { label: "AWARDS WON", value: "6", sub: "nat'l & int'l", col: t.accent3 },
    { label: "SHIPPED APPS", value: "9+", sub: "mobile · web", col: isLight ? "#c2410c" : t.accentSoft },
    { label: "COMMUNITY", value: `${metrics.followers}`, sub: `${metrics.totalForks} forks`, col: "#0284c7" },
    { label: "ACTIVE SINCE", value: "2023", sub: "shipping", col: "#7c3aed" },
  ];

  const barW = 426;
  let segX = 0;
  const segs = metrics.languages.map((lang) => {
    const w = Math.max(14, Math.round((lang.pct / 100) * barW));
    const out = { ...lang, x: segX, w };
    segX += w;
    return out;
  });
  if (segs.length > 0) {
    segs[segs.length - 1].w = Math.max(14, barW - segs[segs.length - 1].x);
  }

  const ekgPath = `M 122 5 L 195 5 L 207 -8 L 219 14 L 231 -13 L 243 12 L 253 5 L 320 5 L 330 -5 L 340 11 L 350 5 L ${barW} 5`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="324" viewBox="0 0 1000 324" fill="none">
  <defs>
    <linearGradient id="telBg" x1="0" y1="0" x2="1000" y2="324" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <linearGradient id="ekgGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0.2"/>
      <stop offset="50%" stop-color="${t.accent2}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="1"/>
    </linearGradient>
    <linearGradient id="barGlint" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.barGlintColor}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.barGlintColor}" stop-opacity="${t.barGlintOp}"/>
      <stop offset="100%" stop-color="${t.barGlintColor}" stop-opacity="0"/>
    </linearGradient>
    <filter id="kSh" x="-10%" y="-10%" width="120%" height="125%">
      <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="${t.cardShadow}"/>
    </filter>
    <clipPath id="telClip">
      <rect x="1" y="1" width="998" height="322" rx="18"/>
    </clipPath>
    <clipPath id="dnaBarClip">
      <rect x="0" y="0" width="${barW}" height="14" rx="7"/>
    </clipPath>
  </defs>

  <style>
    .ekg-line { stroke-dasharray: 280; stroke-dashoffset: 280; animation: ekgDraw 3.0s linear infinite; }
    @keyframes ekgDraw {
      0% { stroke-dashoffset: 280; opacity: 0.3; }
      18% { opacity: 1; }
      85% { stroke-dashoffset: 0; opacity: 1; }
      100% { stroke-dashoffset: -60; opacity: 0.3; }
    }
    .live-dot { animation: lPulse 1.4s ease-in-out infinite; }
    @keyframes lPulse { 0%,100% { opacity: 1; } 50% { opacity: 0.2; } }
  </style>

  <g clip-path="url(#telClip)">
    <rect width="1000" height="324" fill="url(#telBg)"/>

    <circle class="live-dot" cx="30" cy="34" r="5" fill="#16a34a"/>
    <text x="45" y="39" font-family="${MONO}" font-size="13" font-weight="800" letter-spacing="1.4" fill="${t.fg}">GITHUB TELEMETRY &amp; CODE DNA // LIVE ENGINE</text>
    <text x="974" y="39" text-anchor="end" font-family="${MONO}" font-size="12" font-weight="800" fill="${t.accent}">${esc(metrics.updatedLabel)}</text>
    <line x1="24" y1="54" x2="976" y2="54" stroke="${t.border}" stroke-width="1.2"/>

    <!-- LEFT: 6 Large KPI Cards -->
    <g transform="translate(24, 72)">
      ${kpis
        .map((k, idx) => {
          const colIdx = idx % 3;
          const rowIdx = Math.floor(idx / 3);
          const x = colIdx * 164;
          const y = rowIdx * 114;
          return `
      <g transform="translate(${x}, ${y})" ${isLight ? 'filter="url(#kSh)"' : ""}>
        <rect width="152" height="100" rx="14" fill="${t.bgCard}" stroke="${t.borderStrong}" stroke-width="1.2"/>
        <rect x="0" y="18" width="4.5" height="64" rx="2.25" fill="${k.col}">
          <animate attributeName="opacity" values="1;0.35;1" dur="${(2.4 + idx * 0.35).toFixed(2)}s" repeatCount="indefinite"/>
        </rect>
        <text x="16" y="28" font-family="${MONO}" font-size="11" font-weight="800" letter-spacing="0.5" fill="${t.muted}">${esc(k.label)}</text>
        <text x="16" y="64" font-family="${SANS}" font-size="30" font-weight="800" fill="${t.fg}">${esc(k.value)}</text>
        <text x="16" y="86" font-family="${MONO}" font-size="11.5" font-weight="700" fill="${k.col}">${esc(k.sub)}</text>
      </g>`;
        })
        .join("")}
    </g>

    <!-- Vertical Divider -->
    <line x1="524" y1="72" x2="524" y2="294" stroke="${t.borderStrong}" stroke-width="1.2"/>

    <!-- RIGHT: Code DNA Spectrum -->
    <g transform="translate(548, 72)">
      <text x="0" y="16" font-family="${MONO}" font-size="12.5" font-weight="800" letter-spacing="0.9" fill="${t.fg}">ACTIVE CODEBASE DISTRIBUTION</text>
      <text x="${barW}" y="16" text-anchor="end" font-family="${MONO}" font-size="11.5" font-weight="700" fill="${t.muted}">TOP REPOS</text>

      <!-- Composite Bar -->
      <g transform="translate(0, 28)" clip-path="url(#dnaBarClip)">
        <rect width="${barW}" height="14" fill="${t.barTrack}"/>
        ${segs.map((s) => `<rect x="${s.x}" y="0" width="${s.w}" height="14" fill="${s.color}"/>`).join("")}
        <rect x="-120" y="0" width="110" height="14" fill="url(#barGlint)">
          <animate attributeName="x" values="-120;${barW + 120}" dur="2.8s" repeatCount="indefinite"/>
        </rect>
      </g>

      <!-- 5 Large Language Rows -->
      <g transform="translate(0, 62)">
        ${metrics.languages
          .map((lang, i) => {
            const y = i * 30;
            const maxPct = Math.max(35, ...metrics.languages.map((l) => l.pct));
            const fillW = Math.max(30, Math.round((lang.pct / maxPct) * 188));
            return `
        <g transform="translate(0, ${y})">
          <circle cx="6" cy="8" r="5" fill="${lang.color}">
            <animate attributeName="opacity" values="1;0.35;1" dur="${(1.8 + i * 0.3).toFixed(2)}s" repeatCount="indefinite"/>
          </circle>
          <text x="20" y="13" font-family="${MONO}" font-size="13.5" font-weight="700" fill="${t.fg}">${esc(lang.name)}</text>
          <rect x="176" y="3" width="192" height="10" rx="5" fill="${t.barTrack}"/>
          <clipPath id="lClip${i}"><rect x="176" y="3" width="${fillW}" height="10" rx="5"/></clipPath>
          <g clip-path="url(#lClip${i})">
            <rect x="176" y="3" width="${fillW}" height="10" rx="5" fill="${lang.color}"/>
            <rect x="120" y="3" width="60" height="10" fill="url(#barGlint)">
              <animate attributeName="x" values="110;390" dur="${(2.3 + i * 0.28).toFixed(2)}s" repeatCount="indefinite"/>
            </rect>
          </g>
          <text x="${barW}" y="13" text-anchor="end" font-family="${MONO}" font-size="13.5" font-weight="800" fill="${t.fgSoft}">${lang.pct.toFixed(1)}%</text>
        </g>`;
          })
          .join("")}
      </g>

      <!-- Live EKG Heartbeat -->
      <g transform="translate(0, 214)">
        <text x="0" y="9" font-family="${MONO}" font-size="11.5" font-weight="800" letter-spacing="0.8" fill="${t.muted}">ACTIVITY PULSE</text>
        <path d="${ekgPath}" stroke="${t.borderStrong}" stroke-width="1.6" fill="none"/>
        <path class="ekg-line" d="${ekgPath}" stroke="url(#ekgGrad)" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <circle r="4.5" fill="${t.accent2}" stroke="${isLight ? "#ffffff" : "none"}" stroke-width="${isLight ? "1.5" : "0"}">
          <animateMotion dur="3.0s" repeatCount="indefinite" path="${ekgPath}"/>
        </circle>
      </g>
    </g>
  </g>
  <rect x="1" y="1" width="998" height="322" rx="18" stroke="${t.borderStrong}" stroke-width="1.5" fill="none"/>
</svg>`;
}

/* ============================================================================
   7. DUAL-PULSE ANIMATED DIVIDER (1000 x 28)
   ============================================================================ */
function buildDividerSvg(t) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="28" viewBox="0 0 1000 28" fill="none">
  <defs>
    <linearGradient id="divLine" x1="0" y1="0" x2="1000" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.border}" stop-opacity="0"/>
      <stop offset="15%" stop-color="${t.borderStrong}"/>
      <stop offset="50%" stop-color="${t.accent}" stop-opacity="0.7"/>
      <stop offset="85%" stop-color="${t.borderStrong}"/>
      <stop offset="100%" stop-color="${t.border}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="pulseR" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${t.accent2}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="pulseL" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent2}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${t.accent2}"/>
      <stop offset="100%" stop-color="${t.accent3}" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <line x1="16" y1="14" x2="984" y2="14" stroke="url(#divLine)" stroke-width="1.6"/>
  <rect x="0" y="12" width="210" height="4" rx="2" fill="url(#pulseR)">
    <animate attributeName="x" values="-210;1020" dur="3.1s" repeatCount="indefinite"/>
  </rect>
  <rect x="1000" y="12" width="170" height="4" rx="2" fill="url(#pulseL)">
    <animate attributeName="x" values="1020;-170" dur="3.9s" repeatCount="indefinite"/>
  </rect>
  <polygon points="500,6 508,14 500,22 492,14" fill="${t.bgCard}" stroke="${t.accent}" stroke-width="2">
    <animateTransform attributeName="transform" type="rotate" from="0 500 14" to="360 500 14" dur="10s" repeatCount="indefinite"/>
  </polygon>
  <circle cx="500" cy="14" r="2.6" fill="${t.accent2}">
    <animate attributeName="r" values="1.8;3.6;1.8" dur="1.8s" repeatCount="indefinite"/>
  </circle>
</svg>`;
}

/* ============================================================================
   8. HORIZON FOOTER (1000 x 186) — SEPARATE HIGH-CONTRAST LIGHT & DARK WAVES
   ============================================================================ */
function buildFooterSvg(t) {
  const isLight = t.mode === "light";
  const sparks = [
    [90, 166, 2.8, 3.6, 0, t.accent],
    [195, 170, 2.4, 4.3, 0.8, t.accent2],
    [305, 162, 2.9, 3.9, 1.6, t.accent3],
    [420, 168, 2.5, 4.5, 0.4, t.accentSoft],
    [520, 164, 3.0, 3.7, 1.2, t.accent2],
    [630, 170, 2.6, 4.4, 2.0, t.accent],
    [740, 162, 2.8, 3.8, 0.6, t.accent3],
    [850, 168, 2.5, 4.6, 1.5, t.accent2],
    [930, 164, 2.9, 3.5, 2.3, t.accent],
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="186" viewBox="0 0 1000 186" fill="none">
  <defs>
    <linearGradient id="fBg" x1="0" y1="0" x2="1000" y2="186" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="50%" stop-color="${t.bg1}"/>
      <stop offset="100%" stop-color="${t.bg0}"/>
    </linearGradient>
    <linearGradient id="wGrad1" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="${t.wave1Op}"/>
      <stop offset="50%" stop-color="${t.accent2}" stop-opacity="${t.wave1Op}"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="${t.wave1Op}"/>
    </linearGradient>
    <linearGradient id="wGrad2" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent2}" stop-opacity="${t.wave2Op}"/>
      <stop offset="50%" stop-color="${t.accent3}" stop-opacity="${t.wave2Op}"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="${t.wave2Op}"/>
    </linearGradient>
    <linearGradient id="wGrad3" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent3}" stop-opacity="${t.wave3Op}"/>
      <stop offset="100%" stop-color="${t.accent2}" stop-opacity="${t.wave3Op}"/>
    </linearGradient>
    <clipPath id="fClip">
      <rect x="1" y="1" width="998" height="184" rx="18"/>
    </clipPath>
  </defs>

  <style>
    .w-drift-1 { animation: wMove1 7.5s linear infinite; }
    @keyframes wMove1 { from { transform: translateX(0px); } to { transform: translateX(-500px); } }
    .w-drift-2 { animation: wMove2 10.5s linear infinite; }
    @keyframes wMove2 { from { transform: translateX(-500px); } to { transform: translateX(0px); } }
    .w-drift-3 { animation: wMove1 14s linear infinite; }
  </style>

  <g clip-path="url(#fClip)">
    <rect width="1000" height="186" fill="url(#fBg)"/>

    <!-- Triple Drifting Horizon Layers -->
    <g class="w-drift-3">
      <path d="M 0 112 Q 125 76 250 112 T 500 112 T 750 112 T 1000 112 T 1250 112 T 1500 112 L 1500 186 L 0 186 Z" fill="url(#wGrad3)"/>
    </g>
    <g class="w-drift-1">
      <path d="M 0 124 Q 125 88 250 124 T 500 124 T 750 124 T 1000 124 T 1250 124 T 1500 124 L 1500 186 L 0 186 Z" fill="url(#wGrad1)"/>
    </g>
    <g class="w-drift-2">
      <path d="M 0 138 Q 125 104 250 138 T 500 138 T 750 138 T 1000 138 T 1250 138 T 1500 138 L 1500 186 L 0 186 Z" fill="url(#wGrad2)"/>
    </g>

    <!-- Rising Colored Sparks -->
    ${sparks
      .map(
        ([x, y, r, dur, delay, col]) => `
    <circle cx="${x}" cy="${y}" r="${r}" fill="${col}">
      <animate attributeName="cy" values="${y};20" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;${t.sparkOp};0" dur="${dur}s" begin="${delay}s" repeatCount="indefinite"/>
    </circle>`
      )
      .join("")}

    <!-- Large Crisp Closing Typography -->
    <text x="500" y="54" text-anchor="middle" font-family="${SANS}" font-size="25" font-weight="800" letter-spacing="-0.4" fill="${t.fg}">Let&apos;s Build Something Extraordinary Together</text>
    <text x="500" y="84" text-anchor="middle" font-family="${MONO}" font-size="13.5" font-weight="700" letter-spacing="1.0" fill="${t.fgSoft}">MD. SHAMSUDDOHA · CRAFTED IN NOAKHALI, BANGLADESH</text>

    <!-- Frosted High-Contrast Copyright Pill (always 100% legible over waves!) -->
    <rect x="228" y="132" width="544" height="32" rx="16" fill="${t.footerPillBg}" stroke="${isLight ? t.borderStrong : t.border}" stroke-width="1.2"/>
    <text x="500" y="152.5" text-anchor="middle" font-family="${MONO}" font-size="12.5" font-weight="800" letter-spacing="1.1" fill="${t.footerPillText}">© MD. SHAMSUDDOHA // STAR A REPO IF INSPIRED ★</text>
  </g>
  <rect x="1" y="1" width="998" height="184" rx="18" stroke="${t.borderStrong}" stroke-width="1.5" fill="none"/>
</svg>`;
}

/* ============================================================================
   9. CLICKABLE ANIMATED GLASS CTA PILL BUTTONS (Bold & Clear in Light + Dark)
   ============================================================================ */
function buildCtaButtonSvg(t, cfg) {
  const isLight = t.mode === "light";
  const w = cfg.width || 202;
  const h = 46;
  const isPrimary = cfg.primary;
  const bg = isPrimary ? t.accent : t.bgCard;
  const textCol = isPrimary ? "#ffffff" : t.fg;
  const strokeCol = isPrimary ? t.accentSoft : cfg.accentColor || t.borderStrong;
  const glintColor = isPrimary ? "#ffffff" : isLight ? (cfg.accentColor || t.accent) : "#ffffff";
  const glintOp = isPrimary ? "0.45" : t.btnGlintOp;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">
  <defs>
    <linearGradient id="btnGrad" x1="0" y1="0" x2="${w}" y2="${h}" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${isLight ? "#c2410c" : t.accentSoft}"/>
    </linearGradient>
    <linearGradient id="sheenGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${glintColor}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${glintColor}" stop-opacity="${glintOp}"/>
      <stop offset="100%" stop-color="${glintColor}" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="btnClip">
      <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="23"/>
    </clipPath>
  </defs>

  <g clip-path="url(#btnClip)">
    <rect width="${w}" height="${h}" rx="23" fill="${isPrimary ? "url(#btnGrad)" : bg}"/>
    <rect x="-80" y="-10" width="70" height="${h + 20}" transform="skewX(-22)" fill="url(#sheenGrad)">
      <animate attributeName="x" values="-90;${w + 90}" dur="${cfg.sheenDur || "3.0s"}" begin="${cfg.sheenDelay || "0s"}" repeatCount="indefinite"/>
    </rect>
    <g transform="translate(24, 23)">
      ${cfg.iconSvg(isPrimary ? "#ffffff" : cfg.accentColor || t.accent)}
    </g>
    <text x="${Math.round(w / 2) + 11}" y="28" text-anchor="middle" font-family="${MONO}" font-size="13" font-weight="800" letter-spacing="0.7" fill="${textCol}">${esc(cfg.label)}</text>
  </g>
  <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="23" stroke="${strokeCol}" stroke-width="${isLight ? "1.8" : "1.4"}" fill="none"/>
</svg>`;
}

async function main() {
  const metrics = await fetchLiveMetrics();
  console.log("Loaded metrics:", JSON.stringify(metrics, null, 2));

  const ctaButtons = [
    {
      name: "btn-portfolio",
      cfg: () => ({
        label: "3D PORTFOLIO",
        width: 202,
        primary: true,
        sheenDur: "2.6s",
        sheenDelay: "0s",
        iconSvg: (c) =>
          `<circle cx="0" cy="0" r="8" stroke="${c}" stroke-width="1.8" fill="none"/><ellipse cx="0" cy="0" rx="3.6" ry="8" stroke="${c}" stroke-width="1.4" fill="none"/><line x1="-8" y1="0" x2="8" y2="0" stroke="${c}" stroke-width="1.4"/>`,
      }),
    },
    {
      name: "btn-linkedin",
      cfg: (t) => ({
        label: "LINKEDIN",
        width: 174,
        accentColor: t.accent2,
        sheenDur: "3.4s",
        sheenDelay: "0.7s",
        iconSvg: (c) =>
          `<rect x="-7.5" y="-7.5" width="15" height="15" rx="3" stroke="${c}" stroke-width="1.8" fill="none"/><circle cx="-3.2" cy="-2.5" r="1.3" fill="${c}"/><line x1="-3.2" y1="0" x2="-3.2" y2="4.2" stroke="${c}" stroke-width="1.7"/><path d="M0.6 4.2 L0.6 0.6 C0.6 -0.8 3.8 -0.8 3.8 0.9 L3.8 4.2" stroke="${c}" stroke-width="1.7" fill="none"/>`,
      }),
    },
    {
      name: "btn-email",
      cfg: (t) => ({
        label: "EMAIL ME",
        width: 174,
        accentColor: t.accent3,
        sheenDur: "3.8s",
        sheenDelay: "1.4s",
        iconSvg: (c) =>
          `<rect x="-8.5" y="-6" width="17" height="12" rx="2.2" stroke="${c}" stroke-width="1.8" fill="none"/><path d="M-7.8 -4.8 L0 1.2 L7.8 -4.8" stroke="${c}" stroke-width="1.7" fill="none"/>`,
      }),
    },
    {
      name: "btn-resume",
      cfg: (t) => ({
        label: "VIEW CV / PDF",
        width: 198,
        accentColor: t.accent,
        sheenDur: "4.2s",
        sheenDelay: "2.1s",
        iconSvg: (c) =>
          `<path d="M-6 -8 L2 -8 L6.5 -3.5 L6.5 8 L-6 8 Z" stroke="${c}" stroke-width="1.7" fill="none"/><path d="M2 -8 L2 -3.5 L6.5 -3.5" stroke="${c}" stroke-width="1.5" fill="none"/><line x1="-2.8" y1="0.8" x2="3.2" y2="0.8" stroke="${c}" stroke-width="1.5"/><line x1="-2.8" y1="4" x2="2.2" y2="4" stroke="${c}" stroke-width="1.5"/>`,
      }),
    },
  ];

  const generators = [
    ["hero", (t) => buildHeroSvg(t, metrics)],
    ["terminal", buildTerminalSvg],
    ["tech-orbit", buildTechOrbitSvg],
    ["projects-showcase", buildProjectsShowcaseSvg],
    ["honors", buildHonorsSvg],
    ["telemetry", (t) => buildTelemetrySvg(t, metrics)],
    ["divider", buildDividerSvg],
    ["footer", buildFooterSvg],
    ...ctaButtons.map((b) => [b.name, (t) => buildCtaButtonSvg(t, b.cfg(t))]),
  ];

  const telemetryOnly = process.argv.includes("--telemetry-only");

  for (const [name, fn] of generators) {
    if (telemetryOnly && name !== "telemetry" && name !== "hero") continue;
    for (const [mode, theme] of Object.entries(THEMES)) {
      const outPath = path.join(ASSETS_DIR, `${name}-${mode}.svg`);
      fs.writeFileSync(outPath, fn(theme), "utf8");
      console.log(`Generated ${path.relative(ROOT, outPath)}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
