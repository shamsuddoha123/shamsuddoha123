#!/usr/bin/env node
/**
 * Shamsuddoha OS — Bespoke Dual-Theme Animated SVG Generator
 * Zero dependencies. Runs locally or inside GitHub Actions every 12h
 * to keep GitHub telemetry & language DNA live and 100% self-hosted.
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

// Bespoke "Shamsuddoha OS" design tokens — mirrored from shamsuddoha-portfolio
const THEMES = {
  dark: {
    mode: "dark",
    bg0: "#09090b",
    bg1: "#111117",
    bgCard: "#14141c",
    bgPill: "#1a1a24",
    fg: "#f6f3ec",
    fgSoft: "#c4bfb4",
    muted: "#847f76",
    border: "rgba(246,243,236,0.12)",
    borderStrong: "rgba(246,243,236,0.22)",
    grid: "rgba(246,243,236,0.045)",
    accent: "#f97316",
    accentSoft: "#fb923c",
    accent2: "#14b8a6",
    accent2Soft: "#2dd4bf",
    accent3: "#eab308",
    glow1: "#f97316",
    glow2: "#14b8a6",
    termBg: "#0d0d13",
    termBar: "#171721",
    barTrack: "#22222e",
    snakeCell0: "#161620",
    snakeCell1: "#2a201b",
    snakeCell2: "#7c3413",
    snakeCell3: "#c2410c",
    snakeCell4: "#f97316",
    snakeHead: "#2dd4bf",
    snakeBody: "#14b8a6",
  },
  light: {
    mode: "light",
    bg0: "#f7f4ee",
    bg1: "#ffffff",
    bgCard: "#fffdf9",
    bgPill: "#efe9de",
    fg: "#121316",
    fgSoft: "#3d4049",
    muted: "#6b6e78",
    border: "rgba(18,19,22,0.12)",
    borderStrong: "rgba(18,19,22,0.22)",
    grid: "rgba(18,19,22,0.055)",
    accent: "#d9480f",
    accentSoft: "#ea580c",
    accent2: "#0f766e",
    accent2Soft: "#14b8a6",
    accent3: "#b45309",
    glow1: "#ea580c",
    glow2: "#0f766e",
    termBg: "#fbf9f4",
    termBar: "#efe9de",
    barTrack: "#e6dfd2",
    snakeCell0: "#ebe5d8",
    snakeCell1: "#f6d5c1",
    snakeCell2: "#f3a273",
    snakeCell3: "#ea580c",
    snakeCell4: "#c2410c",
    snakeHead: "#0f766e",
    snakeBody: "#14b8a6",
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

// Default verified metrics from live GitHub API (used as instant fallback offline)
const FALLBACK_METRICS = {
  publicRepos: 51,
  originalRepos: 50,
  followers: 8,
  totalStars: 0,
  totalForks: 2,
  updatedLabel: "LIVE · SYNCED",
  languages: [
    { name: "Dart / Flutter", pct: 34.8, color: "#02B7F1" },
    { name: "Python & ML", pct: 28.4, color: "#14b8a6" },
    { name: "TypeScript / Web", pct: 19.6, color: "#f97316" },
    { name: "C / C++ Systems", pct: 10.2, color: "#eab308" },
    { name: "Java / SQL / PHP", pct: 7.0, color: "#a855f7" },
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

    // Aggregate raw language bytes across active repositories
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
        // skip individual failure
      }
    }

    // Group into meaningful engineering tracks (capped notebook boilerplate so real code shines)
    const buckets = {
      "Dart / Flutter": (rawLangs.Dart || 0),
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
      "Dart / Flutter": "#0EA5E9",
      "Python & ML": "#14b8a6",
      "TypeScript / Web": "#f97316",
      "C / C++ Systems": "#eab308",
      "Java / SQL / PHP": "#8b5cf6",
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
      // Normalize to 100.0%
      const sum = languages.reduce((a, l) => a + l.pct, 0);
      languages = languages.map((l, idx) => ({
        ...l,
        pct:
          idx === 0
            ? Number((100 - languages.slice(1).reduce((a, x) => a + Number(((x.pct / sum) * 100).toFixed(1)), 0)).toFixed(1))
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
   1. HERO SVG — SHAMSUDDOHA OS // MISSION CONTROL + 3D ORBITAL CORE
   ============================================================================ */
