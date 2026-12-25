/**
 * Math Arcade - PlayStation 5 Style Console Hub Controller
 * Cinematic boot sequence, zero-scroll horizontal game launcher,
 * smooth DualSense / Xbox / Keyboard navigation with zero dropped inputs.
 */

import { sound } from '../shared/retro-audio.js';
import { gamepad } from '../shared/gamepad.js';

function getGameArtworkSVG(game) {
  const accent = game.accentColor || '#00e5ff';

  if (game.id === 'math-battle') {
    return `
      <svg class="tile-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="mbGlow" cx="55%" cy="48%" r="55%">
            <stop offset="0%" stop-color="#b537f2" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#070914" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="200" fill="#090714" />
        <circle cx="165" cy="98" r="88" fill="url(#mbGlow)" />
        <line x1="40" y1="100" x2="280" y2="100" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1" />
        <line x1="160" y1="24" x2="160" y2="176" stroke="#ffffff" stroke-opacity="0.14" stroke-width="1" />
        <path d="M46 155 Q 115 30, 175 100 T 274 45" fill="none" stroke="#ff5500" stroke-width="2.5" stroke-opacity="0.85" />
        <circle cx="105" cy="122" r="19" fill="#001524" stroke="#00f0ff" stroke-width="2.5" />
        <text x="105" y="127" text-anchor="middle" fill="#00f0ff" font-family="Cambria Math, Georgia, serif" font-style="italic" font-weight="700" font-size="14">d/dx</text>
        <circle cx="222" cy="76" r="24" fill="#1b071e" stroke="#ff5500" stroke-width="2.5" />
        <text x="222" y="83" text-anchor="middle" fill="#ff5500" font-family="Cambria Math, Georgia, serif" font-style="italic" font-weight="700" font-size="20">x³</text>
        <text x="255" y="152" text-anchor="middle" fill="#10b981" font-family="JetBrains Mono, monospace" font-weight="800" font-size="13">→ 0</text>
      </svg>
    `;
  }

  if (game.id === 'sequence-strider') {
    return `
      <svg class="tile-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="ssGlow" cx="55%" cy="48%" r="55%">
            <stop offset="0%" stop-color="#22d3ee" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#030712" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="200" fill="#040916" />
        <circle cx="176" cy="96" r="88" fill="url(#ssGlow)" />
        <line x1="40" y1="36" x2="280" y2="36" stroke="#fb7185" stroke-dasharray="6 4" stroke-width="1.5" />
        <line x1="40" y1="164" x2="280" y2="164" stroke="#fb7185" stroke-dasharray="6 4" stroke-width="1.5" />
        <line x1="45" y1="160" x2="275" y2="42" stroke="#94a3b8" stroke-dasharray="4 4" stroke-width="1.4" />
        <path d="M46 155 Q 130 92, 272 52" fill="none" stroke="#38bdf8" stroke-width="2.5" />
        <polyline points="82,160 82,124 118,124 118,104 156,104 156,88 214,72" fill="none" stroke="#fbbf24" stroke-width="1.8" />
        <circle cx="214" cy="72" r="6" fill="#10b981" />
        <text x="160" y="182" text-anchor="middle" fill="#bae6fd" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">uₙ₊₁ = f(uₙ) → L (39..50)</text>
      </svg>
    `;
  }

  if (game.id === 'ln-e-integral-quest') {
    return `
      <svg class="tile-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="lniGlow" cx="55%" cy="48%" r="58%">
            <stop offset="0%" stop-color="#10b981" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#050c17" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="200" fill="#06121f" />
        <circle cx="170" cy="96" r="90" fill="url(#lniGlow)" />
        <line x1="36" y1="138" x2="284" y2="138" stroke="#ffffff" stroke-opacity="0.18" stroke-width="1.2" />
        <line x1="112" y1="24" x2="112" y2="168" stroke="#ffffff" stroke-opacity="0.18" stroke-width="1.2" />
        <path d="M148 138 L148 92 Q 186 106, 224 114 L224 138 Z" fill="#38bdf8" fill-opacity="0.28" stroke="#38bdf8" stroke-width="1.4" />
        <path d="M52 132 Q 112 128, 174 34" fill="none" stroke="#fbbf24" stroke-width="2.6" />
        <path d="M122 164 Q 146 118, 276 82" fill="none" stroke="#34d399" stroke-width="2.6" />
        <circle cx="148" cy="138" r="4" fill="#34d399" />
        <circle cx="112" cy="108" r="4" fill="#fbbf24" />
        <rect x="234" y="34" width="28" height="26" rx="5" fill="#f59e0b" stroke="#fef08a" stroke-width="2" />
        <text x="248" y="52" text-anchor="middle" fill="#1e1b4b" font-family="JetBrains Mono, monospace" font-weight="900" font-size="16">?</text>
        <text x="160" y="182" text-anchor="middle" fill="#a7f3d0" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">ln(x) • eˣ • ∫ₐᵇ f(x)dx</text>
      </svg>
    `;
  }

  if (game.id === 'stickman-cartesian-game') {
    return `
      <svg class="tile-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="scGlow" cx="52%" cy="46%" r="56%">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.32" />
            <stop offset="100%" stop-color="#050814" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="200" fill="#040812" />
        <circle cx="166" cy="94" r="92" fill="url(#scGlow)" />
        <!-- Subtle Cartesian grid -->
        <g stroke="#ffffff" stroke-opacity="0.08" stroke-width="1">
          <line x1="48" y1="22" x2="48" y2="174" />
          <line x1="144" y1="22" x2="144" y2="174" />
          <line x1="192" y1="22" x2="192" y2="174" />
          <line x1="240" y1="22" x2="240" y2="174" />
          <line x1="288" y1="22" x2="288" y2="174" />
          <line x1="28" y1="42" x2="296" y2="42" />
          <line x1="28" y1="88" x2="296" y2="88" />
        </g>
        <!-- Axes (O; i, j) + orthogonality marker -->
        <line x1="26" y1="134" x2="296" y2="134" stroke="#f8fafc" stroke-opacity="0.52" stroke-width="1.4" />
        <line x1="96" y1="20" x2="96" y2="174" stroke="#f8fafc" stroke-opacity="0.52" stroke-width="1.4" />
        <rect x="96" y="122" width="12" height="12" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-opacity="0.85" stroke-width="1.2" />
        <!-- Unit vector i -->
        <line x1="96" y1="134" x2="144" y2="134" stroke="#ff4d6d" stroke-width="2.6" stroke-linecap="round" />
        <polygon points="148,134 139,129.5 139,138.5" fill="#ff4d6d" />
        <text x="122" y="150" text-anchor="middle" fill="#ff4d6d" font-family="Cambria Math, Georgia, serif" font-style="italic" font-weight="700" font-size="13">i⃗</text>
        <!-- Unit vector j -->
        <line x1="96" y1="134" x2="96" y2="86" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round" />
        <polygon points="96,82 91.5,91 100.5,91" fill="#38bdf8" />
        <text x="84" y="112" text-anchor="middle" fill="#38bdf8" font-family="Cambria Math, Georgia, serif" font-style="italic" font-weight="700" font-size="13">j⃗</text>
        <text x="86" y="148" text-anchor="middle" fill="#cbd5e1" font-family="Cambria Math, Georgia, serif" font-style="italic" font-weight="700" font-size="12">O</text>
        <!-- Function wave curve y = f(x) -->
        <path d="M28 118 Q 76 154, 128 96 T 226 78 T 292 54" fill="none" stroke="#38bdf8" stroke-width="2.8" />
        <!-- Tangent line & contact point -->
        <line x1="152" y1="108" x2="226" y2="54" stroke="#fde047" stroke-dasharray="5 4" stroke-width="1.7" />
        <circle cx="189" cy="81" r="4" fill="#fde047" />
        <!-- Articulated Stickman + cyan scarf surfing the curve -->
        <path d="M178 44 Q 162 49, 146 44" fill="none" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round" />
        <circle cx="181" cy="36" r="6" fill="#ffffff" />
        <line x1="181" y1="42" x2="184" y2="62" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round" />
        <polyline points="168,54 182,48 197,44" fill="none" stroke="#e2e8f0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        <polyline points="177,78 184,62 195,73" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
        <text x="160" y="184" text-anchor="middle" fill="#bae6fd" font-family="JetBrains Mono, monospace" font-weight="800" font-size="11.5">(O; i⃗, j⃗) • y = f(x) • f'(x)</text>
      </svg>
    `;
  }

  if (game.id === 'exponential-duel') {
    return `
      <svg class="tile-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="edGlowL" cx="30%" cy="62%" r="48%">
            <stop offset="0%" stop-color="#c084fc" stop-opacity="0.38" />
            <stop offset="100%" stop-color="#07090f" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="edGlowR" cx="72%" cy="62%" r="48%">
            <stop offset="0%" stop-color="#4ade80" stop-opacity="0.32" />
            <stop offset="100%" stop-color="#07090f" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="200" fill="#07090f" />
        <rect x="24" y="42" width="128" height="146" rx="10" fill="#0a0d16" stroke="#c084fc" stroke-opacity="0.45" stroke-width="1.3" />
        <rect x="168" y="42" width="128" height="146" rx="10" fill="#0a0d16" stroke="#4ade80" stroke-opacity="0.45" stroke-width="1.3" />
        <circle cx="88" cy="126" r="58" fill="url(#edGlowL)" />
        <circle cx="232" cy="126" r="58" fill="url(#edGlowR)" />
        <text x="88" y="64" text-anchor="middle" fill="#c084fc" font-family="Inter, sans-serif" font-weight="900" font-size="14">×3 BALLS</text>
        <text x="232" y="64" text-anchor="middle" fill="#4ade80" font-family="Inter, sans-serif" font-weight="900" font-size="14">+2 BALLS</text>
        <!-- Wall bars -->
        <line x1="36" y1="120" x2="140" y2="120" stroke="#c084fc" stroke-width="3" stroke-linecap="round" />
        <line x1="36" y1="148" x2="140" y2="148" stroke="#c084fc" stroke-opacity="0.28" stroke-width="1.5" />
        <line x1="36" y1="173" x2="140" y2="173" stroke="#c084fc" stroke-opacity="0.22" stroke-width="1.5" />
        <line x1="180" y1="144" x2="284" y2="144" stroke="#4ade80" stroke-width="3" stroke-linecap="round" />
        <line x1="180" y1="173" x2="284" y2="173" stroke="#4ade80" stroke-opacity="0.25" stroke-width="1.5" />
        <!-- Neon balls -->
        <circle cx="66" cy="106" r="4.5" fill="#f5d0fe" />
        <circle cx="82" cy="94" r="4.5" fill="#e879f9" />
        <circle cx="98" cy="108" r="4.5" fill="#c084fc" />
        <circle cx="110" cy="98" r="4.5" fill="#f5d0fe" />
        <circle cx="76" cy="110" r="4" fill="#e879f9" />
        <circle cx="198" cy="128" r="4.5" fill="#bbf7d0" />
        <circle cx="216" cy="118" r="4.5" fill="#4ade80" />
        <circle cx="234" cy="132" r="4.5" fill="#86efac" />
        <circle cx="252" cy="122" r="4.5" fill="#4ade80" />
        <circle cx="268" cy="130" r="4.5" fill="#bbf7d0" />
        <text x="88" y="115" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-weight="800" font-size="11">91</text>
        <text x="232" y="139" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-weight="800" font-size="11">278</text>
      </svg>
    `;
  }

  if (game.id === 'suites-adventure') {
    return `
      <svg class="tile-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="saGlow" cx="56%" cy="50%" r="56%">
            <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.32" />
            <stop offset="100%" stop-color="#06161b" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="200" fill="#06161b" />
        <circle cx="176" cy="100" r="88" fill="url(#saGlow)" />
        <!-- Ground & Induction Domino Pillars -->
        <rect x="24" y="152" width="272" height="10" rx="4" fill="#10b981" fill-opacity="0.7" />
        <rect x="46" y="116" width="18" height="36" rx="3" fill="#0ea5e9" fill-opacity="0.35" stroke="#38bdf8" stroke-width="1.5" />
        <rect x="74" y="104" width="18" height="48" rx="3" fill="#0ea5e9" fill-opacity="0.45" stroke="#38bdf8" stroke-width="1.5" />
        <rect x="102" y="92" width="18" height="60" rx="3" fill="#10b981" fill-opacity="0.5" stroke="#34d399" stroke-width="1.5" />
        <!-- Cobweb convergence curve + y=x -->
        <line x1="138" y1="146" x2="254" y2="52" stroke="#94a3b8" stroke-dasharray="4 4" stroke-width="1.4" />
        <path d="M138 124 Q 186 78, 258 58" fill="none" stroke="#34d399" stroke-width="2.6" />
        <polyline points="150,146 150,114 188,114 188,88 226,88 226,68" fill="none" stroke="#fbbf24" stroke-width="2" />
        <circle cx="242" cy="61" r="5" fill="#e879f9" />
        <!-- Mario ? Lesson Block -->
        <rect x="246" y="34" width="30" height="26" rx="5" fill="#f59e0b" stroke="#fef08a" stroke-width="2" />
        <text x="261" y="52" text-anchor="middle" fill="#1e1b4b" font-family="JetBrains Mono, monospace" font-weight="900" font-size="15">?</text>
        <text x="160" y="183" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono, monospace" font-weight="800" font-size="11.5">P(n) • vₙ • qⁿ • f(L) = L</text>
      </svg>
    `;
  }

  if (game.id === 'functions-prism-quest') {
    return `
      <svg class="tile-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="fpGlow" cx="50%" cy="48%" r="58%">
            <stop offset="0%" stop-color="#ff304f" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#0a1224" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect width="320" height="200" fill="#0b1326" />
        <circle cx="160" cy="96" r="95" fill="url(#fpGlow)" />
        <!-- 7-band rainbow arcs -->
        <path d="M40 150 A 120 112 0 0 1 280 150" fill="none" stroke="#ff304f" stroke-opacity="0.45" stroke-width="4" />
        <path d="M46 150 A 114 106 0 0 1 274 150" fill="none" stroke="#e66a19" stroke-opacity="0.45" stroke-width="4" />
        <path d="M52 150 A 108 100 0 0 1 268 150" fill="none" stroke="#ffd43b" stroke-opacity="0.45" stroke-width="4" />
        <path d="M58 150 A 102 94 0 0 1 262 150" fill="none" stroke="#34c759" stroke-opacity="0.45" stroke-width="4" />
        <path d="M64 150 A 96 88 0 0 1 256 150" fill="none" stroke="#0a84ff" stroke-opacity="0.45" stroke-width="4" />
        <path d="M70 150 A 90 82 0 0 1 250 150" fill="none" stroke="#5856d6" stroke-opacity="0.45" stroke-width="4" />
        <path d="M76 150 A 84 76 0 0 1 244 150" fill="none" stroke="#af52de" stroke-opacity="0.45" stroke-width="4" />
        <!-- Curve (Cf) & Rainbow Trail Unicorn -->
        <path d="M36 144 Q 104 42, 162 102 T 282 54" fill="none" stroke="#38bdf8" stroke-width="2.4" stroke-dasharray="5 3" />
        <polyline points="105,112 135,88 162,74" fill="none" stroke="#ffd43b" stroke-width="5" stroke-opacity="0.85" />
        <rect x="152" y="56" width="22" height="24" rx="3" fill="#5856d6" stroke="#ffffff" stroke-width="1.8" />
        <polygon points="174,60 190,57 174,66" fill="#fde047" />
        <circle cx="168" cy="64" r="3" fill="#ffffff" />
        <circle cx="169" cy="64" r="1.4" fill="#111827" />
        <!-- Crystal & Door -->
        <polygon points="80,82 88,92 80,102 72,92" fill="#34c759" stroke="#a8f0b8" stroke-width="1.5" />
        <rect x="248" y="114" width="20" height="36" rx="4" fill="#af52de" stroke="#e4b5fa" stroke-width="1.6" />
        <text x="160" y="182" text-anchor="middle" fill="#bae6fd" font-family="JetBrains Mono, monospace" font-weight="800" font-size="11.5">C⁰ • TVI • f' • f⁻¹ • f'' • (Cf)</text>
      </svg>
    `;
  }

  if (game.id === 'complex-argand-duel') {
    return `
      <svg class="tile-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#040814" />
        <line x1="28" y1="100" x2="292" y2="100" stroke="#94a3b8" stroke-opacity="0.35" stroke-width="1.4" />
        <line x1="160" y1="18" x2="160" y2="178" stroke="#94a3b8" stroke-opacity="0.35" stroke-width="1.4" />
        <circle cx="160" cy="100" r="56" fill="none" stroke="#38bdf8" stroke-opacity="0.45" stroke-width="2" />
        <circle cx="160" cy="100" r="32" fill="none" stroke="#c084fc" stroke-opacity="0.28" stroke-dasharray="4 4" stroke-width="1.4" />
        <line x1="160" y1="100" x2="200" y2="60" stroke="#38bdf8" stroke-width="3" />
        <line x1="160" y1="100" x2="120" y2="60" stroke="#c084fc" stroke-dasharray="4 3" stroke-width="2" />
        <circle cx="200" cy="60" r="7" fill="#38bdf8" />
        <circle cx="120" cy="60" r="6" fill="#fde047" />
        <path d="M188 72 A 38 38 0 0 0 132 72" fill="none" stroke="#fde047" stroke-width="1.8" />
        <text x="160" y="186" text-anchor="middle" fill="#7dd3fc" font-family="JetBrains Mono, monospace" font-weight="800" font-size="11.5">z = r·e^(iθ) • ×i • z̄ • Δ &lt; 0</text>
      </svg>
    `;
  }

  if (game.id === 'ode-phase-drift') {
    return `
      <svg class="tile-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#070514" />
        <g stroke="#38bdf8" stroke-opacity="0.32" stroke-width="1.5">
          <line x1="36" y1="60" x2="52" y2="50" /><line x1="86" y1="60" x2="102" y2="52" /><line x1="136" y1="60" x2="152" y2="54" />
          <line x1="186" y1="60" x2="202" y2="56" /><line x1="236" y1="60" x2="252" y2="58" /><line x1="36" y1="128" x2="52" y2="112" />
          <line x1="86" y1="128" x2="102" y2="118" /><line x1="136" y1="128" x2="152" y2="122" /><line x1="186" y1="128" x2="202" y2="126" />
        </g>
        <path d="M24 142 C 74 28, 128 158, 178 68 C 218 42, 248 118, 294 86" fill="none" stroke="#f472b6" stroke-width="3.2" />
        <circle cx="80" cy="84" r="9" fill="none" stroke="#fde047" stroke-width="2.2" />
        <circle cx="178" cy="68" r="9" fill="none" stroke="#34d399" stroke-width="2.2" />
        <circle cx="258" cy="96" r="9" fill="none" stroke="#fde047" stroke-width="2.2" />
        <text x="160" y="185" text-anchor="middle" fill="#f9a8d4" font-family="JetBrains Mono, monospace" font-weight="800" font-size="11.5">y' = ay+b • y''+ay'+by = 0</text>
      </svg>
    `;
  }

  if (game.id === 'space-geometry-3d') {
    return `
      <svg class="tile-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#09071a" />
        <polygon points="62,130 160,152 258,120 160,98" fill="#22d3ee" fill-opacity="0.16" stroke="#22d3ee" stroke-width="1.6" />
        <circle cx="160" cy="92" r="48" fill="none" stroke="#a78bfa" stroke-width="2" />
        <ellipse cx="160" cy="92" rx="48" ry="18" fill="none" stroke="#a78bfa" stroke-opacity="0.65" stroke-width="1.5" />
        <ellipse cx="160" cy="118" rx="34" ry="12" fill="none" stroke="#fde047" stroke-width="2.6" />
        <line x1="160" y1="92" x2="160" y2="30" stroke="#34d399" stroke-width="2.8" />
        <line x1="160" y1="92" x2="220" y2="110" stroke="#fb7185" stroke-width="2.4" />
        <text x="160" y="185" text-anchor="middle" fill="#ddd6fe" font-family="JetBrains Mono, monospace" font-weight="800" font-size="11.5">u⃗∧v⃗ • d(Ω,P) vs R • (S)∩(P)</text>
      </svg>
    `;
  }

  if (game.id === 'probability-vault') {
    return `
      <svg class="tile-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#0b0904" />
        <g fill="#94a3b8" fill-opacity="0.65">
          <circle cx="160" cy="34" r="3" /><circle cx="144" cy="52" r="3" /><circle cx="176" cy="52" r="3" />
          <circle cx="128" cy="70" r="3" /><circle cx="160" cy="70" r="3" /><circle cx="192" cy="70" r="3" />
        </g>
        <g fill="#fbbf24" fill-opacity="0.78">
          <rect x="64" y="148" width="22" height="16" rx="2" /><rect x="92" y="130" width="22" height="34" rx="2" />
          <rect x="120" y="102" width="22" height="62" rx="2" /><rect x="148" y="88" width="22" height="76" rx="2" />
          <rect x="176" y="106" width="22" height="58" rx="2" /><rect x="204" y="132" width="22" height="32" rx="2" />
          <rect x="232" y="150" width="22" height="14" rx="2" />
        </g>
        <path d="M58 162 Q 160 56, 262 162" fill="none" stroke="#34d399" stroke-width="2.6" />
        <text x="160" y="185" text-anchor="middle" fill="#fde68a" font-family="JetBrains Mono, monospace" font-weight="800" font-size="11.5">B(n,p) • Cₙᵖ · Aₙᵖ • Pₐ(B)</text>
      </svg>
    `;
  }

  if (game.id === 'integral-slicer') {
    return `
      <svg class="tile-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#04100d" />
        <line x1="30" y1="146" x2="290" y2="146" stroke="#cbd5e1" stroke-opacity="0.45" stroke-width="1.6" />
        <rect x="68" y="122" width="28" height="24" fill="#10b981" fill-opacity="0.45" stroke="#34d399" />
        <rect x="98" y="98" width="28" height="48" fill="#10b981" fill-opacity="0.45" stroke="#34d399" />
        <rect x="128" y="76" width="28" height="70" fill="#10b981" fill-opacity="0.45" stroke="#34d399" />
        <rect x="158" y="64" width="28" height="82" fill="#10b981" fill-opacity="0.45" stroke="#34d399" />
        <rect x="188" y="78" width="28" height="68" fill="#10b981" fill-opacity="0.45" stroke="#34d399" />
        <rect x="218" y="106" width="28" height="40" fill="#10b981" fill-opacity="0.45" stroke="#34d399" />
        <path d="M40 144 Q 160 22, 280 144" fill="none" stroke="#38bdf8" stroke-width="3" />
        <text x="160" y="185" text-anchor="middle" fill="#6ee7b7" font-family="JetBrains Mono, monospace" font-weight="800" font-size="11.5">∫ₐᵇ f(x)dx • ALPES • Riemann</text>
      </svg>
    `;
  }

  if (game.id === 'limits-surge') {
    return `
      <svg class="tile-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#0d040b" />
        <rect x="44" y="22" width="232" height="146" fill="none" stroke="#38bdf8" stroke-opacity="0.28" stroke-width="1.5" />
        <rect x="86" y="48" width="148" height="94" fill="none" stroke="#38bdf8" stroke-opacity="0.52" stroke-width="1.8" />
        <rect x="116" y="66" width="88" height="58" rx="8" fill="#1e1b4b" fill-opacity="0.88" stroke="#fb7185" stroke-width="2.4" />
        <text x="160" y="102" text-anchor="middle" fill="#fda4af" font-family="JetBrains Mono, monospace" font-weight="900" font-size="22">0 / 0</text>
        <text x="160" y="185" text-anchor="middle" fill="#fda4af" font-family="JetBrains Mono, monospace" font-weight="800" font-size="11.5">lim • 0/0 • ∞−∞ • TVI</text>
      </svg>
    `;
  }

  if (game.id === 'radius-raid-math') {
    return `
      <svg class="tile-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="320" height="200" fill="#05070e" />
        <circle cx="160" cy="96" r="64" fill="none" stroke="#facc15" stroke-opacity="0.22" stroke-width="1.5" />
        <circle cx="160" cy="96" r="40" fill="none" stroke="#22d3ee" stroke-opacity="0.32" stroke-width="1.5" />
        <circle cx="160" cy="96" r="10" fill="#ffffff" />
        <line x1="160" y1="96" x2="218" y2="54" stroke="#facc15" stroke-width="2.5" stroke-dasharray="6 4" />
        <circle cx="88" cy="64" r="17" fill="#1e0b16" stroke="#fb7185" stroke-width="2.4" />
        <text x="88" y="69" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-weight="800" font-size="10">0/0</text>
        <circle cx="236" cy="54" r="19" fill="#091b24" stroke="#22d3ee" stroke-width="2.4" />
        <text x="236" y="59" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">∫</text>
        <circle cx="238" cy="134" r="17" fill="#1c0d29" stroke="#c084fc" stroke-width="2.4" />
        <text x="238" y="139" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-weight="800" font-size="12">ℂ</text>
        <circle cx="84" cy="132" r="16" fill="#091f17" stroke="#34d399" stroke-width="2.4" />
        <text x="84" y="137" text-anchor="middle" fill="#ffffff" font-family="JetBrains Mono, monospace" font-weight="800" font-size="11">uₙ</text>
        <text x="160" y="185" text-anchor="middle" fill="#fde047" font-family="JetBrains Mono, monospace" font-weight="800" font-size="11">RADIUS RAID • js13kGames #1 (MIT)</text>
      </svg>
    `;
  }

  return `
    <svg class="tile-svg" viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect width="320" height="200" fill="#070c18" />
      <circle cx="160" cy="100" r="46" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="2" />
      <text x="160" y="114" text-anchor="middle" fill="#ffffff" font-family="Cambria Math, serif" font-size="48" font-weight="700">${game.icon || '∫'}</text>
    </svg>
  `;
}

