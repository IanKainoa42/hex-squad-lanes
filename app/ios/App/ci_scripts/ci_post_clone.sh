#!/bin/sh
# Xcode Cloud: stage everything the committed project expects but git doesn't carry.
# 1. node_modules — CapApp-SPM/Package.swift references @revenuecat/purchases-capacitor
#    as a LOCAL PATH package inside app/node_modules, so SPM resolution dies without it.
# 2. App/public — gitignored byte mirror of app/www.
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