function buildHeroSvg(t, metrics) {
  const isDark = t.mode === "dark";
  const roles = [
    "Full Stack Developer  ·  Next.js · NestJS · TypeScript",
    "Flutter Mobile Architect  ·  Cross-Platform & Firebase",
    "Applied AI / ML & Computer Vision Explorer",
    "National Robotics Champion  ·  ARC 2.0 & ISIF Medalist",
  ];

  const statsPills = [
    { val: `${metrics.publicRepos}+`, lbl: "PUBLIC REPOS", col: t.accent },
    { val: "9+", lbl: "SHIPPED APPS", col: t.accent2 },
    { val: "6", lbl: "AWARDS WON", col: t.accent3 },
    { val: "3.84", lbl: "CGPA · IIT NSTU", col: t.accentSoft },
  ];

  // Subtle decorative stars / particles
  const particles = [
    [130, 88, 1.8, 0.55, 3.2],
    [320, 62, 1.4, 0.45, 4.1],
    [540, 82, 2.0, 0.5, 2.9],
    [760, 72, 1.5, 0.4, 3.8],
    [1080, 96, 2.1, 0.6, 3.4],
    [1135, 290, 1.6, 0.45, 4.3],
    [830, 345, 1.9, 0.5, 3.1],
    [220, 358, 1.5, 0.4, 3.9],
    [610, 340, 1.7, 0.45, 4.5],
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="410" viewBox="0 0 1200 410" fill="none">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1200" y2="410" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="55%" stop-color="${t.bg1}"/>
      <stop offset="100%" stop-color="${t.bg0}"/>
    </linearGradient>

    <radialGradient id="aurora1" cx="18%" cy="18%" r="52%">
      <stop offset="0%" stop-color="${t.glow1}" stop-opacity="${isDark ? "0.28" : "0.17"}"/>
      <stop offset="55%" stop-color="${t.glow1}" stop-opacity="${isDark ? "0.07" : "0.04"}"/>
      <stop offset="100%" stop-color="${t.glow1}" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="aurora2" cx="84%" cy="76%" r="50%">
      <stop offset="0%" stop-color="${t.glow2}" stop-opacity="${isDark ? "0.26" : "0.16"}"/>
      <stop offset="55%" stop-color="${t.glow2}" stop-opacity="${isDark ? "0.06" : "0.04"}"/>
      <stop offset="100%" stop-color="${t.glow2}" stop-opacity="0"/>
    </radialGradient>

    <linearGradient id="nameGrad" x1="0%" y1="0%" x2="200%" y2="0%">
      <stop offset="0%" stop-color="${t.fg}"/>
      <stop offset="32%" stop-color="${t.accent}"/>
      <stop offset="50%" stop-color="${t.accent2}"/>
      <stop offset="68%" stop-color="${t.fg}"/>
      <stop offset="100%" stop-color="${t.accent}"/>
      <animate attributeName="x1" values="-100%;100%" dur="7s" repeatCount="indefinite"/>
      <animate attributeName="x2" values="100%;300%" dur="7s" repeatCount="indefinite"/>
    </linearGradient>

    <linearGradient id="accentLine" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="25%" stop-color="${t.accent}" stop-opacity="0.9"/>
      <stop offset="75%" stop-color="${t.accent2}" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${t.accent2}" stop-opacity="0"/>
    </linearGradient>

    <radialGradient id="coreOrb" cx="38%" cy="34%" r="65%">
      <stop offset="0%" stop-color="${t.accentSoft}"/>
      <stop offset="48%" stop-color="${t.accent}"/>
      <stop offset="88%" stop-color="${t.accent2}"/>
      <stop offset="100%" stop-color="${t.bg0}"/>
    </radialGradient>

    <linearGradient id="ringStroke" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0.95"/>
      <stop offset="50%" stop-color="${t.accent2}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="${t.accent3}" stop-opacity="0.9"/>
    </linearGradient>

    <linearGradient id="ringStroke2" x1="100%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${t.accent2}" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0.25"/>
    </linearGradient>

    <pattern id="draftGrid" width="44" height="44" patternUnits="userSpaceOnUse">
      <path d="M 44 0 L 0 0 0 44" fill="none" stroke="${t.grid}" stroke-width="1"/>
    </pattern>

    <clipPath id="frameClip">
      <rect x="1" y="1" width="1198" height="408" rx="22"/>
    </clipPath>

    <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="8" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <style>
    .scan-beam { animation: scanMove 9s ease-in-out infinite; }
    @keyframes scanMove {
      0%, 100% { transform: translateX(-280px); opacity: 0; }
      15% { opacity: 0.7; }
      85% { opacity: 0.7; }
      98% { transform: translateX(1260px); opacity: 0; }
    }

    .pulse-dot { animation: pulseFade 2.1s ease-in-out infinite; }
    @keyframes pulseFade {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.25; }
    }

    .role-0 { animation: roleCycle 16s ease-in-out infinite 0s; }
    .role-1 { animation: roleCycle 16s ease-in-out infinite -12s; }
    .role-2 { animation: roleCycle 16s ease-in-out infinite -8s; }
    .role-3 { animation: roleCycle 16s ease-in-out infinite -4s; }
    @keyframes roleCycle {
      0%   { opacity: 1; transform: translateY(0px); }
      20%  { opacity: 1; transform: translateY(0px); }
      24%  { opacity: 0; transform: translateY(-9px); }
      95%  { opacity: 0; transform: translateY(9px); }
      100% { opacity: 1; transform: translateY(0px); }
    }

    .caret-blink { animation: blink 1s step-end infinite; }
    @keyframes blink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }

    .wave-dash {
      stroke-dasharray: 18 10;
      animation: dashFlow 3.5s linear infinite;
    }
    @keyframes dashFlow {
      to { stroke-dashoffset: -112; }
    }

    .float-slow { animation: floatY 5.5s ease-in-out infinite; }
    @keyframes floatY {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-7px); }
    }
  </style>

  <!-- Outer Frame -->
  <g clip-path="url(#frameClip)">
    <rect width="1200" height="410" fill="url(#bgGrad)"/>
    <rect width="1200" height="410" fill="url(#draftGrid)"/>

    <!-- Drifting Feathered Aurora Orbs -->
    <ellipse cx="220" cy="70" rx="460" ry="260" fill="url(#aurora1)">
      <animate attributeName="cx" values="200;280;200" dur="14s" repeatCount="indefinite"/>
      <animate attributeName="cy" values="60;110;60" dur="11s" repeatCount="indefinite"/>
    </ellipse>
    <ellipse cx="980" cy="320" rx="440" ry="250" fill="url(#aurora2)">
      <animate attributeName="cx" values="990;910;990" dur="15s" repeatCount="indefinite"/>
      <animate attributeName="cy" values="330;270;330" dur="12s" repeatCount="indefinite"/>
    </ellipse>

    <!-- Subtle Vertical Telemetry Scan Beam -->
    <rect class="scan-beam" x="0" y="0" width="220" height="410" fill="url(#aurora2)" opacity="0.22"/>

    <!-- Micro Starfield Particles -->
    ${particles
      .map(
        ([cx, cy, r, op, dur], i) => `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${i % 2 === 0 ? t.accentSoft : t.accent2Soft}" opacity="${op}">
      <animate attributeName="opacity" values="${op};0.12;${op}" dur="${dur}s" repeatCount="indefinite"/>
    </circle>`
      )
      .join("")}

    <!-- Top OS Status Chrome -->
    <rect x="0" y="0" width="1200" height="44" fill="${t.termBar}" fill-opacity="${isDark ? "0.72" : "0.78"}"/>
    <line x1="0" y1="44" x2="1200" y2="44" stroke="${t.border}" stroke-width="1"/>
    <line x1="0" y1="1.5" x2="1200" y2="1.5" stroke="url(#accentLine)" stroke-width="2.5"/>

    <!-- Window Dots & System Status -->
    <circle cx="28" cy="22" r="5" fill="${t.accent}"/>
    <circle cx="46" cy="22" r="5" fill="${t.accent3}"/>
    <circle cx="64" cy="22" r="5" fill="${t.accent2}"/>

    <circle class="pulse-dot" cx="96" cy="22" r="4" fill="#22c55e"/>
    <text x="108" y="26" font-family="${MONO}" font-size="11.5" font-weight="700" letter-spacing="1.4" fill="${t.fgSoft}">SHAMSUDDOHA_OS // v2.6 ONLINE</text>

    <text x="600" y="26" text-anchor="middle" font-family="${MONO}" font-size="11" letter-spacing="1.2" fill="${t.muted}">IIT · NSTU  |  B.SC. SOFTWARE ENGINEERING</text>

    <text x="1168" y="26" text-anchor="end" font-family="${MONO}" font-size="11" letter-spacing="1.1" fill="${t.accent2}">NOAKHALI, BD · 22.87°N 91.10°E</text>

    <!-- Corner Architectural Registration Marks -->
    <path d="M22 68 L22 58 L32 58" stroke="${t.accent}" stroke-width="1.5" stroke-opacity="0.7"/>
    <path d="M1178 68 L1178 58 L1168 58" stroke="${t.accent2}" stroke-width="1.5" stroke-opacity="0.7"/>
    <path d="M22 384 L22 394 L32 394" stroke="${t.accent2}" stroke-width="1.5" stroke-opacity="0.7"/>
    <path d="M1178 384 L1178 394 L1168 394" stroke="${t.accent}" stroke-width="1.5" stroke-opacity="0.7"/>

    <!-- LEFT CONTENT STAGE -->
    <g transform="translate(56, 92)">
      <!-- Eyebrow Pill -->
      <rect x="0" y="0" width="336" height="28" rx="14" fill="${t.bgPill}" stroke="${t.borderStrong}" stroke-width="1"/>
      <circle cx="16" cy="14" r="4" fill="${t.accent}">
        <animate attributeName="r" values="3.5;5;3.5" dur="2.2s" repeatCount="indefinite"/>
      </circle>
      <text x="29" y="18.2" font-family="${MONO}" font-size="11" font-weight="700" letter-spacing="1.2" fill="${t.fgSoft}">HELLO WORLD  ·  BUILDING DIGITAL SYSTEMS</text>

      <!-- Display Name with Shimmering Gradient -->
      <text x="0" y="96" font-family="${SANS}" font-size="60" font-weight="800" letter-spacing="-1.6" fill="url(#nameGrad)">Md. Shamsuddoha</text>

      <!-- Bilingual Subtitle + Handle -->
      <text x="2" y="126" font-family="${MONO}" font-size="14" font-weight="600" letter-spacing="0.8" fill="${t.muted}">@shamsuddoha123  ·  Architecting Full-Stack Web, Flutter &amp; Applied AI</text>

      <!-- Animated Self-Hosted Role Cyclist Bar -->
      <rect x="0" y="146" width="668" height="46" rx="12" fill="${t.termBg}" stroke="${t.borderStrong}" stroke-width="1"/>
      <rect x="0" y="146" width="4" height="46" rx="2" fill="${t.accent}"/>
      <text x="18" y="174" font-family="${MONO}" font-size="15" font-weight="700" fill="${t.accent2}">&gt;_</text>

      <g font-family="${MONO}" font-size="15.5" font-weight="600" fill="${t.fg}">
        ${roles
          .map(
            (role, idx) =>
              `<text class="role-${idx}" x="48" y="174.5">${esc(role)}</text>`
          )
          .join("\n        ")}
      </g>
      <rect class="caret-blink" x="644" y="160" width="9" height="18" rx="2" fill="${t.accent}"/>

      <!-- 4 Live Telemetry Stat Cards -->
      <g transform="translate(0, 212)">
        ${statsPills
          .map((s, i) => {
            const x = i * 170;
            return `
        <g transform="translate(${x}, 0)">
          <rect width="158" height="62" rx="12" fill="${t.bgCard}" stroke="${t.border}" stroke-width="1"/>
          <rect x="12" y="0" width="42" height="2.5" rx="1.25" fill="${s.col}"/>
          <text x="16" y="31" font-family="${SANS}" font-size="22" font-weight="800" fill="${t.fg}">${esc(s.val)}</text>
          <text x="16" y="49" font-family="${MONO}" font-size="9.5" font-weight="700" letter-spacing="0.9" fill="${t.muted}">${esc(s.lbl)}</text>
        </g>`;
          })
          .join("")}
      </g>
    </g>

    <!-- RIGHT SIDE KINETIC 3D ORBITAL CORE (Inspired by Shamsuddoha OS + NASA WAVE) -->
    <g transform="translate(970, 218)">
      <!-- Pulsing Radar Rings -->
      <circle cx="0" cy="0" r="68" stroke="${t.accent}" stroke-width="1" fill="none" opacity="0.4">
        <animate attributeName="r" values="62;148" dur="4.2s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0.5;0" dur="4.2s" repeatCount="indefinite"/>
      </circle>
      <circle cx="0" cy="0" r="68" stroke="${t.accent2}" stroke-width="1" fill="none" opacity="0.4">
        <animate attributeName="r" values="62;148" dur="4.2s" begin="2.1s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0.5;0" dur="4.2s" begin="2.1s" repeatCount="indefinite"/>
      </circle>

      <!-- Outer Precision Calibration Dial -->
      <circle cx="0" cy="0" r="142" stroke="${t.border}" stroke-width="1" stroke-dasharray="4 7" fill="none">
        <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="48s" repeatCount="indefinite"/>
      </circle>

      <!-- Tilted Gyroscopic Orbit Ring 1 -->
      <g transform="rotate(-24)">
        <ellipse cx="0" cy="0" rx="134" ry="52" stroke="url(#ringStroke)" stroke-width="1.8" fill="none"/>
        <circle r="6" fill="${t.accent}" filter="url(#softGlow)">
          <animateMotion dur="7s" repeatCount="indefinite" path="M -134 0 A 134 52 0 1 0 134 0 A 134 52 0 1 0 -134 0"/>
        </circle>
      </g>

      <!-- Tilted Gyroscopic Orbit Ring 2 -->
      <g transform="rotate(34)">
        <ellipse cx="0" cy="0" rx="126" ry="48" stroke="url(#ringStroke2)" stroke-width="1.6" stroke-dasharray="10 6" fill="none"/>
        <circle r="5.5" fill="${t.accent2}" filter="url(#softGlow)">
          <animateMotion dur="9s" repeatCount="indefinite" path="M 126 0 A 126 48 0 1 1 -126 0 A 126 48 0 1 1 126 0"/>
        </circle>
      </g>

      <!-- Equatorial Ring 3 -->
      <g transform="rotate(86)">
        <ellipse cx="0" cy="0" rx="112" ry="42" stroke="${t.accent3}" stroke-opacity="0.45" stroke-width="1.2" fill="none"/>
        <circle r="4.5" fill="${t.accent3}">
          <animateMotion dur="11s" repeatCount="indefinite" path="M -112 0 A 112 42 0 1 0 112 0 A 112 42 0 1 0 -112 0"/>
        </circle>
      </g>

      <!-- Breathing Core Sphere + Wireframe Meridians -->
      <g class="float-slow">
        <circle cx="0" cy="0" r="62" fill="${t.accent}" opacity="${isDark ? "0.18" : "0.12"}" filter="url(#softGlow)">
          <animate attributeName="r" values="58;68;58" dur="4s" repeatCount="indefinite"/>
        </circle>
        <circle cx="0" cy="0" r="52" fill="url(#coreOrb)" stroke="${t.borderStrong}" stroke-width="1.2"/>
        <!-- Wireframe Latitude / Longitude Arcs -->
        <ellipse cx="0" cy="0" rx="52" ry="18" stroke="#ffffff" stroke-opacity="0.32" stroke-width="1" fill="none"/>
        <ellipse cx="0" cy="0" rx="22" ry="52" stroke="#ffffff" stroke-opacity="0.32" stroke-width="1" fill="none">
          <animate attributeName="rx" values="12;42;12" dur="6s" repeatCount="indefinite"/>
        </ellipse>
        <line x1="-52" y1="0" x2="52" y2="0" stroke="#ffffff" stroke-opacity="0.24" stroke-width="1"/>
        <!-- Centered Monogram inside Core -->
        <text x="0" y="9" text-anchor="middle" font-family="${SANS}" font-size="26" font-weight="800" letter-spacing="1.5" fill="#ffffff">MS</text>
      </g>

      <!-- Floating Domain Micro-Tags around Orbit -->
      <g transform="translate(-148, -104)">
        <rect width="78" height="24" rx="12" fill="${t.bgCard}" stroke="${t.accent}" stroke-opacity="0.6" stroke-width="1"/>
        <text x="39" y="15.5" text-anchor="middle" font-family="${MONO}" font-size="10" font-weight="700" fill="${t.fg}">FLUTTER</text>
      </g>
      <g transform="translate(88, -112)">
        <rect width="80" height="24" rx="12" fill="${t.bgCard}" stroke="${t.accent2}" stroke-opacity="0.6" stroke-width="1"/>
        <text x="40" y="15.5" text-anchor="middle" font-family="${MONO}" font-size="10" font-weight="700" fill="${t.fg}">NEXT.JS</text>
      </g>
      <g transform="translate(-156, 86)">
        <rect width="76" height="24" rx="12" fill="${t.bgCard}" stroke="${t.accent3}" stroke-opacity="0.65" stroke-width="1"/>
        <text x="38" y="15.5" text-anchor="middle" font-family="${MONO}" font-size="10" font-weight="700" fill="${t.fg}">AI / ML</text>
      </g>
      <g transform="translate(90, 92)">
        <rect width="84" height="24" rx="12" fill="${t.bgCard}" stroke="${t.accent}" stroke-opacity="0.6" stroke-width="1"/>
        <text x="42" y="15.5" text-anchor="middle" font-family="${MONO}" font-size="10" font-weight="700" fill="${t.fg}">NEST.JS</text>
      </g>
    </g>

    <!-- Bottom Live Telemetry Signal Line -->
    <path class="wave-dash" d="M 56 392 L 420 392 L 442 384 L 460 398 L 478 392 L 730 392 L 750 385 L 766 398 L 784 392 L 1144 392" stroke="url(#accentLine)" stroke-width="1.6" fill="none" opacity="0.75"/>
  </g>

  <!-- Crisp Outer Border -->
  <rect x="1" y="1" width="1198" height="408" rx="22" stroke="${t.borderStrong}" stroke-width="1.2" fill="none"/>
