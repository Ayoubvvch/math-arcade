#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
cd "$REPO_DIR"

echo "=== [MATH ARCADE QUALITY GATE] Starting Verification ==="

# 1. Validate JSON Files & STATE Parity
echo "[1/4] Validating games.json, STATE.json, and catalog parity..."
node -e '
  const fs = require("fs");
  const games = JSON.parse(fs.readFileSync("games.json", "utf8"));
  const state = JSON.parse(fs.readFileSync("evolution/STATE.json", "utf8"));

  if (!Array.isArray(games) || games.length === 0) {
    throw new Error("games.json must be a non-empty array.");
  }

  const seenIds = new Set();
  for (const g of games) {
    if (!g.id || !g.title || !g.path) {
      throw new Error(`Invalid game entry: ${JSON.stringify(g)}`);
    }
    if (seenIds.has(g.id)) {
      throw new Error(`Duplicate game id in games.json: ${g.id}`);
    }
    seenIds.add(g.id);
  }

  const readyGames = games.filter(g => g.status === "ready");
  if (state.metrics?.totalGamesLive !== readyGames.length) {
    throw new Error(`STATE.json totalGamesLive (${state.metrics?.totalGamesLive}) !== ready games (${readyGames.length})`);
  }

  const stateMap = new Map((state.liveGames || []).map(g => [g.id, g]));
  for (const g of readyGames) {
    const sg = stateMap.get(g.id);
    if (!sg) throw new Error(`Missing game in STATE.json liveGames: ${g.id}`);
    if (g.version && sg.version !== g.version) {
      throw new Error(`Version mismatch for ${g.id}: games.json=${g.version}, STATE.json=${sg.version}`);
    }
  }
  console.log(`  ✓ JSON valid & STATE.json synced (${readyGames.length} live games).`);
'

# 2. Syntax Check & ES Import Verification
echo "[2/4] Checking JavaScript syntax and relative ES module imports..."
node -c shared/*.js js/*.js
for game_dir in games/*; do
  if [ -d "$game_dir/js" ]; then
    node -c "$game_dir"/js/*.js
  fi
done
node -e '
  const fs = require("fs");
  const path = require("path");
  function walk(dir) {
    let out = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory() && entry.name !== ".git" && entry.name !== "vendor") {
        out.push(...walk(full));
      } else if (entry.isFile() && entry.name.endsWith(".js")) {
        out.push(full);
      }
    }
    return out;
  }
  const files = walk(".");
  for (const file of files) {
    const src = fs.readFileSync(file, "utf8");
    for (const m of src.matchAll(/\bfrom\s+["\x27](\.\.?\/[^"\x27]+)["\x27]/g)) {
      const target = path.resolve(path.dirname(file), m[1]);
      if (!fs.existsSync(target)) {
        throw new Error(`Broken ES import in ${file}: ${m[1]}`);
      }
    }
  }
  console.log(`  ✓ All ${files.length} JS files passed syntax and ES import checks.`);
'

# 3. Check Game Registry, HTML Assets, Back-Links & READMEs
echo "[3/4] Verifying game entry points, local assets, READMEs, and directories..."
node -e '
  const fs = require("fs");
  const path = require("path");
  const games = JSON.parse(fs.readFileSync("games.json", "utf8"));
  const registeredDirs = new Set();

  for (const g of games) {
    if (!fs.existsSync(g.path)) {
      throw new Error(`Registered game path does not exist: ${g.path}`);
    }
    const dir = path.dirname(g.path);
    registeredDirs.add(path.basename(dir));

    if (!fs.existsSync(path.join(dir, "README.md"))) {
      throw new Error(`Missing README.md in ${dir}`);
    }

    const html = fs.readFileSync(g.path, "utf8");
    if (!html.includes("index.html")) {
      throw new Error(`Missing Hub back-link (index.html) in ${g.path}`);
    }

    for (const m of html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"/g)) {
      const ref = m[1].split("?")[0].split("#")[0];
      if (!ref || ref.startsWith("http://") || ref.startsWith("https://") || ref.startsWith("data:")) continue;
      const assetPath = path.resolve(dir, ref);
      if (!fs.existsSync(assetPath)) {
        throw new Error(`Missing asset referenced in ${g.path}: ${m[1]}`);
      }
    }
  }

  for (const entry of fs.readdirSync("games", { withFileTypes: true })) {
    if (entry.isDirectory() && !registeredDirs.has(entry.name)) {
      throw new Error(`Unregistered game directory in games/: ${entry.name}`);
    }
  }
  console.log(`  ✓ All ${games.length} games verified (HTML, assets, back-link, README, registration).`);
'

# 4. Check Common CSS, Hub HTML/JS & KaTeX Vendor Assets
echo "[4/4] Verifying platform shell and vendor assets..."
for asset in index.html css/common.css css/hub.css js/hub.js shared/katex-kit.js shared/vendor/katex/katex.min.js shared/vendor/katex/katex.min.css; do
  test -f "$asset" || { echo "Missing required asset: $asset"; exit 1; }
done
echo "  ✓ Platform shell and KaTeX vendor assets verified."

echo "=== [MATH ARCADE QUALITY GATE] ALL CHECKS PASSED (100% GREEN) ==="
exit 0