function formatControlEntry(text) {
  const idx = text.indexOf(':');
  if (idx === -1) return { key: 'INPUT', desc: text };
  return {
    key: text.slice(0, idx).trim(),
    desc: text.slice(idx + 1).trim(),
  };
}

class ArcadeConsoleHub {
  constructor() {
    this.games = [];
    this.filteredGames = [];
    this.activeCategory = 'All';
    this.searchQuery = '';
    this.selectedIndex = 0;

    // Navigation state: 'rail' | 'actions' | 'modal'
    this.navZone = 'rail';
    this.actionIndex = 0;
    this.modalFocusIndex = 0;
    this.bootDismissed = false;
    this.isLaunching = false;

    // Gamepad repeat timing (kept separate from face button presses so buttons NEVER get dropped!)
    this.nextDirRepeatAt = 0;
    this.lastDirVector = null;

    // DOM Cache
    this.bootOverlay = document.getElementById('ps5-boot');
    this.consoleShell = document.getElementById('console-shell');
    this.launchCurtain = document.getElementById('launch-curtain');
    this.launchIcon = document.getElementById('launch-icon');
    this.launchLabel = document.getElementById('launch-label');

    this.rail = document.getElementById('games-rail');
    this.consoleMain = document.querySelector('.console-main');
    this.categoryTabs = document.getElementById('category-tabs');
    this.railStatusText = document.getElementById('rail-filter-status');
    this.statsCounter = document.getElementById('stats-counter');

    this.showcase = document.getElementById('ps5-showcase');
    this.showcaseCategory = document.getElementById('showcase-category');
    this.showcaseDiff = document.getElementById('showcase-difficulty');
    this.showcaseVersion = document.getElementById('showcase-version');
    this.showcaseStatus = document.getElementById('showcase-status');
    this.showcaseTitle = document.getElementById('showcase-title');
    this.showcaseDesc = document.getElementById('showcase-desc');
    this.showcaseConcepts = document.getElementById('showcase-concepts');
    this.showcaseControls = document.getElementById('showcase-controls');
    this.blueprintArtBadge = document.getElementById('blueprint-art-badge');
    this.ambientPrimary = document.getElementById('ambient-glow-primary');

    this.btnPlaySelected = document.getElementById('btn-play-selected');
    this.btnInfoSelected = document.getElementById('btn-info-selected');

    this.searchModal = document.getElementById('search-modal');
    this.gameModal = document.getElementById('game-modal');
    this.guideModal = document.getElementById('guide-modal');
    this.mapModal = document.getElementById('map-modal');
    this.searchInput = document.getElementById('search-input');

    this.controllerPill = document.getElementById('controller-pill');
    this.controllerLabel = document.getElementById('controller-label');
    this.soundToggleBtn = document.getElementById('sound-toggle');
    this.soundIcon = document.getElementById('sound-icon');
    this.soundLabel = document.getElementById('sound-label');
    this.clockEl = document.getElementById('console-clock');

    this.init();
  }

