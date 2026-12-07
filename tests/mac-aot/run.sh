#!/bin/bash
# The Mac check for Chatur TR-030 (REQ-UI-092): a Mac Catalyst app built -c Release, Mono AOT,
# no interpreter, must draw its icons.
#
#   bash tests/mac-aot/run.sh                 build this repository's source, run the usual scenarios
#   bash tests/mac-aot/run.sh --scenario all  run one scenario only
#
# Exit 0: every scenario drew what it should (read from the page itself and from the app's log).
# Exit 1: a scenario did not draw. Exit 2: the build failed.
#
# What TR-030 was (found 29 Nov 2026): not the icons. An app's start-up read through Dapper needs
# to make code at run time, a precompiled app without an interpreter cannot, and Blazor's web
# view drops the first screen without logging the exception. The two runs that show it:
#
#   bash tests/mac-aot/run.sh --scenario data-tuple
#       STALL, exit 1: 6 x System.PlatformNotSupportedException: PlatformNotSupported_ReflectionEmit
#   bash tests/mac-aot/run.sh --tag aot-interp-none --mtouch-interp "-all" --scenario data-tuple
#       PASS: <MtouchInterpreter>-all</MtouchInterpreter> is the setting an app needs
#
# The library scenarios (button-lucide, bar, all, router, ...) draw on the library as it was
# before 29 Nov as well: the library never held the fault, so this check cannot fail on it.
#
# It opens a real window, behind the others. Do not run it while the screen must stay untouched.
#
# Options, used to narrow the fault:
#   --src DIR          library source to build against (default: this repository's src/)
#   --package VER      take Components, Primitives and Lucide from that released package instead
#   --tag NAME         name of this build's output folder (default: "current")
#   --link MODE        None (default, as Chatur builds) | SdkOnly | Full
#   --interpreter V    UseInterpreter value (default: not set, so full AOT)
#   --mtouch-interp V  MtouchInterpreter value, e.g. "TrBlazeUI.Icons.Lucide" or "-all,MacAot"
#   --prop K=V         one more MSBuild property (may repeat)
#   --scenario NAME    one of the cases in app/Components/Main.razor, e.g. button-lucide, all, bar
#   --locale ID        region the app runs in, e.g. en_US (default: this Mac's own, e.g. en_IN)
#   --wait SECONDS     how long to wait for the page (default 40)
#   --no-build         run the build that is already there
#   --demos            sweep the library's demo pages instead: one launch per page, each must
#                      appear and throw nothing (about 4 seconds a page)
#
# Everything it writes stays under tests/mac-aot/bin and tests/mac-aot/obj. The app opens behind
# the other windows (open -g) and only the process this script started is closed, by its id.
# The script never touches the mouse, the keyboard or the screen.

set -u

vHere="$(cd "$(dirname "$0")" && pwd)"
vSrc=""
vTag="current"
vLink="None"
vInterpreter=""
vMtouchInterpreter=""
vScenarios=""
vWait=40
vBuild=1
vExtraProps=()
vLocale=""
vDemos=0

while [ $# -gt 0 ]; do
    case "$1" in
        --src) vSrc="$(cd "$2" && pwd)"; shift 2 ;;
        --package) vExtraProps+=("-p:MacAotPackage=$2"); shift 2 ;;
        --tag) vTag="$2"; shift 2 ;;
        --link) vLink="$2"; shift 2 ;;
        --interpreter) vInterpreter="$2"; shift 2 ;;
        --mtouch-interp) vMtouchInterpreter="$2"; shift 2 ;;
        --prop) vExtraProps+=("-p:$2"); shift 2 ;;
        --scenario) vScenarios="$vScenarios $2"; shift 2 ;;
        --locale) vLocale="$2"; shift 2 ;;
        --wait) vWait="$2"; shift 2 ;;
        --no-build) vBuild=0; shift ;;
        --demos) vDemos=1; shift ;;
        *) echo "unknown option: $1" >&2; exit 2 ;;
    esac
done

if [ "$(uname -s)" != "Darwin" ]; then
    echo "tests/mac-aot/run.sh runs on a Mac only (Mac Catalyst, Xcode)." >&2
    exit 2
