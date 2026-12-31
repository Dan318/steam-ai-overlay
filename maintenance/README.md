# Compatibility checks

From the repository root, install with npm ci. Set STEAMUI to the local steamui directory in PowerShell.

    $env:STEAMUI = 'C:\Program Files (x86)\Steam\steamui'
    node maintenance/check.mjs
    node maintenance/check.mjs candidate
    npm test
    npm run build

The local checker discovers the chunk, identifies toolbar, single browser and pin functions, checks CSS and parses the transformed JS without running it. Candidate mode writes candidate.lua only. Review the diff against backend/main.lua, update fixtures, CSS, version and hash checks, and test in a game before releasing. If the signatures become ambiguous the generator stops. Do not commit the generated candidate verbatim as it includes a Steam source fragment. Keep a minimal regex in the reviewed patch.

CI checks public SteamTracking signatures daily and on relevant pushes. It never loads Steam profiles or executes downloaded Steam JS. A failure can also indicate a network problem. A passing check cannot guarantee runtime compatibility. Test artifacts are unsigned and expire after seven days. Only install reviewed releases.

## Local builds

The checker and tests share the reviewed SHA-256 values in `maintenance/bundles.mjs`. Steam 11.36.18.21 passes the same static checks as 11.34.72.15. The adapter is unchanged. Review new digests individually and keep the unknown-build guard. Confirm opening, pinning and opacity in a game before claiming runtime support with Millennium 3.10.0.