  async init() {
    this.startClock();
    this.setupBootSequence();
    this.bindEvents();
    this.initGamepad();
    await this.loadGames();
    this.renderCategories();
    this.applyFilters();
    this.startLoop();
  }

  setupBootSequence() {
    const params = new URLSearchParams(window.location.search);
    const returningFromGame = params.get('from') === 'game' || (document.referrer && document.referrer.includes('/games/'));

    if (returningFromGame && this.bootOverlay) {
      // Fast console wake when coming back from a game (no waiting annoyance!)
      this.bootDismissed = true;
      this.bootOverlay.classList.add('boot-hidden');
      requestAnimationFrame(() => {
        this.consoleShell?.classList.add('ready');
      });
      if (params.has('from')) {
        window.history.replaceState({}, '', window.location.pathname);
      }
      return;
    }

    // Grand cinematic boot reveal (auto completes at 1.4s, skippable anytime)
    const finishBoot = () => this.dismissBoot();
    this.bootTimer = setTimeout(finishBoot, 1400);

    this.bootOverlay?.addEventListener('click', () => {
      sound.init();
      sound.playConsoleBoot();
      this.dismissBoot();
    }, { once: true });
  }

  dismissBoot() {
    if (this.bootDismissed) return;
    this.bootDismissed = true;
    clearTimeout(this.bootTimer);

    if (this.bootOverlay) {
      this.bootOverlay.classList.add('boot-exit');
      setTimeout(() => {
        this.bootOverlay?.classList.add('boot-hidden');
      }, 460);
    }

    requestAnimationFrame(() => {
      this.consoleShell?.classList.add('ready');
    });
    window.MathArcadeMusic?.unlock?.();
  }