</svg>`;
}

/* ============================================================================
   2. TERMINAL SVG — LIVE NEOFETCH / WHOAMI CONSOLE
   ============================================================================ */
function buildTerminalSvg(t) {
  const isDark = t.mode === "dark";
  const lines = [
    { key: "role       ", val: "Full Stack & Flutter Developer  ·  AI/ML & Vision Explorer", col: t.fg },
    { key: "education  ", val: "B.Sc. (Hons) Software Engineering @ IIT, NSTU  (CGPA 3.84)", col: t.accent2Soft },
    { key: "flagships  ", val: "ParkFinity  ·  WAVE (NASA 3D Earth)  ·  ExchangeBD  ·  KhaiKhai", col: t.fg },
    { key: "awards     ", val: "Champion ARC 2.0  ·  Runner-Up IUT Automech  ·  Bronze ISIF", col: t.accent3 },
    { key: "philosophy ", val: "\"Clean architecture underneath; interfaces users genuinely enjoy.\"", col: t.fgSoft },
    { key: "status     ", val: "[OPEN]  Ready for SWE, Full-Stack & Flutter collaborations", col: t.accent },
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="278" viewBox="0 0 1200 278" fill="none">
  <defs>
    <linearGradient id="tBg" x1="0" y1="0" x2="1200" y2="278" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.termBg}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <linearGradient id="tAccent" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${t.accent2}"/>
    </linearGradient>
    <clipPath id="termClip">
      <rect x="1" y="1" width="1198" height="276" rx="18"/>
    </clipPath>
  </defs>

  <style>
    .t-arrow { animation: arrowPulse 3.6s ease-in-out infinite; }
    .t-a0 { animation-delay: 0s; }
    .t-a1 { animation-delay: 0.6s; }
    .t-a2 { animation-delay: 1.2s; }
    .t-a3 { animation-delay: 1.8s; }
    .t-a4 { animation-delay: 2.4s; }
    .t-a5 { animation-delay: 3.0s; }
    @keyframes arrowPulse {
      0%, 100% { opacity: 0.45; }
      20%      { opacity: 1; }
      45%      { opacity: 0.45; }
    }
    .blink-c { animation: cBlink 1s step-end infinite; }
    @keyframes cBlink {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }
    .sweep-bar { animation: barSweep 5s ease-in-out infinite; }
    @keyframes barSweep {
      0% { transform: translateX(0px); }
      50% { transform: translateX(132px); }
      100% { transform: translateX(0px); }
    }
  </style>

  <g clip-path="url(#termClip)">
    <rect width="1200" height="278" fill="url(#tBg)"/>

    <!-- Title Bar -->
    <rect width="1200" height="40" fill="${t.termBar}"/>
    <line x1="0" y1="40" x2="1200" y2="40" stroke="${t.border}" stroke-width="1"/>
    <circle cx="24" cy="20" r="5.5" fill="#ef4444" fill-opacity="0.85"/>
    <circle cx="44" cy="20" r="5.5" fill="#eab308" fill-opacity="0.85"/>
    <circle cx="64" cy="20" r="5.5" fill="#22c55e" fill-opacity="0.85"/>

    <text x="600" y="24" text-anchor="middle" font-family="${MONO}" font-size="12" font-weight="600" fill="${t.muted}">zsh  —  shamsuddoha@nstu-iit: ~/profile</text>
    <text x="1174" y="24" text-anchor="end" font-family="${MONO}" font-size="11" font-weight="700" fill="${t.accent2}">UTF-8 · EN/BN</text>

    <!-- Left Architectural Monogram Badge -->
    <g transform="translate(132, 156)">
      <circle cx="0" cy="0" r="70" fill="${t.bgCard}" stroke="${t.border}" stroke-width="1.2"/>
      <circle cx="0" cy="0" r="60" stroke="url(#tAccent)" stroke-width="2" stroke-dasharray="14 8" fill="none">
        <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="20s" repeatCount="indefinite"/>
      </circle>
      <circle cx="0" cy="0" r="48" stroke="${t.accent2}" stroke-opacity="0.35" stroke-width="1.2" stroke-dasharray="4 6" fill="none">
        <animateTransform attributeName="transform" type="rotate" from="360 0 0" to="0 0 0" dur="14s" repeatCount="indefinite"/>
      </circle>
      <text x="0" y="8" text-anchor="middle" font-family="${SANS}" font-size="30" font-weight="800" fill="${t.fg}">MS</text>
      <text x="0" y="26" text-anchor="middle" font-family="${MONO}" font-size="9.5" font-weight="700" letter-spacing="1.4" fill="${t.accent}">DEV.OS</text>
    </g>

    <!-- Vertical Divider -->
    <line x1="248" y1="62" x2="248" y2="246" stroke="${t.border}" stroke-width="1" stroke-dasharray="3 4"/>

    <!-- Command Prompt Header -->
    <g transform="translate(278, 76)">
      <text x="0" y="0" font-family="${MONO}" font-size="13.5" font-weight="700">
        <tspan fill="${t.accent2}">shamsuddoha@os</tspan>
        <tspan fill="${t.muted}">:</tspan>
        <tspan fill="${t.accent}">~</tspan>
        <tspan fill="${t.muted}">$ </tspan>
        <tspan fill="${t.fg}">whoami --verbose --stack</tspan>
      </text>

      <!-- Key-Value Readout Lines (true columnar alignment + live scanner pulse) -->
      ${lines
        .map((row, idx) => {
          const y = 30 + idx * 26;
          return `
      <g font-family="${MONO}" font-size="13">
        <text x="0" y="${y}" class="t-arrow t-a${idx}" fill="${t.accent}" font-weight="700">▸</text>
        <text x="16" y="${y}" fill="${t.muted}" font-weight="700">${esc(row.key.trim())}</text>
        <text x="108" y="${y}" fill="${t.borderStrong}">::</text>
        <text x="134" y="${y}" fill="${row.col}" font-weight="${idx === 5 ? "700" : "500"}">${esc(row.val)}</text>
      </g>`;
        })
        .join("")}

      <!-- Live Prompt Cursor on Bottom Line -->
      <text x="0" y="188" font-family="${MONO}" font-size="12.5" fill="${t.muted}">
        <tspan fill="${t.accent2}" font-weight="700">❯</tspan> Ready to engineer something unforgettable
      </text>
      <rect class="blink-c" x="334" y="176" width="8.5" height="15" rx="1.5" fill="${t.accent}"/>
    </g>

    <!-- Subtle Bottom Activity Progress Indicator -->
    <rect x="978" y="252" width="190" height="4" rx="2" fill="${t.barTrack}"/>
    <rect class="sweep-bar" x="978" y="252" width="58" height="4" rx="2" fill="url(#tAccent)"/>
  </g>
  <rect x="1" y="1" width="1198" height="276" rx="18" stroke="${t.borderStrong}" stroke-width="1.2" fill="none"/>
</svg>`;
}

