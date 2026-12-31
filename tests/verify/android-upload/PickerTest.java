package test.trblaze.upload;

import android.app.Instrumentation;
import android.content.Intent;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.accessibility.AccessibilityNodeInfo;

/** REQ-UI-123: click only identified nodes in this test app and Android's system picker. */
public class PickerTest extends Instrumentation {
    private Bundle objArgs;

    @Override public void onCreate(Bundle aArgs) {
        objArgs = aArgs;
        start();
    }

    @Override public void onStart() {
        Bundle vResults = new Bundle();
        try {
            getUiAutomation();
            UploadActivity vApp = (UploadActivity) startActivitySync(new Intent(getTargetContext(), UploadActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK)
                .putExtra("port", Integer.parseInt(objArgs.getString("port"))));
            String vFile = objArgs.getString("file");
            SystemClock.sleep(2500);
            vApp.runOnUiThread(vApp::openPicker);
            AccessibilityNodeInfo vChoice = find("documentsui", vFile);
            SystemClock.sleep(500);
            try (java.io.FileOutputStream vStream = getTargetContext().openFileOutput("picker.png", 0)) {
                getUiAutomation().takeScreenshot().compress(android.graphics.Bitmap.CompressFormat.PNG, 100, vStream);
            }
            vResults.putString("file", vFile + " enabled=" + vChoice.isEnabled());
            click(vChoice);
            java.util.concurrent.CountDownLatch vSelected = new java.util.concurrent.CountDownLatch(1);
            vApp.runOnUiThread(() -> vApp.checkSelection(vFile, vSelected::countDown));
            if (!vSelected.await(10, java.util.concurrent.TimeUnit.SECONDS))
                throw new IllegalStateException("File missing from demo: " + vFile);
            getUiAutomation().waitForIdle(500, 4000);
            try (java.io.FileOutputStream vStream = getTargetContext().openFileOutput("selected.png", 0)) {
                getUiAutomation().takeScreenshot().compress(android.graphics.Bitmap.CompressFormat.PNG, 100, vStream);
            }
            vResults.putString("selected", vFile);
            finish(-1, vResults);
        } catch (Exception vFailure) {
            vResults.putString("error", vFailure.toString());
            finish(0, vResults);
        }
    }

    private AccessibilityNodeInfo find(String aPackage, String aText) {
        long vDeadline = SystemClock.elapsedRealtime() + 20000;
        while (SystemClock.elapsedRealtime() < vDeadline) {
            SystemClock.sleep(250);
            AccessibilityNodeInfo vRoot = getUiAutomation().getRootInActiveWindow();
            if (vRoot == null || !vRoot.getPackageName().toString().endsWith(aPackage)) continue;
            for (AccessibilityNodeInfo vNode : vRoot.findAccessibilityNodeInfosByText(aText)) {
                if (aText.contentEquals(String.valueOf(vNode.getText())) ||
                    aText.contentEquals(String.valueOf(vNode.getContentDescription()))) return vNode;
            }
        }
        throw new IllegalStateException("Missing " + aText + " in " + aPackage);
    }

    private void click(AccessibilityNodeInfo aNode) {
        while (aNode != null && aNode.isEnabled()) {
            if (aNode.isClickable() && aNode.performAction(AccessibilityNodeInfo.ACTION_CLICK)) return;
            aNode = aNode.getParent();
        }
        throw new IllegalStateException("Choice disabled or not clickable");
    }
}
