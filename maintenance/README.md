# Compatibility checks

From the repository root, install with npm ci. Set STEAMUI to the local steamui directory in PowerShell.

    $env:STEAMUI = 'C:\Program Files (x86)\Steam\steamui'
    node maintenance/check.mjs
    node maintenance/check.mjs candidate
    npm test
    npm run build

The local checker discovers the chunk, identifies toolbar, single browser and pin functions, checks CSS and parses the transformed JS without running it. Candidate mode writes candidate.lua only. Review the diff against backend/main.lua, update fixtures, CSS, version and hash checks, and test in a game before releasing. If the signatures become ambiguous the generator stops. Do not commit the generated candidate verbatim as it includes a Steam source fragment. Keep a minimal regex in the reviewed patch.

CI checks public SteamTracking signatures daily and on relevant pushes. It never loads Steam profiles or executes downloaded Steam JS. A failure can also indicate a network problem. A passing check cannot guarantee runtime compatibility. Test artifacts are unsigned and expire after seven days. Only install reviewed releases.