/* ============================================================================
   3. TECH ORBIT MARQUEE — SEAMLESS INFINITE DUAL-TRACK ANIMATED STACK
   ============================================================================ */
function buildTechOrbitSvg(t) {
  const row1 = [
    { name: "TypeScript", color: "#3178C6" },
    { name: "Next.js 16", color: "#f97316" },
    { name: "React 19", color: "#06B6D4" },
    { name: "NestJS", color: "#E0234E" },
    { name: "Node.js", color: "#22C55E" },
    { name: "Flutter", color: "#0EA5E9" },
    { name: "Dart", color: "#00B4AB" },
    { name: "Python", color: "#EAB308" },
    { name: "PostgreSQL", color: "#3B82F6" },
    { name: "Firebase", color: "#F59E0B" },
    { name: "Supabase", color: "#10B981" },
    { name: "Docker", color: "#0284C7" },
  ];

  const row2 = [
    { name: "TensorFlow", color: "#FF6F00" },
    { name: "OpenCV", color: "#14B8A6" },
    { name: "YOLO / CBAM", color: "#EF4444" },
    { name: "scikit-learn", color: "#F97316" },
    { name: "Three.js", color: "#8B5CF6" },
    { name: "Java / Swing", color: "#EA580C" },
    { name: "C / C++", color: "#2563EB" },
    { name: "Prisma ORM", color: "#0F766E" },
    { name: "AWS Cloud", color: "#F59E0B" },
    { name: "Stripe API", color: "#635BFF" },
    { name: "SSLCommerz", color: "#16A34A" },
    { name: "GitHub Actions", color: "#2088FF" },
  ];

  function buildTrack(items, y) {
    const gap = 14;
    let cursor = 0;
    const placed = items.map((item) => {
      const w = Math.max(114, Math.round(item.name.length * 8.4 + 46));
      const obj = { ...item, x: cursor, w };
      cursor += w + gap;
      return obj;
    });
    const totalW = cursor;

    const renderSet = (offsetX) =>
      placed
        .map(
          (p) => `
      <g transform="translate(${p.x + offsetX}, ${y})">
        <rect width="${p.w}" height="42" rx="21" fill="${t.bgCard}" stroke="${t.borderStrong}" stroke-width="1.1"/>
        <circle cx="20" cy="21" r="5" fill="${p.color}"/>
        <circle cx="20" cy="21" r="8.5" fill="${p.color}" opacity="0.2"/>
        <text x="36" y="25.5" font-family="${MONO}" font-size="13" font-weight="700" fill="${t.fg}">${esc(p.name)}</text>
      </g>`
        )
        .join("");

    return { totalW, svg: renderSet(0) + renderSet(totalW) };
  }

  const tr1 = buildTrack(row1, 74);
  const tr2 = buildTrack(row2, 134);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="214" viewBox="0 0 1200 214" fill="none">
  <defs>
    <linearGradient id="mBg" x1="0" y1="0" x2="1200" y2="214" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="50%" stop-color="${t.bg1}"/>
      <stop offset="100%" stop-color="${t.bg0}"/>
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
      <rect x="1" y="1" width="1198" height="212" rx="18"/>
    </clipPath>
  </defs>

  <style>
    .track-fwd { animation: scrollFwd 30s linear infinite; }
    @keyframes scrollFwd {
      from { transform: translateX(0px); }
      to   { transform: translateX(-${tr1.totalW}px); }
    }
    .track-rev { animation: scrollRev 34s linear infinite; }
    @keyframes scrollRev {
      from { transform: translateX(-${tr2.totalW}px); }
      to   { transform: translateX(0px); }
    }
  </style>

  <g clip-path="url(#mClip)">
    <rect width="1200" height="214" fill="url(#mBg)"/>

    <!-- Header Label -->
    <circle cx="34" cy="34" r="4.5" fill="${t.accent}"/>
    <text x="48" y="38.5" font-family="${MONO}" font-size="12" font-weight="700" letter-spacing="1.8" fill="${t.fgSoft}">ENGINEERING ARSENAL  //  PRODUCTION STACK &amp; AI TOOLKIT</text>
    <text x="1166" y="38.5" text-anchor="end" font-family="${MONO}" font-size="11" letter-spacing="1" fill="${t.accent2}">24 CORE TECHNOLOGIES</text>
    <line x1="28" y1="54" x2="1172" y2="54" stroke="${t.border}" stroke-width="1"/>

    <!-- Track 1 (Leftward infinite glide) -->
    <g class="track-fwd">
      ${tr1.svg}
    </g>

    <!-- Track 2 (Rightward infinite glide) -->
    <g class="track-rev">
      ${tr2.svg}
    </g>

    <!-- Smooth Edge Vignette Masks -->
    <rect x="0" y="56" width="110" height="156" fill="url(#fadeLeft)"/>
    <rect x="1090" y="56" width="110" height="156" fill="url(#fadeRight)"/>
  </g>
  <rect x="1" y="1" width="1198" height="212" rx="18" stroke="${t.borderStrong}" stroke-width="1.2" fill="none"/>
</svg>`;
}

/* ============================================================================
   4. FLAGSHIP ARCHITECTURE SHOWCASE — 3 ANIMATED HERO CARDS
   ============================================================================ */
function buildProjectsShowcaseSvg(t) {
  const isDark = t.mode === "dark";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="292" viewBox="0 0 1200 292" fill="none">
  <defs>
    <linearGradient id="pBg" x1="0" y1="0" x2="1200" y2="292" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <linearGradient id="beam1" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${t.accent3}"/>
    </linearGradient>
    <linearGradient id="beam2" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent2}"/>
      <stop offset="100%" stop-color="#38bdf8"/>
    </linearGradient>
    <linearGradient id="beam3" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accentSoft}"/>
      <stop offset="100%" stop-color="${t.accent2}"/>
    </linearGradient>
    <clipPath id="pClip">
      <rect x="1" y="1" width="1198" height="290" rx="18"/>
    </clipPath>
  </defs>

  <style>
    .card-float-1 { animation: cFloat 5.2s ease-in-out infinite 0s; }
    .card-float-2 { animation: cFloat 5.2s ease-in-out infinite 1.4s; }
    .card-float-3 { animation: cFloat 5.2s ease-in-out infinite 2.8s; }
    @keyframes cFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-4px); }
    }
    .sig-pulse { stroke-dasharray: 6 6; animation: sigMove 2.2s linear infinite; }
    @keyframes sigMove { to { stroke-dashoffset: -24; } }
  </style>

  <g clip-path="url(#pClip)">
    <rect width="1200" height="292" fill="url(#pBg)"/>

    <!-- Header -->
    <circle cx="34" cy="32" r="4.5" fill="${t.accent2}"/>
    <text x="48" y="36.5" font-family="${MONO}" font-size="12" font-weight="700" letter-spacing="1.8" fill="${t.fgSoft}">FLAGSHIP ARCHITECTURES  //  SHIPPED END-TO-END</text>
    <text x="1166" y="36.5" text-anchor="end" font-family="${MONO}" font-size="11" letter-spacing="1" fill="${t.muted}">DETAILS &amp; LIVE LINKS BELOW ↓</text>

    <!-- CARD 1: ParkFinity (outer group positions, inner group animates!) -->
    <g transform="translate(28, 58)">
      <g class="card-float-1">
      <rect width="368" height="212" rx="16" fill="${t.bgCard}" stroke="${t.borderStrong}" stroke-width="1.1"/>
      <rect x="0" y="0" width="368" height="4" rx="2" fill="url(#beam1)"/>

      <!-- Mini Animated Radar Map Icon -->
      <g transform="translate(316, 48)">
        <circle cx="0" cy="0" r="24" fill="${t.accent}" fill-opacity="${isDark ? "0.14" : "0.1"}"/>
        <circle cx="0" cy="0" r="12" stroke="${t.accent}" stroke-width="1.2" fill="none">
          <animate attributeName="r" values="8;24" dur="2.6s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0.9;0" dur="2.6s" repeatCount="indefinite"/>
        </circle>
        <path d="M0 -11 C-6 -11 -10 -6.5 -10 -1 C-10 6 0 13 0 13 C0 13 10 6 10 -1 C10 -6.5 6 -11 0 -11 Z" fill="${t.accent}"/>
        <circle cx="0" cy="-1.5" r="3.5" fill="${t.bgCard}"/>
      </g>

      <rect x="22" y="22" width="152" height="22" rx="11" fill="${t.bgPill}"/>
      <text x="34" y="36.5" font-family="${MONO}" font-size="10" font-weight="700" fill="${t.accent}">FLAGSHIP · FULL-STACK</text>

      <text x="22" y="76" font-family="${SANS}" font-size="24" font-weight="800" fill="${t.fg}">ParkFinity</text>
      <text x="22" y="99" font-family="${SANS}" font-size="13" font-weight="600" fill="${t.fgSoft}">Two-Sided Smart Parking Marketplace</text>

      <text x="22" y="126" font-family="${SANS}" font-size="12" fill="${t.muted}">Real-time Google Maps discovery, QR check-in/out,</text>
      <text x="22" y="144" font-family="${SANS}" font-size="12" fill="${t.muted}">SSLCommerz / bKash / Nagad &amp; owner analytics.</text>

      <!-- Stack Tags -->
      <g transform="translate(22, 168)" font-family="${MONO}" font-size="10.5" font-weight="700">
        <rect width="68" height="24" rx="6" fill="${t.bgPill}"/><text x="34" y="15.5" text-anchor="middle" fill="${t.fgSoft}">Flutter</text>
        <rect x="76" width="68" height="24" rx="6" fill="${t.bgPill}"/><text x="110" y="15.5" text-anchor="middle" fill="${t.fgSoft}">Node.js</text>
        <rect x="152" width="84" height="24" rx="6" fill="${t.bgPill}"/><text x="194" y="15.5" text-anchor="middle" fill="${t.fgSoft}">PostgreSQL</text>
        <rect x="244" width="52" height="24" rx="6" fill="${t.bgPill}"/><text x="270" y="15.5" text-anchor="middle" fill="${t.fgSoft}">AWS</text>
      </g>
      </g>
    </g>

    <!-- CARD 2: WAVE (NASA) -->
    <g transform="translate(416, 58)">
      <g class="card-float-2">
      <rect width="368" height="212" rx="16" fill="${t.bgCard}" stroke="${t.borderStrong}" stroke-width="1.1"/>
      <rect x="0" y="0" width="368" height="4" rx="2" fill="url(#beam2)"/>

      <!-- Mini Animated Wireframe 3D Globe Icon -->
      <g transform="translate(316, 48)">
        <circle cx="0" cy="0" r="24" fill="${t.accent2}" fill-opacity="${isDark ? "0.14" : "0.1"}"/>
        <circle cx="0" cy="0" r="16" stroke="${t.accent2}" stroke-width="1.5" fill="none"/>
        <ellipse cx="0" cy="0" rx="16" ry="6" stroke="${t.accent2}" stroke-width="1.1" fill="none"/>
        <ellipse cx="0" cy="0" rx="7" ry="16" stroke="${t.accent2}" stroke-width="1.1" fill="none">
          <animate attributeName="rx" values="3;14;3" dur="4.5s" repeatCount="indefinite"/>
        </ellipse>
        <circle cx="19" cy="-12" r="3" fill="${t.accent3}">
          <animateTransform attributeName="transform" type="rotate" from="0 0 0" to="360 0 0" dur="5s" repeatCount="indefinite"/>
        </circle>
      </g>

      <rect x="22" y="22" width="136" height="22" rx="11" fill="${t.bgPill}"/>
      <text x="34" y="36.5" font-family="${MONO}" font-size="10" font-weight="700" fill="${t.accent2}">NASA · 3D · AI/ML</text>

      <text x="22" y="76" font-family="${SANS}" font-size="24" font-weight="800" fill="${t.fg}">WAVE Engine</text>
      <text x="22" y="99" font-family="${SANS}" font-size="13" font-weight="600" fill="${t.fgSoft}">World Analysis &amp; Visualization Engine</text>

      <text x="22" y="126" font-family="${SANS}" font-size="12" fill="${t.muted}">AI-powered interactive 3D Earth built for NASA</text>
      <text x="22" y="144" font-family="${SANS}" font-size="12" fill="${t.muted}">Space Apps democratizing Terra satellite data.</text>

      <g transform="translate(22, 168)" font-family="${MONO}" font-size="10.5" font-weight="700">
        <rect width="74" height="24" rx="6" fill="${t.bgPill}"/><text x="37" y="15.5" text-anchor="middle" fill="${t.fgSoft}">Three.js</text>
        <rect x="82" width="60" height="24" rx="6" fill="${t.bgPill}"/><text x="112" y="15.5" text-anchor="middle" fill="${t.fgSoft}">AI/ML</text>
        <rect x="150" width="90" height="24" rx="6" fill="${t.bgPill}"/><text x="195" y="15.5" text-anchor="middle" fill="${t.fgSoft}">NASA Terra</text>
        <rect x="248" width="54" height="24" rx="6" fill="${t.bgPill}"/><text x="275" y="15.5" text-anchor="middle" fill="${t.fgSoft}">3D Web</text>
      </g>
      </g>
    </g>

    <!-- CARD 3: Shamsuddoha OS + Mobile Suite -->
    <g transform="translate(804, 58)">
      <g class="card-float-3">
      <rect width="368" height="212" rx="16" fill="${t.bgCard}" stroke="${t.borderStrong}" stroke-width="1.1"/>
      <rect x="0" y="0" width="368" height="4" rx="2" fill="url(#beam3)"/>

      <!-- Mini Animated Sync Nodes Icon -->
      <g transform="translate(316, 48)">
        <circle cx="0" cy="0" r="24" fill="${t.accent3}" fill-opacity="${isDark ? "0.14" : "0.11"}"/>
        <path class="sig-pulse" d="M -12 8 L 0 -10 L 12 8 Z" stroke="${t.accent}" stroke-width="1.6" fill="none"/>
        <circle cx="0" cy="-10" r="3.5" fill="${t.accent}"/>
        <circle cx="-12" cy="8" r="3.5" fill="${t.accent2}"/>
        <circle cx="12" cy="8" r="3.5" fill="${t.accent3}"/>
      </g>

      <rect x="22" y="22" width="164" height="22" rx="11" fill="${t.bgPill}"/>
      <text x="34" y="36.5" font-family="${MONO}" font-size="10" font-weight="700" fill="${t.accent3}">OS PORTFOLIO · MOBILE</text>

      <text x="22" y="76" font-family="${SANS}" font-size="24" font-weight="800" fill="${t.fg}">Shamsuddoha OS</text>
      <text x="22" y="99" font-family="${SANS}" font-size="13" font-weight="600" fill="${t.fgSoft}">3D Bilingual AI Portfolio &amp; Mobile Apps</text>

      <text x="22" y="126" font-family="${SANS}" font-size="12" fill="${t.muted}">Bootable 3D Web OS with Gemini AI + Flutter</text>
      <text x="22" y="144" font-family="${SANS}" font-size="12" fill="${t.muted}">ecosystems (ExchangeBD, KhaiKhai, Sky Cast).</text>

      <g transform="translate(22, 168)" font-family="${MONO}" font-size="10.5" font-weight="700">
        <rect width="74" height="24" rx="6" fill="${t.bgPill}"/><text x="37" y="15.5" text-anchor="middle" fill="${t.fgSoft}">Next.js</text>
        <rect x="82" width="68" height="24" rx="6" fill="${t.bgPill}"/><text x="116" y="15.5" text-anchor="middle" fill="${t.fgSoft}">Gemini</text>
        <rect x="158" width="76" height="24" rx="6" fill="${t.bgPill}"/><text x="196" y="15.5" text-anchor="middle" fill="${t.fgSoft}">Riverpod</text>
        <rect x="242" width="68" height="24" rx="6" fill="${t.bgPill}"/><text x="276" y="15.5" text-anchor="middle" fill="${t.fgSoft}">Stripe</text>
      </g>
      </g>
    </g>
  </g>
  <rect x="1" y="1" width="1198" height="290" rx="18" stroke="${t.borderStrong}" stroke-width="1.2" fill="none"/>
</svg>`;
}