  startClock() {
    const update = () => {
      if (!this.clockEl) return;
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      this.clockEl.textContent = `${hh}:${mm}`;
    };
    update();
    setInterval(update, 15000);
  }

  async loadGames() {
    try {
      const response = await fetch('games.json?t=' + Date.now());
      if (!response.ok) throw new Error('Failed to load games.json');
      this.games = await response.json();
    } catch (err) {
      console.error('Error loading game catalog:', err);
      this.games = [];
    }
  }

  bindEvents() {
    // Unlock Web Audio cleanly on first pointer/key interaction
    const unlockAudio = () => {
      sound.init();
      window.MathArcadeMusic?.unlock?.();
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });

    const musicDeckBtn = document.getElementById('btn-music-deck');
    if (musicDeckBtn && window.MathArcadeMusic?.bindInlineButton) {
      window.MathArcadeMusic.bindInlineButton(musicDeckBtn, {
        coverEl: document.getElementById('hub-music-cover'),
        titleEl: document.getElementById('hub-music-label')
      });
    }

    // Top bar triggers
    document.getElementById('btn-search-trigger')?.addEventListener('click', () => {
      sound.playClick();
      this.openSearchModal();
    });

    document.getElementById('btn-2bac-map')?.addEventListener('click', () => {
      sound.playClick();
      this.openMapModal();
    });

