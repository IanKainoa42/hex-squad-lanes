# Hex Squad Lanes repository architecture

This document is the current authority for repository topology, mirrors,
deployment, generated iOS files, test entry points, and shipping boundaries.
`AGENTS.md` and `CLAUDE.md` retain durable gameplay, safety, performance, and
contribution rules; they link here instead of duplicating volatile topology.

## Source and mirrors

`app/www/index.html` is the canonical game source. It is a single vanilla
HTML/CSS/JavaScript document that Capacitor packages as the iOS app.

The App Store trio is:

- `app/www/index.html` — Capacitor input and canonical source.
- `index.html` — root mirror.
- `cascade-lanes.html` — root mirror.

All three must remain byte-identical. An App change is not complete until the
trio matches.

`lanes.html` is the current browser build, not an archival snapshot. It must
otherwise match the trio. Its one intentional difference is the Pro gate:
the trio has `function isPro(){return PRO;}`, while the web build has
`function isPro(){return true;}` so web play remains open. Review the
zero-context diff after syncing rather than relying on a line number:

```sh
git diff --no-index --unified=0 app/www/index.html lanes.html
```

The static modules and assets follow the same package-relative layout:

- `app/www/peerjs.min.js`, `app/www/img/`, and `app/www/sfx/` are the
  Capacitor payload.
- Root `peerjs.min.js` and `img/home-bg.jpg` mirror the files needed by the
  root HTML snapshots.
- The live web deployment carries its own `lanes/index.html`, `lanes/peerjs.min.js`,
  `lanes/img/`, and `lanes/sfx/` copies. When publishing a changed web build,
  update the required companion assets/modules as well as `lanes/index.html`.

`app/assets/` supplies iOS icon and splash source artwork. `app/package.json`
and `app/capacitor.config.json` define Capacitor tooling and app metadata.

## Web deployment

`cascadeian` (`IanKainoa42/cascadeian`) is the live GitHub Pages repository.
It serves the browser build at
`https://iankainoa42.github.io/cascadeian/lanes/`; `WEB_PLAY_URL` points there.
Publishing means copying this repository's `lanes.html` to
`cascadeian/lanes/index.html`, committing and pushing that repository, then
checking the live response checksum against local `lanes.html`.

```sh
curl -fsSL https://iankainoa42.github.io/cascadeian/lanes/ | shasum -a 256
shasum -a 256 lanes.html
```

The configured `cascadelanes` remote is a non-serving legacy remote. It is
not the web deployment target. Do not remove it or rewrite historical records
because of that status.

`netlify.toml` also maps `/lanes` to this repository's `lanes.html`; that is a
separate route and is not evidence that the browser build was published to the
live Pages site.

## Generated iOS project and local development

`app/ios/` and `app/node_modules/` are ignored, generated directories. Do not
edit them as source. Regenerate the iOS project through Capacitor and the
tracked post-sync reconstruction script:

```sh
cd app && npm install
cd app && npm run ios:sync
cd app && npm run ios:open
cd app && npm run ios:assets
```

`app/scripts/configure-ios-project.mjs` runs after `ios:sync` and restores the
generated Xcode target, scheme, and product name `Hex Squad Tactics`, while
preserving the installed display name `Hex Squad`. The generated project uses
Swift Package Manager, not CocoaPods; there is no `.xcworkspace`.

The ignored iOS tree contains the Fastlane release lane at
`app/ios/App/fastlane/Fastfile`. It is an operational dependency, not tracked
source. Check the actual generated files and App Store Connect state before
changing build numbers or invoking it.

## Verification tiers

There is no package-managed test command, linter, or bundler. Automated
focused browser regressions do exist: the six `tools/test-*.js` scripts use
Playwright against a running local page. Start a server on the port the scripts
expect, then run the focused tests relevant to the change (or all six):

```sh
python3 -m http.server 8765
HSL_URL=http://127.0.0.1:8765/app/www/index.html node tools/test-ring-collapse.js
HSL_URL=http://127.0.0.1:8765/app/www/index.html node tools/test-manual-aim-notice.js
HSL_URL=http://127.0.0.1:8765/app/www/index.html node tools/test-shape-sheet-ports.js
HSL_URL=http://127.0.0.1:8765/app/www/index.html node tools/test-teleport-arrival.js
HSL_URL=http://127.0.0.1:8765/app/www/index.html node tools/test-turn-simultaneous.js
HSL_URL=http://127.0.0.1:8765/app/www/index.html node tools/test-zomboids-free.js
```

Use the appropriate verification tier:

1. For ordinary gameplay work, run the relevant focused browser regression and
   manually smoke test the canonical page: start a match, move, fire, and
   enter regroup. Networking changes also need a host and joiner-tab check.
2. For Capacitor-facing changes, run `npm run ios:sync` and launch from Xcode
   on a simulator or device. A simulator proves only the local build.
3. For a release candidate, use the generated project and its Fastlane lane
   only when `ship_upload` is explicitly requested. Verify the archived app
   payload and App Store Connect state, and state clearly whether validation is
   local-only or available through TestFlight.

## Shipping boundary

The default is local verification, explicit-path commit, and push. TestFlight
upload is local-only and requires an explicit per-instance `ship_upload`
request; do not automatically upload while accumulating changes. App Store
submission is always a separate explicit action.

When an explicitly authorized TestFlight upload occurs, publish the matching
`lanes.html` web build to `cascadeian` and verify the live checksum. Build
number changes require checking the real App Store Connect maximum first and
keeping the generated Xcode version fields and the canonical HTML `BUILD_ID`
aligned, as described in the durable release safeguards in `AGENTS.md` and
`CLAUDE.md`.