/* ============================================================================
   5. SELF-HOSTED LIVE TELEMETRY & CODE DNA SVG (Auto-updated via GH Actions!)
   ============================================================================ */
function buildTelemetrySvg(t, metrics) {
  const kpis = [
    { label: "PUBLIC REPOS", value: `${metrics.publicRepos}`, sub: `${metrics.originalRepos} original`, col: t.accent },
    { label: "ENGINEERING STACK", value: "15+", sub: "core technologies", col: t.accent2 },
    { label: "COMPETITIONS", value: "6", sub: "national & int'l", col: t.accent3 },
    { label: "ACADEMIC CGPA", value: "3.84", sub: "IIT · NSTU (SWE)", col: t.accentSoft },
    { label: "COMMUNITY", value: `${metrics.followers}`, sub: `followers · ${metrics.totalForks} forks`, col: "#38bdf8" },
    { label: "ACTIVE SINCE", value: "2023", sub: "shipping weekly", col: "#a855f7" },
  ];

  // Stacked segment bar math (width = 504)
  const barW = 504;
  let segX = 0;
  const segs = metrics.languages.map((lang) => {
    const w = Math.max(12, Math.round((lang.pct / 100) * barW));
    const out = { ...lang, x: segX, w };
    segX += w;
    return out;
  });
  if (segs.length > 0) {
    segs[segs.length - 1].w = Math.max(12, barW - segs[segs.length - 1].x);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="294" viewBox="0 0 1200 294" fill="none">
  <defs>
    <linearGradient id="telBg" x1="0" y1="0" x2="1200" y2="294" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="100%" stop-color="${t.bg1}"/>
    </linearGradient>
    <linearGradient id="ekgGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0.1"/>
      <stop offset="50%" stop-color="${t.accent2}" stop-opacity="1"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0.9"/>
    </linearGradient>
    <linearGradient id="barGlint" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="50%" stop-color="#ffffff" stop-opacity="0.38"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="telClip">
      <rect x="1" y="1" width="1198" height="292" rx="18"/>
    </clipPath>
    <clipPath id="dnaBarClip">
      <rect x="0" y="0" width="${barW}" height="12" rx="6"/>
    </clipPath>
  </defs>

  <style>
    .bar-pulse { animation: bPulse 3.6s ease-in-out infinite; }
    @keyframes bPulse {
      0%, 100% { opacity: 1; }
      50%      { opacity: 0.78; }
    }
    .ekg-line { stroke-dasharray: 280; stroke-dashoffset: 280; animation: ekgDraw 4.2s linear infinite; }
    @keyframes ekgDraw {
      0% { stroke-dashoffset: 280; opacity: 0.2; }
      20% { opacity: 1; }
      85% { stroke-dashoffset: 0; opacity: 1; }
      100% { stroke-dashoffset: -60; opacity: 0.2; }
    }
    .live-dot { animation: lPulse 1.8s ease-in-out infinite; }
    @keyframes lPulse { 0%,100% { opacity: 1; } 50% { opacity: 0.25; } }
  </style>

  <g clip-path="url(#telClip)">
    <rect width="1200" height="294" fill="url(#telBg)"/>

    <!-- Header -->
    <circle class="live-dot" cx="34" cy="32" r="4.5" fill="#22c55e"/>
    <text x="48" y="36.5" font-family="${MONO}" font-size="12" font-weight="700" letter-spacing="1.7" fill="${t.fgSoft}">GITHUB TELEMETRY &amp; CODE DNA  //  SELF-HOSTED ENGINE</text>
    <text x="1166" y="36.5" text-anchor="end" font-family="${MONO}" font-size="11" font-weight="700" fill="${t.accent}">${esc(metrics.updatedLabel)}</text>
    <line x1="28" y1="52" x2="1172" y2="52" stroke="${t.border}" stroke-width="1"/>

    <!-- LEFT PANEL: 6 KPI Cards (3x2 grid) -->
    <g transform="translate(28, 70)">
      ${kpis
        .map((k, idx) => {
          const colIdx = idx % 3;
          const rowIdx = Math.floor(idx / 3);
          const x = colIdx * 194;
          const y = rowIdx * 102;
          return `
      <g transform="translate(${x}, ${y})">
        <rect width="180" height="88" rx="14" fill="${t.bgCard}" stroke="${t.border}" stroke-width="1"/>
        <rect x="0" y="18" width="3.5" height="52" rx="1.75" fill="${k.col}"/>
        <text x="16" y="25" font-family="${MONO}" font-size="9.5" font-weight="700" letter-spacing="0.9" fill="${t.muted}">${esc(k.label)}</text>
        <text x="16" y="57" font-family="${SANS}" font-size="27" font-weight="800" fill="${t.fg}">${esc(k.value)}</text>
        <text x="16" y="75" font-family="${MONO}" font-size="10" fill="${k.col}">${esc(k.sub)}</text>
      </g>`;
        })
        .join("")}
    </g>

    <!-- Vertical Divider -->
    <line x1="628" y1="68" x2="628" y2="266" stroke="${t.border}" stroke-width="1"/>

    <!-- RIGHT PANEL: Code DNA Spectrum -->
    <g transform="translate(658, 70)">
      <text x="0" y="16" font-family="${MONO}" font-size="11.5" font-weight="700" letter-spacing="1.2" fill="${t.fgSoft}">ACTIVE CODEBASE DISTRIBUTION</text>
      <text x="${barW}" y="16" text-anchor="end" font-family="${MONO}" font-size="10.5" fill="${t.muted}">TOP REPOSITORIES</text>

      <!-- Composite Stacked Bar (100% accurate from frame 0 + moving light glint) -->
      <g transform="translate(0, 28)" clip-path="url(#dnaBarClip)">
        <rect width="${barW}" height="12" fill="${t.barTrack}"/>
        ${segs
          .map(
            (s) =>
              `<rect x="${s.x}" y="0" width="${s.w}" height="12" fill="${s.color}"/>`
          )
          .join("")}
        <rect x="-120" y="0" width="120" height="12" fill="url(#barGlint)">
          <animate attributeName="x" values="-120;${barW + 120}" dur="3.8s" repeatCount="indefinite"/>
        </rect>
      </g>

      <!-- Individual Language Progress Rows (scaled relative to top track for crisp visual clarity) -->
      <g transform="translate(0, 58)">
        ${metrics.languages
          .map((lang, i) => {
            const y = i * 26;
            const maxPct = Math.max(35, ...metrics.languages.map((l) => l.pct));
            const fillW = Math.max(26, Math.round((lang.pct / maxPct) * 246));
            return `
        <g transform="translate(0, ${y})">
          <circle cx="6" cy="7" r="4.5" fill="${lang.color}"/>
          <text x="20" y="11" font-family="${MONO}" font-size="12" font-weight="700" fill="${t.fg}">${esc(lang.name)}</text>
          <rect x="184" y="3" width="260" height="8" rx="4" fill="${t.barTrack}"/>
          <rect class="bar-pulse" style="animation-delay:${(i * 0.45).toFixed(2)}s" x="184" y="3" width="${fillW}" height="8" rx="4" fill="${lang.color}"/>
          <text x="${barW}" y="11" text-anchor="end" font-family="${MONO}" font-size="12" font-weight="700" fill="${t.fgSoft}">${lang.pct.toFixed(1)}%</text>
        </g>`;
          })
          .join("")}
      </g>

      <!-- Live Commit Heartbeat EKG Strip -->
      <g transform="translate(0, 192)">
        <text x="0" y="8" font-family="${MONO}" font-size="9.5" font-weight="700" letter-spacing="1" fill="${t.muted}">ACTIVITY PULSE</text>
        <path d="M 110 5 L 220 5 L 232 -6 L 244 12 L 256 -11 L 268 10 L 278 5 L 368 5 L 378 -4 L 388 10 L 398 5 L ${barW} 5" stroke="${t.border}" stroke-width="1.4" fill="none"/>
        <path class="ekg-line" d="M 110 5 L 220 5 L 232 -6 L 244 12 L 256 -11 L 268 10 L 278 5 L 368 5 L 378 -4 L 388 10 L 398 5 L ${barW} 5" stroke="url(#ekgGrad)" stroke-width="2" stroke-linecap="round" fill="none"/>
      </g>
    </g>
  </g>
  <rect x="1" y="1" width="1198" height="292" rx="18" stroke="${t.borderStrong}" stroke-width="1.2" fill="none"/>
</svg>`;
}

/* ============================================================================
   6. ANIMATED ENERGY PULSE DIVIDER
   ============================================================================ */
function buildDividerSvg(t) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="24" viewBox="0 0 1200 24" fill="none">
  <defs>
    <linearGradient id="divLine" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.border}" stop-opacity="0"/>
      <stop offset="15%" stop-color="${t.borderStrong}"/>
      <stop offset="50%" stop-color="${t.accent}" stop-opacity="0.5"/>
      <stop offset="85%" stop-color="${t.borderStrong}"/>
      <stop offset="100%" stop-color="${t.border}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="pulseBeam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0"/>
      <stop offset="45%" stop-color="${t.accent}"/>
      <stop offset="65%" stop-color="${t.accent2}"/>
      <stop offset="100%" stop-color="${t.accent2}" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <line x1="20" y1="12" x2="1180" y2="12" stroke="url(#divLine)" stroke-width="1.2"/>
  <rect x="0" y="10.5" width="240" height="3" rx="1.5" fill="url(#pulseBeam)">
    <animate attributeName="x" values="-240;1220" dur="4.6s" repeatCount="indefinite"/>
  </rect>
  <!-- Center Diamond Node -->
  <polygon points="600,6 606,12 600,18 594,12" fill="${t.bg0}" stroke="${t.accent}" stroke-width="1.5"/>
  <circle cx="600" cy="12" r="2" fill="${t.accent2}"/>
</svg>`;
}

/* ============================================================================
   7. INITIAL ANIMATED CONTRIBUTION SNAKE PREVIEW (Auto-replaced by platane/snk!)
   ============================================================================ */
function buildSnakePreviewSvg(t) {
  const cols = 52;
  const rows = 7;
  const cell = 15;
  const gap = 5;
  const startX = 82;
  const startY = 48;

  // Deterministic lively contribution heatmap matrix
  const cells = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const hash = ((c * 37 + r * 17 + c * r * 7) % 19);
      let fill = t.snakeCell0;
      if (hash > 16) fill = t.snakeCell4;
      else if (hash > 13) fill = t.snakeCell3;
      else if (hash > 9) fill = t.snakeCell2;
      else if (hash > 5) fill = t.snakeCell1;
      const x = startX + c * (cell + gap);
      const y = startY + r * (cell + gap);
      cells.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3.5" fill="${fill}"/>`);
    }
  }

  // Serpentine path weaving smoothly across the contribution grid
  const y0 = startY + 7.5;
  const y2 = startY + 2 * (cell + gap) + 7.5;
  const y4 = startY + 4 * (cell + gap) + 7.5;
  const y6 = startY + 6 * (cell + gap) + 7.5;
  const xL = startX + 7.5;
  const xR = startX + (cols - 1) * (cell + gap) + 7.5;
  const snakePath = `M ${xL} ${y0} L ${xR} ${y0} L ${xR} ${y2} L ${xL} ${y2} L ${xL} ${y4} L ${xR} ${y4} L ${xR} ${y6} L ${xL} ${y6}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="222" viewBox="0 0 1200 222" fill="none">
  <defs>
    <clipPath id="snkClip">
      <rect x="1" y="1" width="1198" height="220" rx="18"/>
    </clipPath>
    <filter id="snkGlow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="3" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <g clip-path="url(#snkClip)">
    <rect width="1200" height="222" fill="${t.bg0}"/>
    <text x="82" y="30" font-family="${MONO}" font-size="11.5" font-weight="700" letter-spacing="1.5" fill="${t.fgSoft}">CONTRIBUTION GRID  //  KINETIC SNAKE VISUALIZER</text>
    <text x="1117" y="30" text-anchor="end" font-family="${MONO}" font-size="10.5" fill="${t.accent2}">AUTO-SYNCED VIA GITHUB ACTIONS</text>

    <!-- Contribution Matrix -->
    ${cells.join("\n    ")}

    <!-- Animated Kinetic Snake Segments gliding along grid -->
    ${[0, 1, 2, 3, 4, 5, 6]
      .map((seg) => {
        const size = seg === 0 ? 15 : Math.max(9, 14 - seg * 0.7);
        const half = size / 2;
        const fill = seg === 0 ? t.snakeHead : t.snakeBody;
        const opacity = (1 - seg * 0.1).toFixed(2);
        const delay = (-seg * 0.18).toFixed(2);
        return `
    <rect x="${-half}" y="${-half}" width="${size}" height="${size}" rx="4" fill="${fill}" opacity="${opacity}" ${seg === 0 ? 'filter="url(#snkGlow)"' : ""}>
      <animateMotion dur="18s" begin="${delay}s" repeatCount="indefinite" path="${snakePath}"/>
    </rect>`;
      })
      .join("")}

    <!-- Legend -->
    <g transform="translate(946, 198)" font-family="${MONO}" font-size="10" fill="${t.muted}">
      <text x="0" y="9">Less</text>
      <rect x="34" y="0" width="11" height="11" rx="2.5" fill="${t.snakeCell0}"/>
      <rect x="50" y="0" width="11" height="11" rx="2.5" fill="${t.snakeCell1}"/>
      <rect x="66" y="0" width="11" height="11" rx="2.5" fill="${t.snakeCell2}"/>
      <rect x="82" y="0" width="11" height="11" rx="2.5" fill="${t.snakeCell3}"/>
      <rect x="98" y="0" width="11" height="11" rx="2.5" fill="${t.snakeCell4}"/>
      <text x="118" y="9">More</text>
    </g>
  </g>
  <rect x="1" y="1" width="1198" height="220" rx="18" stroke="${t.borderStrong}" stroke-width="1.2" fill="none"/>
</svg>`;
}