    document.getElementById('btn-random-game')?.addEventListener('click', () => {
      if (this.games.length === 0) return;
      const pick = Math.floor(Math.random() * this.games.length);
      this.activeCategory = 'All';
      this.searchQuery = '';
      this.renderCategories();
      this.applyFilters();
      this.selectGame(pick);
      this.launchSelectedGame();
    });

    document.getElementById('btn-close-map-modal')?.addEventListener('click', () => this.closeModals());

    document.getElementById('btn-add-game-guide')?.addEventListener('click', () => {
      sound.playClick();
      this.openGuideModal();
    });

    this.soundToggleBtn?.addEventListener('click', () => {
      this.toggleAudio();
    });

    // Showcase CTA buttons
    this.btnPlaySelected?.addEventListener('click', () => {
      this.launchSelectedGame();
    });

    this.btnInfoSelected?.addEventListener('click', () => {
      const game = this.filteredGames[this.selectedIndex];
      if (game) {
        sound.playClick();
        this.openGameModal(game);
      }
    });

    // Search input live filter
    this.searchInput?.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase().trim();
      this.applyFilters();
    });

    document.getElementById('btn-clear-search')?.addEventListener('click', () => {
      sound.playClick();
      this.searchQuery = '';
      if (this.searchInput) this.searchInput.value = '';
      this.applyFilters();
    });

    document.querySelectorAll('.quick-tag-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playNavTick();
        const q = (btn.getAttribute('data-query') || '').toLowerCase().trim();
        this.searchQuery = q;
        if (this.searchInput) this.searchInput.value = q;
        this.applyFilters();
        this.closeModals();
      });
    });

    // Modal close buttons & backdrop clicks
    document.getElementById('btn-close-search')?.addEventListener('click', () => this.closeModals());
    document.getElementById('btn-close-game-modal')?.addEventListener('click', () => this.closeModals());
    document.getElementById('btn-close-guide-modal')?.addEventListener('click', () => this.closeModals());
    document.getElementById('btn-guide-done')?.addEventListener('click', () => this.closeModals());

    [this.searchModal, this.gameModal, this.guideModal, this.mapModal].forEach((overlay) => {
      overlay?.addEventListener('click', (e) => {
        if (e.target === overlay) this.closeModals();
      });
    });

    // Full Keyboard PS5-style Controls
    window.addEventListener('keydown', (e) => {
      if (!this.bootDismissed) {
        if (['Enter', 'Space', 'Escape', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
          e.preventDefault();
          sound.playConsoleBoot();
          this.dismissBoot();
        }
        return;
      }

      const isTyping = document.activeElement === this.searchInput;

      if (e.key === 'Escape') {
        e.preventDefault();
        if (this.getActiveModal()) {
          this.closeModals();
        } else if (this.searchQuery) {
          this.searchQuery = '';
          if (this.searchInput) this.searchInput.value = '';
          this.applyFilters();
        }
        return;
      }

      if (isTyping) {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.closeModals();
        }
        return;
      }

      if (e.key === '/') {
        e.preventDefault();
        this.openSearchModal();
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        this.toggleAudio();
        return;
      }

      if (e.key === 'i' || e.key === 'I') {
        const g = this.filteredGames[this.selectedIndex];
        if (g) this.openGameModal(g);
        return;
      }

      if (e.key === 'g' || e.key === 'G') {
        this.openGuideModal();
        return;
      }

      if (e.key === 'c' || e.key === 'C') {
        this.openMapModal();
        return;
      }

      if (e.key === 'r' || e.key === 'R') {
        document.getElementById('btn-random-game')?.click();
        return;
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        this.cycleCategories(e.shiftKey ? -1 : 1);
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        this.handleDirection('right');
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        this.handleDirection('left');
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        this.handleDirection('down');
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        this.handleDirection('up');
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.handleConfirm();
      }
    });
  }

  toggleAudio() {
    const isMuted = sound.toggleMute();
    window.MathArcadeMusic?.setMuted?.(isMuted);
    if (this.soundIcon) this.soundIcon.textContent = isMuted ? '🔇' : '🔊';
    if (this.soundLabel) this.soundLabel.textContent = isMuted ? 'Muted' : 'Audio';
    if (!isMuted) sound.playClick();
  }

  initGamepad() {
    const updateBadge = (connected) => {
      if (!this.controllerPill || !this.controllerLabel) return;
      if (connected) {
        this.controllerPill.classList.add('connected');
        this.controllerLabel.textContent = gamepad.getControllerType();
      } else {
        this.controllerPill.classList.remove('connected');
        this.controllerLabel.textContent = 'Keyboard';
      }
    };

    gamepad.onConnect = () => {
      updateBadge(true);
      sound.playConsoleBoot();
      gamepad.triggerHaptic(70, 0.35, 0.35);
    };

    gamepad.onDisconnect = () => {
      updateBadge(false);
    };
  }

  startLoop() {
    const loop = (timestamp) => {
      this.updateGamepad(timestamp);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  updateGamepad(timestamp) {
    const connected = gamepad.poll();
    if (!connected) return;

    if (this.controllerPill && !this.controllerPill.classList.contains('connected')) {
      this.controllerPill.classList.add('connected');
      if (this.controllerLabel) this.controllerLabel.textContent = gamepad.getControllerType();
    }

    // Skip boot immediately on any controller input
    if (!this.bootDismissed) {
      if (gamepad.isAnyJustPressed() || Math.abs(gamepad.axes.leftX) > 0.5 || Math.abs(gamepad.axes.leftY) > 0.5) {
        sound.init();
        sound.playConsoleBoot();
        this.dismissBoot();
      }
      return;
    }

    // 1. Face & Shoulder Buttons (Edge-triggered, NEVER blocked by directional cooldown!)
    if (gamepad.isJustPressed('cross')) {
      this.handleConfirm();
      gamepad.triggerHaptic(55, 0.45, 0.45);
    }

    if (gamepad.isJustPressed('circle')) {
      this.handleBack();
      gamepad.triggerHaptic(40, 0.25, 0.25);
    }

    if (gamepad.isJustPressed('square')) {
      if (this.getActiveModal() === this.gameModal) {
        this.closeModals();
      } else {
        const game = this.filteredGames[this.selectedIndex];
        if (game) {
          sound.playClick();
          this.openGameModal(game);
        }
      }
      gamepad.triggerHaptic(40, 0.25, 0.25);
    }

    if (gamepad.isJustPressed('triangle')) {
      if (this.getActiveModal() === this.searchModal) {
        this.closeModals();
      } else {
        sound.playClick();
        this.openSearchModal();
      }
      gamepad.triggerHaptic(40, 0.25, 0.25);
    }

    if (gamepad.isJustPressed('l1')) {
      this.cycleCategories(-1);
      gamepad.triggerHaptic(35, 0.2, 0.2);
    }

    if (gamepad.isJustPressed('r1')) {
      this.cycleCategories(1);
      gamepad.triggerHaptic(35, 0.2, 0.2);
    }

    if (gamepad.isJustPressed('start')) {
      this.toggleAudio();
      gamepad.triggerHaptic(35, 0.2, 0.2);
    }

    if (gamepad.isJustPressed('select')) {
      if (this.getActiveModal() === this.guideModal) {
        this.closeModals();
      } else {
        sound.playClick();
        this.openGuideModal();
      }
    }

    // 2. Directional Input with Initial Delay + Smooth Repeat
    const lx = gamepad.axes.leftX;
    const ly = gamepad.axes.leftY;
    let dir = null;

    if (gamepad.buttons.dpadLeft || lx < -0.5) dir = 'left';
    else if (gamepad.buttons.dpadRight || lx > 0.5) dir = 'right';
    else if (gamepad.buttons.dpadUp || ly < -0.5) dir = 'up';
    else if (gamepad.buttons.dpadDown || ly > 0.5) dir = 'down';

    if (!dir) {
      this.lastDirVector = null;
      this.nextDirRepeatAt = 0;
      return;
    }

    if (dir !== this.lastDirVector) {
      this.lastDirVector = dir;
      this.nextDirRepeatAt = timestamp + 270;
      this.handleDirection(dir);
      gamepad.triggerHaptic(28, 0.18, 0.18);
    } else if (timestamp >= this.nextDirRepeatAt) {
      this.nextDirRepeatAt = timestamp + 115;
      this.handleDirection(dir);
      gamepad.triggerHaptic(20, 0.14, 0.14);
    }
  }

  getActiveModal() {
    if (this.searchModal?.classList.contains('active')) return this.searchModal;
    if (this.gameModal?.classList.contains('active')) return this.gameModal;
    if (this.guideModal?.classList.contains('active')) return this.guideModal;
    if (this.mapModal?.classList.contains('active')) return this.mapModal;
    return null;
  }

  getModalFocusables(modal) {
    if (!modal) return [];
    return Array.from(modal.querySelectorAll('button, a.cta-play, input')).filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && !el.disabled;
    });
  }

  clearFocusClasses() {
    document.querySelectorAll('.gp-focused').forEach((el) => el.classList.remove('gp-focused'));
  }

  updateZoneUI() {
    this.clearFocusClasses();
    if (this.consoleMain) {
      this.consoleMain.classList.toggle('zone-rail', this.navZone === 'rail');
    }

    if (this.navZone === 'actions') {
      const actionBtns = [this.btnPlaySelected, this.btnInfoSelected].filter(Boolean);
      const target = actionBtns[this.actionIndex % actionBtns.length];
      target?.classList.add('gp-focused');
    } else if (this.navZone === 'modal') {
      const modal = this.getActiveModal();
      const items = this.getModalFocusables(modal);
      if (items.length > 0) {
        const idx = ((this.modalFocusIndex % items.length) + items.length) % items.length;
        this.modalFocusIndex = idx;
        items[idx].classList.add('gp-focused');
      }
    }
  }

  handleDirection(dir) {
    const activeModal = this.getActiveModal();
    if (activeModal) {
      this.navZone = 'modal';
      const items = this.getModalFocusables(activeModal);
      if (items.length === 0) return;
      const delta = (dir === 'right' || dir === 'down') ? 1 : -1;
      this.modalFocusIndex = (this.modalFocusIndex + delta + items.length) % items.length;
      sound.playNavTick();
      this.updateZoneUI();
      return;
    }

    if (this.navZone === 'rail') {
      if (dir === 'left' || dir === 'right') {
        if (this.filteredGames.length > 1) {
          const delta = dir === 'right' ? 1 : -1;
          this.selectGame((this.selectedIndex + delta + this.filteredGames.length) % this.filteredGames.length);
        }
      } else if (dir === 'down') {
        this.navZone = 'actions';
        this.actionIndex = 0;
        sound.playNavTick();
        this.updateZoneUI();
      }
      return;
    }

    if (this.navZone === 'actions') {
      if (dir === 'up') {
        this.navZone = 'rail';
        sound.playNavTick();
        this.updateZoneUI();
      } else if (dir === 'left' || dir === 'right') {
        this.actionIndex = this.actionIndex === 0 ? 1 : 0;
        sound.playNavTick();
        this.updateZoneUI();
      }
    }
  }

  handleConfirm() {
    const activeModal = this.getActiveModal();
    if (activeModal) {
      const items = this.getModalFocusables(activeModal);
      const target = items[this.modalFocusIndex] || items[0];
      if (target) {
        if (target.tagName === 'INPUT') {
          target.focus();
        } else {
          target.click();
        }
      }
      return;
    }

    if (this.navZone === 'actions') {
      if (this.actionIndex === 0) {
        this.launchSelectedGame();
      } else {
        const game = this.filteredGames[this.selectedIndex];
        if (game) {
          sound.playClick();
          this.openGameModal(game);
        }
      }
      return;
    }

    // In PS5 rail zone: pressing ✕ immediately launches the selected game!
    this.launchSelectedGame();
  }

  handleBack() {
    const activeModal = this.getActiveModal();
    if (activeModal) {
      sound.playBack();
      this.closeModals();
      return;
    }

    if (this.navZone === 'actions') {
      this.navZone = 'rail';
      sound.playBack();
      this.updateZoneUI();
      return;
    }

    if (this.searchQuery || this.activeCategory !== 'All') {
      sound.playBack();
      this.activeCategory = 'All';
      this.searchQuery = '';
      if (this.searchInput) this.searchInput.value = '';
      this.renderCategories();
      this.applyFilters();
    }
  }

  cycleCategories(direction) {
    const tabs = Array.from(document.querySelectorAll('.category-tab'));
    if (tabs.length <= 1) return;
    const currentIdx = tabs.findIndex((t) => t.classList.contains('active'));
    const nextIdx = (currentIdx + direction + tabs.length) % tabs.length;
    tabs[nextIdx].click();
  }

  renderCategories() {
    if (!this.categoryTabs) return;
    const categories = ['All', ...new Set(this.games.map((g) => g.category).filter(Boolean))];

    this.categoryTabs.innerHTML = categories
      .map(
        (cat) => `
          <button class="category-tab ${cat === this.activeCategory ? 'active' : ''}" data-cat="${cat}" type="button">
            ${cat === 'All' ? 'All Games' : cat}
          </button>
        `
      )
      .join('');

    this.categoryTabs.querySelectorAll('.category-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playNavTick();
        this.activeCategory = btn.getAttribute('data-cat') || 'All';
        this.categoryTabs.querySelectorAll('.category-tab').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        this.applyFilters();
      });
    });
  }

  applyFilters() {
    const query = (this.searchQuery || '').toLowerCase().trim();
    this.filteredGames = this.games.filter((game) => {
      const matchCat = this.activeCategory === 'All' || game.category === this.activeCategory;
      if (!matchCat) return false;
      if (!query) return true;

      const haystack = [
        game.id,
        game.slug,
        game.title,
        game.description,
        game.category,
        game.badge,
        ...(game.mathConcepts || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });

    if (this.selectedIndex >= this.filteredGames.length) {
      this.selectedIndex = 0;
    }

    this.renderRail();
    this.renderShowcase();
    this.updateZoneUI();
  }

  renderRail() {
    if (!this.rail) return;

    const filterLabel = this.searchQuery
      ? `FILTER: "${this.searchQuery.toUpperCase()}"`
      : this.activeCategory === 'All'
      ? 'ALL GAMES • READY TO PLAY'
      : `${this.activeCategory.toUpperCase()}`;

    if (this.railStatusText) this.railStatusText.textContent = filterLabel;
    if (this.statsCounter) {
      this.statsCounter.textContent = `${this.filteredGames.length} of ${this.games.length} Games`;
    }

    if (this.filteredGames.length === 0) {
      this.rail.innerHTML = `
        <div class="rail-empty-card">
          <div>
            <div style="font-weight:800; color:#fff; margin-bottom:0.2rem;">No matching games found</div>
            <div style="font-size:0.84rem; color:var(--text-muted);">Clear your filter or add a new game to games.json.</div>
          </div>
          <button id="btn-reset-filters-inline" class="cta-secondary" type="button">Reset Filter</button>
        </div>
      `;
      document.getElementById('btn-reset-filters-inline')?.addEventListener('click', () => {
        this.activeCategory = 'All';
        this.searchQuery = '';
        if (this.searchInput) this.searchInput.value = '';
        this.renderCategories();
        this.applyFilters();
      });
      return;
    }

    this.rail.innerHTML = this.filteredGames
      .map((game, idx) => {
        const isSelected = idx === this.selectedIndex;
        const accent = game.accentColor || '#00e5ff';
        return `
          <button
            class="ps5-tile ${isSelected ? 'selected' : ''}"
            data-index="${idx}"
            role="option"
            aria-selected="${isSelected ? 'true' : 'false'}"
            style="--tile-accent: ${accent};"
            type="button"
          >
            <div class="tile-art-frame">
              ${getGameArtworkSVG(game)}
              <span class="tile-badge-pill">${game.badge || game.category}</span>
            </div>
            <div class="tile-meta">
              <span class="tile-title" dir="auto">${game.title}</span>
              <span class="tile-lvl">Lvl ${game.difficultyLevel || 3}</span>
            </div>
          </button>
        `;
      })
      .join('');

    this.rail.querySelectorAll('.ps5-tile').forEach((tile) => {
      tile.addEventListener('click', () => {
        const idx = parseInt(tile.getAttribute('data-index'), 10);
        if (idx === this.selectedIndex) {
          this.launchSelectedGame();
        } else {
          this.navZone = 'rail';
          this.selectGame(idx);
        }
      });
    });

    this.scrollSelectedTileIntoView();
  }

  selectGame(index) {
    if (index < 0 || index >= this.filteredGames.length) return;
    this.selectedIndex = index;
    sound.playNavTick();

    this.rail?.querySelectorAll('.ps5-tile').forEach((tile, idx) => {
      const sel = idx === index;
      tile.classList.toggle('selected', sel);
      tile.setAttribute('aria-selected', sel ? 'true' : 'false');
    });

    this.scrollSelectedTileIntoView();
    this.renderShowcase(true);
    this.updateZoneUI();
  }

  scrollSelectedTileIntoView() {
    const activeTile = this.rail?.querySelector('.ps5-tile.selected');
    if (activeTile) {
      activeTile.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }

  renderShowcase(animate = false) {
    const game = this.filteredGames[this.selectedIndex];

    if (!game) {
      if (this.showcaseTitle) this.showcaseTitle.textContent = 'No Game Selected';
      if (this.showcaseDesc) this.showcaseDesc.textContent = 'Clear active filters or register a game in games.json.';
      if (this.showcaseConcepts) this.showcaseConcepts.innerHTML = '';
      if (this.showcaseControls) this.showcaseControls.innerHTML = '';
      if (this.btnPlaySelected) this.btnPlaySelected.disabled = true;
      return;
    }

    if (animate && this.showcase) {
      this.showcase.classList.add('switching');
      setTimeout(() => this.showcase?.classList.remove('switching'), 120);
    }

    if (this.btnPlaySelected) {
      const playable = game.status === 'ready';
      this.btnPlaySelected.disabled = !playable;
      this.btnPlaySelected.classList.toggle('disabled', !playable);
    }

    if (this.showcaseCategory) this.showcaseCategory.textContent = game.category || 'Math';
    if (this.showcaseDiff) this.showcaseDiff.textContent = `Lvl ${game.difficultyLevel || 3} • ${game.difficulty || 'Normal'}`;
    if (this.showcaseVersion) this.showcaseVersion.textContent = `v${game.version || '1.0'}`;
    if (this.showcaseStatus) {
      this.showcaseStatus.textContent = game.status === 'ready' ? '● READY TO PLAY' : '● IN DEVELOPMENT';
    }
    if (this.showcaseTitle) {
      this.showcaseTitle.setAttribute('dir', 'auto');
      this.showcaseTitle.textContent = game.title;
    }
    if (this.showcaseDesc) {
      this.showcaseDesc.setAttribute('dir', 'auto');
      if (window.MathKaTeX?.renderMixed) window.MathKaTeX.renderMixed(this.showcaseDesc, game.description);
      else this.showcaseDesc.textContent = game.description;
    }
    if (this.blueprintArtBadge) this.blueprintArtBadge.textContent = game.icon || '∫';

    if (this.showcaseConcepts) {
      this.showcaseConcepts.innerHTML = '';
      (game.mathConcepts || []).forEach((c) => {
        const pill = document.createElement('span');
        pill.className = 'concept-pill';
        pill.setAttribute('dir', 'auto');
        if (window.MathKaTeX?.renderMixed) window.MathKaTeX.renderMixed(pill, c);
        else pill.textContent = c;
        this.showcaseConcepts.appendChild(pill);
      });
    }

    if (this.showcaseControls) {
      this.showcaseControls.innerHTML = '';
      (game.controls || ['Left Stick / WASD: Move'])
        .slice(0, 6)
        .forEach((entry) => {
          const { key, desc } = formatControlEntry(entry);
          const li = document.createElement('li');
          li.className = 'blueprint-control-row';
          const keySpan = document.createElement('span');
          keySpan.className = 'ctrl-key';
          keySpan.textContent = key;
          const descSpan = document.createElement('span');
          descSpan.className = 'ctrl-desc';
          descSpan.setAttribute('dir', 'auto');
          if (window.MathKaTeX?.renderMixed) window.MathKaTeX.renderMixed(descSpan, desc);
          else descSpan.textContent = desc;
          li.appendChild(keySpan);
          li.appendChild(descSpan);
          this.showcaseControls.appendChild(li);
        });
    }

    // Shift ambient glow color subtly to match game theme (pure CSS opacity/background, zero blur)
    if (this.ambientPrimary) {
      const accent = game.accentColor || '#00e5ff';
      this.ambientPrimary.style.background = `radial-gradient(circle, ${accent}26 0%, transparent 68%)`;
    }
  }

  launchSelectedGame() {
    if (this.isLaunching) return;
    const game = this.filteredGames[this.selectedIndex];
    if (!game || game.status !== 'ready') return;

    this.isLaunching = true;
    sound.playLaunch();
    gamepad.triggerHaptic(110, 0.7, 0.7);

    if (this.launchIcon) this.launchIcon.textContent = game.icon || '∫';
    if (this.launchLabel) this.launchLabel.textContent = `STARTING ${game.title.toUpperCase()}...`;
    this.launchCurtain?.classList.add('active');

    setTimeout(() => {
      window.location.href = game.path;
    }, 240);
  }

  openSearchModal() {
    this.closeModals(true);
    this.searchModal?.classList.add('active');
    this.searchModal?.setAttribute('aria-hidden', 'false');
    this.navZone = 'modal';
    this.modalFocusIndex = 1; // focus first quick tag or search cleanly
    this.updateZoneUI();
    setTimeout(() => this.searchInput?.focus(), 60);
  }

  openGameModal(game) {
    this.closeModals(true);
    const titleEl = document.getElementById('modal-game-title');
    const descEl = document.getElementById('modal-game-desc');
    const conceptsEl = document.getElementById('modal-game-concepts');
    const controlsEl = document.getElementById('modal-game-controls');
    const actionEl = document.getElementById('modal-game-action');

    if (titleEl) {
      titleEl.setAttribute('dir', 'auto');
      titleEl.textContent = game.title;
    }
    if (descEl) {
      descEl.setAttribute('dir', 'auto');
      if (window.MathKaTeX?.renderMixed) window.MathKaTeX.renderMixed(descEl, game.description);
      else descEl.textContent = game.description;
    }
    if (conceptsEl) {
      conceptsEl.innerHTML = '';
      (game.mathConcepts || []).forEach((c) => {
        const li = document.createElement('li');
        li.setAttribute('dir', 'auto');
        if (window.MathKaTeX?.renderMixed) window.MathKaTeX.renderMixed(li, c);
        else li.textContent = c;
        conceptsEl.appendChild(li);
      });
    }
    if (controlsEl) {
      controlsEl.innerHTML = '';
      (game.controls || ['Standard Gamepad / Keyboard']).forEach((c) => {
        const li = document.createElement('li');
        li.setAttribute('dir', 'auto');
        if (window.MathKaTeX?.renderMixed) window.MathKaTeX.renderMixed(li, c);
        else li.textContent = c;
        controlsEl.appendChild(li);
      });
    }
    if (actionEl) {
      actionEl.innerHTML = `
        <button id="btn-modal-launch" class="cta-play" type="button">
          <span class="gp-dot gp-cross">✕</span>
          <span>Launch ${game.title}</span>
        </button>
        <button id="btn-modal-back" class="cta-secondary" type="button">
          <span class="gp-dot gp-cir">◯</span>
          <span>Back</span>
        </button>
      `;
      document.getElementById('btn-modal-launch')?.addEventListener('click', () => this.launchSelectedGame());
      document.getElementById('btn-modal-back')?.addEventListener('click', () => this.closeModals());
    }

    this.gameModal?.classList.add('active');
    this.gameModal?.setAttribute('aria-hidden', 'false');
    this.navZone = 'modal';
    this.modalFocusIndex = 1; // Launch button
    this.updateZoneUI();
  }

  openGuideModal() {
    this.closeModals(true);
    this.guideModal?.classList.add('active');
    this.guideModal?.setAttribute('aria-hidden', 'false');
    this.navZone = 'modal';
    this.modalFocusIndex = 1;
    this.updateZoneUI();
  }

  openMapModal() {
    this.closeModals(true);
    const grid = document.getElementById('curriculum-grid');
    const overallEl = document.getElementById('map-overall-pct');
    let mastery = {};
    try { mastery = JSON.parse(localStorage.getItem('math_arcade_mastery_v1') || '{}'); } catch {}

    const CHAPTERS = [
      { n: 1, title: 'النهايات والاتصال', weight: 'التحليل', gameId: 'limits-surge', accent: '#fb7185' },
      { n: 2, title: 'الاشتقاق ودراسة الدوال', weight: 'التحليل', gameId: 'functions-prism-quest', accent: '#ff304f' },
      { n: 3, title: 'المتتاليات العددية', weight: 'التحليل', gameId: 'sequence-strider', accent: '#22d3ee' },
      { n: 4, title: 'الدوال اللوغاريتمية ln', weight: 'التحليل', gameId: 'ln-e-integral-quest', accent: '#10b981' },
      { n: 5, title: 'الأعداد العقدية — الجزء 1', weight: 'العقدية', gameId: 'complex-argand-duel', accent: '#38bdf8' },
      { n: 6, title: 'الدوال الأسية exp', weight: 'التحليل', gameId: 'exponential-duel', accent: '#c084fc' },
      { n: 7, title: 'الأعداد العقدية — الجزء 2', weight: 'العقدية', gameId: 'complex-argand-duel', accent: '#38bdf8' },
      { n: 8, title: 'الدوال الأصلية والتكامل ∫', weight: 'التحليل', gameId: 'integral-slicer', accent: '#10b981' },
      { n: 9, title: 'المعادلات التفاضلية', weight: 'التحليل', gameId: 'ode-phase-drift', accent: '#f472b6' },
      { n: 10, title: 'الهندسة الفضائية 3D', weight: 'الفضاء 3D', gameId: 'space-geometry-3d', accent: '#a78bfa' },
      { n: 11, title: 'حساب الاحتمالات', weight: 'الاحتمالات', gameId: 'probability-vault', accent: '#fbbf24' }
    ];

    if (grid) {
      grid.innerHTML = '';
      let sumPct = 0;
      CHAPTERS.forEach((ch) => {
        const g = this.games.find((x) => x.id === ch.gameId);
        const pct = Math.min(100, Number(mastery[ch.gameId]?.masteryPct || 0));
        sumPct += pct;
        const a = document.createElement('a');
        a.className = 'curr-card';
        a.href = g ? g.path : '#';
        a.style.setProperty('--c-accent', ch.accent);
        a.innerHTML = `
          <div class="curr-top"><span>الدرس ${ch.n} • ${ch.weight}</span><span>${pct}%</span></div>
          <div class="curr-title">${ch.title}</div>
          <div class="curr-game-tag">${g ? g.title : ch.gameId}</div>
          <div class="curr-prog-track"><div class="curr-prog-fill" style="width:${pct}%"></div></div>
        `;
        grid.appendChild(a);
      });
      if (overallEl) overallEl.textContent = `التقدم العام: ${Math.round(sumPct / CHAPTERS.length)}%`;
    }

    this.mapModal?.classList.add('active');
    this.mapModal?.setAttribute('aria-hidden', 'false');
    this.navZone = 'modal';
    this.modalFocusIndex = 0;
    this.updateZoneUI();
  }

  closeModals(silent = false) {
    [this.searchModal, this.gameModal, this.guideModal, this.mapModal].forEach((m) => {
      m?.classList.remove('active');
      m?.setAttribute('aria-hidden', 'true');
    });
    if (!silent) {
      this.navZone = 'rail';
      this.updateZoneUI();
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new ArcadeConsoleHub();
});
