#!/bin/sh
# Xcode Cloud: stage the web payload into the app bundle source.
# app/ios/App/App/public is gitignored (byte mirror of app/www); rebuild it here.
set -e
cd "$CI_PRIMARY_REPOSITORY_PATH"
rm -rf app/ios/App/App/public
cp -R app/www app/ios/App/App/public
echo "public/ staged from app/www ($(du -sh app/ios/App/App/public | cut -f1))"