/* ============================================================================
   8. ANIMATED HORIZON WAVE FOOTER
   ============================================================================ */
function buildFooterSvg(t) {
  const isDark = t.mode === "dark";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="164" viewBox="0 0 1200 164" fill="none">
  <defs>
    <linearGradient id="fBg" x1="0" y1="0" x2="1200" y2="164" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.bg0}"/>
      <stop offset="50%" stop-color="${t.bg1}"/>
      <stop offset="100%" stop-color="${t.bg0}"/>
    </linearGradient>
    <linearGradient id="wave1" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="${isDark ? "0.34" : "0.24"}"/>
      <stop offset="50%" stop-color="${t.accent2}" stop-opacity="${isDark ? "0.34" : "0.24"}"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="${isDark ? "0.34" : "0.24"}"/>
    </linearGradient>
    <linearGradient id="wave2" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent2}" stop-opacity="${isDark ? "0.26" : "0.18"}"/>
      <stop offset="50%" stop-color="${t.accent3}" stop-opacity="${isDark ? "0.24" : "0.16"}"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="${isDark ? "0.26" : "0.18"}"/>
    </linearGradient>
    <clipPath id="fClip">
      <rect x="1" y="1" width="1198" height="162" rx="18"/>
    </clipPath>
  </defs>

  <style>
    .w-drift-1 { animation: wMove1 11s linear infinite; }
    @keyframes wMove1 {
      from { transform: translateX(0px); }
      to   { transform: translateX(-600px); }
    }
    .w-drift-2 { animation: wMove2 15s linear infinite; }
    @keyframes wMove2 {
      from { transform: translateX(-600px); }
      to   { transform: translateX(0px); }
    }
  </style>

  <g clip-path="url(#fClip)">
    <rect width="1200" height="164" fill="url(#fBg)"/>

    <!-- Layered Drifting Horizon Sine Waves -->
    <g class="w-drift-1">
      <path d="M 0 112 Q 150 76 300 112 T 600 112 T 900 112 T 1200 112 T 1500 112 T 1800 112 L 1800 164 L 0 164 Z" fill="url(#wave1)"/>
    </g>
    <g class="w-drift-2">
      <path d="M 0 124 Q 150 92 300 124 T 600 124 T 900 124 T 1200 124 T 1500 124 T 1800 124 L 1800 164 L 0 164 Z" fill="url(#wave2)"/>
    </g>

    <!-- Rising Subtle Ember Sparks -->
    ${[
      [180, 148, 2.2, 4.4, t.accent],
      [390, 152, 1.8, 5.2, t.accent2],
      [620, 150, 2.4, 4.8, t.accent3],
      [860, 154, 1.9, 5.5, t.accent],
      [1040, 146, 2.1, 4.2, t.accent2],
    ]
      .map(
        ([x, y, r, dur, col]) => `
    <circle cx="${x}" cy="${y}" r="${r}" fill="${col}">
      <animate attributeName="cy" values="${y};28" dur="${dur}s" repeatCount="indefinite"/>
      <animate attributeName="opacity" values="0;0.85;0" dur="${dur}s" repeatCount="indefinite"/>
    </circle>`
      )
      .join("")}

    <!-- Closing Signature -->
    <text x="600" y="54" text-anchor="middle" font-family="${SANS}" font-size="22" font-weight="800" letter-spacing="-0.3" fill="${t.fg}">Let&apos;s Build Something Extraordinary Together</text>
    <text x="600" y="80" text-anchor="middle" font-family="${MONO}" font-size="12" font-weight="600" letter-spacing="1.2" fill="${t.fgSoft}">SHAMSUDDOHA OS  ·  CRAFTED WITH PRECISION IN NOAKHALI, BANGLADESH</text>
    <text x="600" y="138" text-anchor="middle" font-family="${MONO}" font-size="11" font-weight="700" letter-spacing="1.5" fill="${t.fg}">© MD. SHAMSUDDOHA  //  STAR A REPO IF MY WORK INSPIRED YOU ★</text>
  </g>
  <rect x="1" y="1" width="1198" height="162" rx="18" stroke="${t.borderStrong}" stroke-width="1.2" fill="none"/>
