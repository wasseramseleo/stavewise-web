#!/bin/sh
# Beta link guard for .github/workflows/deploy.yml (stavewise#1149, spec 46
# "Adresse des Beta-Links", point "Sperre im Deploy"): until the open beta
# starts, testFlightUrl in src/site.ts is a placeholder. A deploy with that
# placeholder would put a dead button live, so this script fails when the
# built site still contains it.
#
# Usage: sh scripts/beta-link-guard.sh [dist directory], default dist.
# Exits 1 and names the affected files on stderr when the placeholder occurs
# in any file below the directory, exits 1 when the directory is missing,
# otherwise 0.
set -u

PLACEHOLDER=testflight.apple.com/join/PLATZHALTER
dist=${1:-dist}

if [ ! -d "$dist" ]; then
  echo "Deploy abgebrochen: Verzeichnis $dist fehlt" >&2
  exit 1
fi

files=$(grep -rlF -- "$PLACEHOLDER" "$dist" | sort)
if [ -n "$files" ]; then
  {
    echo "Deploy abgebrochen: Der Beta-Link ist noch der Platzhalter"
    printf '%s\n' "$files"
  } >&2
  exit 1
fi
exit 0