fi

if [ "$vDemos" = "1" ]; then
    vExtraProps+=("-p:MacAotDemos=true")
    [ "$vTag" = "current" ] && vTag="demos"
    if [ -z "$vScenarios" ]; then
        # Every page route of the demo that takes no parameter.
        vScenarios="$(grep -rhoE '^@page "[^"{]+"' "$vHere/../../demos/TrBlazeUI.Demo.Shared" | sed -e 's/^@page "//' -e 's/"$//' -e 's/^/demo:/' | sort -u | tr '\n' ' ')"
    fi
fi
[ -z "$vScenarios" ] && vScenarios="button-lucide bar all"

# Keep the Mac awake for as long as this script runs.
caffeinate -i -w $$ &

# Nothing outside this folder: temporary files, NuGet downloads and the app's own home.
# Packages already in the user's cache are read from there, never written.
mkdir -p "$vHere/obj/tmp" "$vHere/obj/nuget" "$vHere/bin/home"
export TMPDIR="$vHere/obj/tmp/"
export NUGET_PACKAGES="$vHere/obj/nuget"
export NUGET_FALLBACK_PACKAGES="$HOME/.nuget/packages"
export NUGET_HTTP_CACHE_PATH="$vHere/obj/nuget-http"
export NUGET_SCRATCH="$vHere/obj/nuget-scratch"
export NUGET_PLUGINS_CACHE_PATH="$vHere/obj/nuget-plugins"
export DOTNET_CLI_TELEMETRY_OPTOUT=1
export DOTNET_NOLOGO=1
export DOTNET_SKIP_FIRST_TIME_EXPERIENCE=1
export MSBUILDDISABLENODEREUSE=1

vOut="$vHere/bin/MacAot/$vTag"
vBuildLog="$vHere/obj/build-$vTag.log"

if [ "$vBuild" = "1" ]; then
    vProps=("-p:ArtifactsPath=$vHere" "-p:ArtifactsPivots=$vTag" "-p:CI=true" "-p:MacAotLink=$vLink")
    [ -n "$vSrc" ] && vProps+=("-p:MacAotSrc=$vSrc")
    [ -n "$vInterpreter" ] && vProps+=("-p:MacAotInterpreter=$vInterpreter")
    [ -n "$vMtouchInterpreter" ] && vProps+=("-p:MacAotMtouchInterpreter=${vMtouchInterpreter//,/%2C}")
    [ ${#vExtraProps[@]} -gt 0 ] && vProps+=("${vExtraProps[@]}")

    # The app is always built from nothing: an incremental build can leave a precompiled image
    # that no longer matches its assembly, and the app then stops while loading it.
    rm -rf "$vOut" "$vHere/obj/MacAot/$vTag"

    echo "BUILD $vTag: Release, maccatalyst-arm64, link=$vLink, interpreter=${vInterpreter:-off}${vMtouchInterpreter:+ ($vMtouchInterpreter)}, source=${vSrc:-repository src}"
    if ! dotnet build "$vHere/app/MacAot.csproj" -c Release -nodeReuse:false --disable-build-servers \
        "${vProps[@]}" > "$vBuildLog" 2>&1; then
        echo "BUILD FAILED; see $vBuildLog"
        grep -E "error|rror :" "$vBuildLog" | head -20
        exit 2
    fi
    # The SDK also makes an empty "publish" tree beside bin and obj; nothing is kept outside those two.
    find "$vHere/publish" -type d -empty -delete 2>/dev/null
fi

vApp="$(find "$vOut" -maxdepth 2 -name 'MacAot.app' -type d 2>/dev/null | head -1)"
if [ -z "$vApp" ]; then
    echo "No MacAot.app under $vOut; build first."
    exit 2
fi
vExe="$vApp/Contents/MacOS/MacAot"

# The app runs with its own home folder (so it leaves nothing in the user's Library), which would
# also hide the user's region and language from it. They are handed over as arguments instead.
[ -z "$vLocale" ] && vLocale="$(defaults read -g AppleLocale 2>/dev/null || echo en_US)"
vLanguage="$(echo "$vLocale" | sed -e 's/@.*//' -e 's/_/-/')"

echo "APP $vTag: $(du -sm "$vApp" | cut -f1) MB"

vFailed=0
for vScenario in $vScenarios; do
    vName="$(echo "$vScenario" | tr '/:' '__')"
    vLog="$vOut/log-$vName.txt"
    rm -f "$vLog"

    vLaunchMs="$(perl -MTime::HiRes=time -e '@t=localtime; printf "%d", (($t[2]*60+$t[1])*60+$t[0])*1000 + (time()-int(time()))*1000')"
    open -g -n --env CFFIXED_USER_HOME="$vHere/bin/home" \
        --stdout "$vOut/stdout-$vName.txt" --stderr "$vOut/stderr-$vName.txt" "$vApp" --args --scenario "$vScenario" --log "$vLog" \
        -AppleLocale "$vLocale" -AppleLanguages "($vLanguage)"

    vPid=""
    vDrawn=0
    vSeconds=0
    while [ "$vSeconds" -lt "$vWait" ]; do
        sleep 1
        vSeconds=$((vSeconds + 1))
        [ -z "$vPid" ] && vPid="$(pgrep -f "^$vExe " | head -1)"
        # The page says so itself, once a second (wwwroot/index.html): it reached its last element
        # and every icon it should hold is there with its drawing inside.
        if [ -f "$vLog" ] && grep -q -E "^[0-9:.]+ PAGE [0-9]+ drawn=yes " "$vLog"; then
            vDrawn=1
            break
        fi
        # A demo page has no end marker of ours: it must appear, and then stay quiet for three
        # seconds while its components finish their first calls into the page.
        if [ "${vScenario#demo:}" != "$vScenario" ] && [ -f "$vLog" ] && grep -q -E "^[0-9:.]+ PAGE [0-9]+ drawn=no shown=yes " "$vLog"; then
            sleep 3
            if ! grep -q -E "FIRSTCHANCE|UNHANDLED|UNOBSERVED| PAGE [0-9]+ SCRIPT " "$vLog"; then
                vDrawn=1
            fi
            break
        fi
    done
    [ -z "$vPid" ] && vPid="$(pgrep -f "^$vExe " | head -1)"
    if [ -n "$vPid" ]; then
        kill "$vPid" 2>/dev/null
    else
        echo "      the app was not running when the wait ended: it never started or it stopped by itself"
    fi

    vFirstChance=0
    vLastRender="(none)"
    vLastPage="(the page reported nothing)"
    if [ -f "$vLog" ]; then
        vFirstChance="$(grep -c "FIRSTCHANCE" "$vLog")"
        vLastRender="$(grep "Rendering component" "$vLog" | tail -1)"
        vLastPage="$(grep " PAGE " "$vLog" | tail -1 | cut -c1-260)"
    fi

    # Milliseconds from the launch to the end of the first render, read from the app's log.
    vFirstRenderMs="-"
    if [ -f "$vLog" ]; then
        vStamp="$(grep -m1 "MACAOT first render" "$vLog" | cut -c1-12)"
        if [ -n "$vStamp" ]; then
            vFirstRenderMs="$(echo "$vStamp" | awk -F'[:.]' -v aStart="$vLaunchMs" '{ print (($1*60+$2)*60+$3)*1000+$4-aStart }')"
        fi
    fi

    if [ "$vDrawn" = "1" ]; then
        echo "PASS  $vTag/$vScenario ($vLocale) drew after ${vSeconds}s (pid $vPid)"
    else
        echo "STALL $vTag/$vScenario ($vLocale) did not draw in ${vWait}s (pid $vPid)"
        vFailed=1
    fi
    echo "      last render line: $vLastRender"
    echo "      page: $vLastPage"
    echo "      first render ${vFirstRenderMs} ms after launch; first-chance exceptions: $vFirstChance; log: $vLog"
    if [ "$vFirstChance" != "0" ]; then
        grep "FIRSTCHANCE" "$vLog" | sed -e 's/^[0-9:.]* FIRSTCHANCE //' | sort | uniq -c | head -5 | sed -e 's/^/      /' | cut -c1-240
    fi
done

exit $vFailed