</svg>`;
}

/* ============================================================================
   9. CLICKABLE GLASS CTA PILL BUTTONS (Zero shields.io — 100% bespoke!)
   ============================================================================ */
function buildCtaButtonSvg(t, cfg) {
  const isDark = t.mode === "dark";
  const w = cfg.width || 202;
  const h = 44;
  const isPrimary = cfg.primary;
  const bg = isPrimary ? t.accent : t.bgCard;
  const textCol = isPrimary ? "#ffffff" : t.fg;
  const strokeCol = isPrimary ? t.accentSoft : cfg.accentColor || t.borderStrong;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">
  <defs>
    <linearGradient id="btnGrad" x1="0" y1="0" x2="${w}" y2="${h}" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${t.accentSoft}"/>
    </linearGradient>
    <linearGradient id="sheenGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="50%" stop-color="#ffffff" stop-opacity="${isPrimary ? "0.35" : isDark ? "0.14" : "0.32"}"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="btnClip">
      <rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="22"/>
    </clipPath>
  </defs>

  <g clip-path="url(#btnClip)">
    <rect width="${w}" height="${h}" rx="22" fill="${isPrimary ? "url(#btnGrad)" : bg}"/>
    <!-- Animated diagonal sheen sweep -->
    <rect x="-80" y="-10" width="62" height="${h + 20}" transform="skewX(-22)" fill="url(#sheenGrad)">
      <animate attributeName="x" values="-90;${w + 90}" dur="${cfg.sheenDur || "4.2s"}" begin="${cfg.sheenDelay || "0s"}" repeatCount="indefinite"/>
    </rect>
    <!-- Accent Icon Dot / Glyph -->
    <g transform="translate(22, 22)">
      ${cfg.iconSvg(isPrimary ? "#ffffff" : (cfg.accentColor || t.accent))}
    </g>
    <text x="${Math.round(w / 2) + 10}" y="26.5" text-anchor="middle" font-family="${MONO}" font-size="12" font-weight="700" letter-spacing="0.8" fill="${textCol}">${esc(cfg.label)}</text>
  </g>
  <rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="22" stroke="${strokeCol}" stroke-opacity="${isPrimary ? "0.85" : "0.65"}" stroke-width="1.3" fill="none"/>
</svg>`;
}

