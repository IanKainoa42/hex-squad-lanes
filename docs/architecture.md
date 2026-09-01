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

- Everything recursively under `app/www/` is the canonical Capacitor payload,
  including `build-info.js`, `peerjs.min.js`, `js/`, `img/`, and every `sfx/`
  subtree.
- `npm --prefix app run artifacts:sync` is the authority that generates the
  root HTML mirrors plus root `build-info.js`, `peerjs.min.js`, and `js/**`.
  The current generated module set is `js/objective-ledger.js`,
  `js/storage.js`, and `js/gl-renderer.js`; future canonical `app/www/js/**`
  files join that generated set automatically.
- Root `img/home-bg.jpg` mirrors the canonical image used by the root HTML;
  the complete sound tree remains under canonical `app/www/sfx/`.
- The live web deployment must carry the complete runtime set at the same
  package-relative paths: `lanes/index.html`, `lanes/build-info.js`,
  `lanes/peerjs.min.js`, `lanes/js/**`, `lanes/img/**`, and `lanes/sfx/**`.
  HTML without every companion is an incomplete deployment.

`app/assets/` supplies iOS icon and splash source artwork. `app/package.json`
and `app/capacitor.config.json` define Capacitor tooling and app metadata.

## Web deployment

`cascadeian` (`IanKainoa42/cascadeian`) is the live GitHub Pages repository.
It serves the browser build at
`https://iankainoa42.github.io/cascadeian/lanes/`; `WEB_PLAY_URL` points there.
Publishing starts by regenerating the root deployment artifacts. Then copy the
entire generated runtime set and the canonical asset trees into the
`cascadeian/lanes/` directory, preserving their package-relative paths. In the
commands below, set `HSL_WEB_ROOT` to that directory in a local `cascadeian`
checkout:

Set `HSL_WEB_BUILD` to the TestFlight build number this publish accompanies —
the Xcode Cloud run number for the commit being published, not necessarily what
tracked `build-info.js` says. `BUILD_ID` is how two players discover they are on
different builds, and the native side is stamped with the real number by
`ci_post_clone.sh`, so a web build left on a stale tracked constant would warn
two peers running identical code. Catalyst has no WebRTC and hands its players
to this build, so web-versus-native is the common multiplayer pairing, and a
warning that cries wolf there is how the real one gets ignored.

```sh
npm --prefix app run artifacts:sync
cp lanes.html "$HSL_WEB_ROOT/index.html"
cp peerjs.min.js "$HSL_WEB_ROOT/"
printf 'globalThis.HSL_BUILD_NUMBER = %s;\n' "$HSL_WEB_BUILD" > "$HSL_WEB_ROOT/build-info.js"
rsync -a --delete --exclude '.hsl-generated-artifacts' js/ "$HSL_WEB_ROOT/js/"
rsync -a --delete app/www/img/ "$HSL_WEB_ROOT/img/"
rsync -a --delete app/www/sfx/ "$HSL_WEB_ROOT/sfx/"

cmp lanes.html "$HSL_WEB_ROOT/index.html"
grep -qx "globalThis.HSL_BUILD_NUMBER = $HSL_WEB_BUILD;" "$HSL_WEB_ROOT/build-info.js"
cmp peerjs.min.js "$HSL_WEB_ROOT/peerjs.min.js"
diff -qr app/www/js "$HSL_WEB_ROOT/js"
diff -qr app/www/img "$HSL_WEB_ROOT/img"
diff -qr app/www/sfx "$HSL_WEB_ROOT/sfx"
```

Commit and push the `cascadeian` repository only after every comparison is
clean. After Pages deploys, verify every published file—not only HTML—against
that committed deployment tree:

```sh
(
  cd "$HSL_WEB_ROOT"
  find . -type f -print0 | while IFS= read -r -d '' file; do
    curl -fsSL "https://iankainoa42.github.io/cascadeian/lanes/${file#./}" | cmp - "$file"
  done
)
```

Every fastlane lane must be invoked with `LC_ALL=en_US.UTF-8 LANG=en_US.UTF-8`; Ruby fixes its default external encoding at startup, so non-ASCII metadata raises `invalid byte sequence in US-ASCII` under the default locale.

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

Tracked `app/fastlane/Fastfile`, `Appfile`, and `release_support.rb` are the
release authority. The post-sync configurator installs byte-identical copies
under ignored `app/ios/App/fastlane/`; never treat edits to those generated
copies as source. Check the generated files and App Store Connect state before
invoking a lane.

Tracked `app/www/build-info.js` is the canonical positive integer build number.
The inline game reads it as `BUILD_ID`; the configurator applies it to both
generated `CURRENT_PROJECT_VERSION` settings and `CFBundleVersion`. After
checking the provider's actual maximum, change it with:

```sh
cd app && npm run release:set -- <new-build>
```

The setter updates tracked artifacts and rolls back canonical, mirrored, and
generated release files when configuration or validation fails.

## Verification tiers

There is no bundler or linter. Automated browser regressions use the pinned
Playwright dependency in `app/package.json` through `tools/lib/browser-harness.js`.
The harness starts an ephemeral local server unless `HSL_URL` is explicitly set:

```sh
cd app
npm run test:unit       # harness and artifact utility tests
npm run test:smoke      # six focused browser regressions
npm run test:full       # smoke suite plus objective-mode and ring-collapse completion
npm run check           # artifact check, unit tests, smoke suite
npm run release:check   # build identity, mirrors, and available native payloads
```

Failure screenshots are retained under the ignored `artifacts/tests/` path.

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

`release:check` recursively compares every canonical `app/www` file with an
available generated public tree. For explicit fixtures or release automation,
pass `--public-dir <path>` and/or `--archive-path <xcarchive>` after `--` when
using npm. The only permitted noncanonical public files are Capacitor's exact
generated `cordova.js` and `cordova_plugins.js`; missing, changed, or any other
unexpected files fail. Archive validation accepts only
`Products/Applications/Hex Squad Tactics.app/public`—retired `App.app` and
`Hex Squad Lanes.app` names are not release products.

## Shipping boundary

The default is local verification, explicit-path commit, and push. TestFlight
upload is local-only and requires an explicit per-instance `ship_upload`
request; do not automatically upload while accumulating changes. App Store
submission is always a separate explicit action.

When an explicitly authorized TestFlight upload occurs, publish the matching
`lanes.html` web build to `cascadeian` and verify the live checksum. Build
number changes require checking the real App Store Connect maximum first and
updating canonical `app/www/build-info.js` through `release:set` so the runtime
`BUILD_ID` and generated Xcode fields remain aligned, as described in the
durable release safeguards in `AGENTS.md` and `CLAUDE.md`.
