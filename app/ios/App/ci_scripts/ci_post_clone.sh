#!/bin/sh
# Xcode Cloud: stage everything the committed project expects but git doesn't carry.
# 1. node_modules — CapApp-SPM/Package.swift references @revenuecat/purchases-capacitor
#    as a LOCAL PATH package inside app/node_modules, so SPM resolution dies without it.
# 2. App/public — gitignored byte mirror of app/www.
# 3. public/build-info.js — stamped with the number THIS build will actually carry.
set -e
cd "$CI_PRIMARY_REPOSITORY_PATH"

command -v node >/dev/null 2>&1 || brew install node
node --version
npm --version

cd app
npm ci
cd ..

rm -rf app/ios/App/App/public
cp -R app/www app/ios/App/App/public
echo "staged: node_modules + public/ ($(du -sh app/ios/App/App/public | cut -f1))"

# BUILD_ID is the only thing that lets two players discover they are on different builds, and
# tracked build-info.js cannot hold that truth here: Xcode Cloud numbers each build from its own
# run counter and starts a run on EVERY push, so any push that isn't a deliberate bump ships a
# build whose CFBundleVersion has moved while the in-page constant has not. That is worse than no
# number -- it tells two genuinely different builds they match. Confirmed 2026-08-30: builds 324
# and 325 both reported 323, then 328 and 329 both reported 328 one push later. Stamping here
# takes the number from the thing that mints it, so it cannot drift no matter who pushes.
# Names only in the log, never values -- CI_ carries secrets.
echo "CI env keys: $(env | sed -n 's/^\(CI_[A-Z0-9_]*\)=.*/\1/p' | sort | tr '\n' ' ')"
# Leading zeros would be written verbatim and read back as a legacy OCTAL literal (0330 is
# 216), so strip them rather than trust the minter's formatting.
STAMP=$(printf '%s' "${CI_BUILD_NUMBER:-}" | sed 's/^0*//')
case "$STAMP" in
  ''|*[!0-9]*)
    # Never write a number we cannot trust: an empty global makes BUILD_ID undefined, which
    # mismatches EVERY peer instead of none. Fall back to the tracked value and say so loudly.
    echo "WARNING: CI_BUILD_NUMBER absent or non-numeric ('$STAMP') -- shipping tracked build-info.js at $(cat app/www/build-info.js)"
    ;;
  *)
    printf 'globalThis.HSL_BUILD_NUMBER = %s;\n' "$STAMP" > app/ios/App/App/public/build-info.js
    echo "stamped BUILD_ID = $STAMP (tracked file said $(sed -n 's/.*= *\([0-9]*\).*/\1/p' app/www/build-info.js))"
    ;;
esac
