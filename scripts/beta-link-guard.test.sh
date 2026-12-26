#!/bin/sh
# Tests for scripts/beta-link-guard.sh (stavewise#1149): a built site that
# still carries the placeholder beta link fails the deploy; a real link, no
# TestFlight link at all, pass; a missing directory fails.
set -u

DIR=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
GUARD="$DIR/beta-link-guard.sh"

FAILED=0
PASSED=0
fail() { echo "FAIL: $*" >&2; FAILED=$((FAILED + 1)); }
pass() { echo "ok:   $*"; PASSED=$((PASSED + 1)); }

TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT INT TERM

# Runs the guard on the given directory and prints its stderr followed by a
# line "exit=<status>".
run_guard() {
  err=$(sh "$GUARD" "$1" 2>&1 >/dev/null)
  status=$?
  printf '%s\nexit=%s\n' "$err" "$status"
}

mkdir -p "$TMP/placeholder/de/beta"
printf '<a href="https://testflight.apple.com/join/PLATZHALTER">Beta</a>\n' \
  > "$TMP/placeholder/de/beta/index.html"
result=$(run_guard "$TMP/placeholder")
case "$result" in *"exit=1"*) pass "placeholder -> exit 1" ;; *) fail "placeholder: exit not 1: '$result'" ;; esac
case "$result" in *"de/beta/index.html"*) pass "placeholder -> message names the file" ;; *) fail "placeholder: file not named: '$result'" ;; esac

mkdir -p "$TMP/real/de/beta"
printf '<a href="https://testflight.apple.com/join/AbCd1234">Beta</a>\n' \
  > "$TMP/real/de/beta/index.html"
result=$(run_guard "$TMP/real")
case "$result" in *"exit=0"*) pass "real link -> exit 0" ;; *) fail "real link: exit not 0: '$result'" ;; esac

mkdir -p "$TMP/none/de"
printf '<a href="https://play.google.com/store/apps/details?id=app.stavewise">Play</a>\n' \
  > "$TMP/none/de/index.html"
result=$(run_guard "$TMP/none")
case "$result" in *"exit=0"*) pass "no TestFlight link -> exit 0" ;; *) fail "no TestFlight link: exit not 0: '$result'" ;; esac

result=$(run_guard "$TMP/missing")
case "$result" in *"exit=1"*) pass "missing directory -> exit 1" ;; *) fail "missing directory: exit not 1: '$result'" ;; esac

echo "beta-link-guard: $PASSED passed, $FAILED failed"
[ "$FAILED" -eq 0 ]
