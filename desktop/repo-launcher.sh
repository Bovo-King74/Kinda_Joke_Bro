#!/bin/bash
set -euo pipefail
umask 077
resources=$(cd "$(dirname "$0")" && pwd)
digest=$(cat "$resources/game.sha256")
cache=$(/usr/bin/getconf DARWIN_USER_CACHE_DIR)/it.kjb.oikia
mkdir -p "$cache"
entry="$cache/$digest"
app='Kinda Joke Bro.app'
if [[ ! -x "$entry/$app/Contents/MacOS/Kinda Joke Bro" ]]; then
    stage=$(mktemp -d "$cache/.extract.XXXXXXXX")
    trap 'rm -rf "$stage"' EXIT
    cat "$resources"/game.part-* > "$stage/game.zip"
    actual=$(/usr/bin/shasum -a 256 "$stage/game.zip")
    [[ "${actual%% *}" == "$digest" ]]
    /usr/bin/ditto -x -k "$stage/game.zip" "$stage"
    /usr/bin/codesign --verify --deep --strict "$stage/$app"
    rm "$stage/game.zip"
    # Concurrent launches may both extract. Publish only one complete directory.
    if /bin/ln -sh "$stage" "$entry" 2>/dev/null; then
        trap - EXIT
    else
        [[ -x "$entry/$app/Contents/MacOS/Kinda Joke Bro" ]]
        rm -rf "$stage"
        trap - EXIT
    fi
fi
exec "$entry/$app/Contents/MacOS/Kinda Joke Bro" "$@"
