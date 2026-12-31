#!/bin/bash
# In the build.sh output directory: bash run.sh adbPort serial demoPort evidenceDirectory label
set -eu
server=$1
serial=$2
run() { "$ANDROID_HOME/platform-tools/adb" -P "$server" -s "$serial" "$@"; }
[[ "$serial" == emulator-* && "$(run emu avd name | tr -d '\r' | head -1)" == Upload123 ]]
run install --no-incremental -r picker.apk
run reverse "tcp:$3" "tcp:$3"
echo '{}' > plan.json
zip -q plan.zip plan.json
for file in plan.json plan.zip; do
    run push "$file" /sdcard/Download/
    run shell am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d "file:///sdcard/Download/$file"
done
failed=0
for file in plan.json plan.zip; do
    run shell am instrument -w -e port "$3" -e file "$file" test.trblaze.upload/.PickerTest | tee result.txt
    if grep -Fq "file=$file enabled=" result.txt; then
        run exec-out run-as test.trblaze.upload cat files/picker.png > "$4/$file-$5.png"
    fi
    if grep -Fq "selected=$file" result.txt; then
        run exec-out run-as test.trblaze.upload cat files/selected.png > "$4/$file-selected-$5.png"
    else
        failed=1
    fi
done
run logcat -d -s Upload123:I | tail -2
exit "$failed"