async function main() {
  const metrics = await fetchLiveMetrics();
  console.log("Loaded metrics:", JSON.stringify(metrics, null, 2));

  const ctaButtons = [
    {
      name: "btn-portfolio",
      cfg: (t) => ({
        label: "3D PORTFOLIO",
        width: 196,
        primary: true,
        sheenDur: "3.8s",
        sheenDelay: "0s",
        iconSvg: (c) =>
          `<circle cx="0" cy="0" r="7.5" stroke="${c}" stroke-width="1.6" fill="none"/><ellipse cx="0" cy="0" rx="3.4" ry="7.5" stroke="${c}" stroke-width="1.2" fill="none"/><line x1="-7.5" y1="0" x2="7.5" y2="0" stroke="${c}" stroke-width="1.2"/>`,
      }),
    },
    {
      name: "btn-linkedin",
      cfg: (t) => ({
        label: "LINKEDIN",
        width: 168,
        accentColor: t.accent2,
        sheenDur: "5.2s",
        sheenDelay: "1.1s",
        iconSvg: (c) =>
          `<rect x="-7" y="-7" width="14" height="14" rx="3" stroke="${c}" stroke-width="1.6" fill="none"/><circle cx="-3" cy="-2.5" r="1.2" fill="${c}"/><line x1="-3" y1="0" x2="-3" y2="4" stroke="${c}" stroke-width="1.5"/><path d="M0.5 4 L0.5 0.6 C0.5 -0.6 3.5 -0.6 3.5 0.8 L3.5 4" stroke="${c}" stroke-width="1.5" fill="none"/>`,
      }),
    },
    {
      name: "btn-email",
      cfg: (t) => ({
        label: "EMAIL ME",
        width: 168,
        accentColor: t.accent3,
        sheenDur: "5.6s",
        sheenDelay: "2.2s",
        iconSvg: (c) =>
          `<rect x="-8" y="-5.5" width="16" height="11" rx="2" stroke="${c}" stroke-width="1.6" fill="none"/><path d="M-7.5 -4.5 L0 1 L7.5 -4.5" stroke="${c}" stroke-width="1.5" fill="none"/>`,
      }),
    },
    {
      name: "btn-resume",
      cfg: (t) => ({
        label: "VIEW CV / PDF",
        width: 190,
        accentColor: t.accent,
        sheenDur: "6.0s",
        sheenDelay: "3.1s",
        iconSvg: (c) =>
          `<path d="M-5.5 -7.5 L2 -7.5 L6 -3.5 L6 7.5 L-5.5 7.5 Z" stroke="${c}" stroke-width="1.5" fill="none"/><path d="M2 -7.5 L2 -3.5 L6 -3.5" stroke="${c}" stroke-width="1.4" fill="none"/><line x1="-2.5" y1="0.5" x2="3" y2="0.5" stroke="${c}" stroke-width="1.3"/><line x1="-2.5" y1="3.5" x2="2" y2="3.5" stroke="${c}" stroke-width="1.3"/>`,
      }),
    },
  ];

  const generators = [
    ["hero", (t) => buildHeroSvg(t, metrics)],
    ["terminal", buildTerminalSvg],
    ["tech-orbit", buildTechOrbitSvg],
    ["projects-showcase", buildProjectsShowcaseSvg],
    ["telemetry", (t) => buildTelemetrySvg(t, metrics)],
    ["divider", buildDividerSvg],
    ["snake", buildSnakePreviewSvg],
    ["footer", buildFooterSvg],
    ...ctaButtons.map((b) => [b.name, (t) => buildCtaButtonSvg(t, b.cfg(t))]),
  ];

  // If --telemetry-only flag is passed (used by GitHub Actions), only refresh telemetry & hero SVGs
  // so platane/snk snake files stay untouched!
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
