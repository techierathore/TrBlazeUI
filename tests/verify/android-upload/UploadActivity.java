package test.trblaze.upload;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.view.MotionEvent;
import android.os.SystemClock;
import android.webkit.*;
import java.util.Arrays;

/** Load only the local demo; forward WebView's unmodified accept tokens to DocumentsUI. */
public class UploadActivity extends Activity {
    private ValueCallback<Uri[]> objSelection;
    private WebView objView;

    @Override protected void onCreate(Bundle aState) {
        super.onCreate(aState);
        WebView vView = new WebView(this);
        objView = vView;
        setContentView(vView);
        vView.getSettings().setJavaScriptEnabled(true);
        vView.getSettings().setDomStorageEnabled(true);
        vView.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView aView, WebResourceRequest aRequest) {
                return "127.0.0.1".equals(aRequest.getUrl().getHost()) ? null :
                    new WebResourceResponse("text/plain", "UTF-8", null);
            }
        });
        vView.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView aView, ValueCallback<Uri[]> aSelection,
                    FileChooserParams aParams) {
                objSelection = aSelection;
                Log.i("Upload123", Arrays.toString(aParams.getAcceptTypes()));
                Intent vIntent = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES, aParams.getAcceptTypes());
                vIntent.putExtra(android.provider.DocumentsContract.EXTRA_INITIAL_URI,
                    Uri.parse("content://com.android.externalstorage.documents/document/primary%3ADownload"));
                startActivityForResult(vIntent, 1);
                return true;
            }
        });
        vView.loadUrl("http://127.0.0.1:" + getIntent().getIntExtra("port", 0)
            + "/components/file-upload#plan-upload");
    }

    // The transparent file input is omitted from some WebView accessibility trees.
    // Dispatch to this view only, at the centre of the identified demo input.
    void openPicker() {
        objView.evaluateJavascript("(() => {const e=document.getElementById('plan-upload');" +
            "if(!e || document.readyState!=='complete')return null; const r=e.getBoundingClientRect();" +
            "return [(r.left+r.width/2)*devicePixelRatio,(r.top+r.height/2)*devicePixelRatio]})()", aPoint -> {
                if ("null".equals(aPoint)) {
                    if (!isFinishing()) objView.postDelayed(this::openPicker, 250);
                    return;
                }
                String[] vParts = aPoint.substring(1, aPoint.length()-1).split(",");
                long vTime = SystemClock.uptimeMillis();
                for (int vAction : new int[]{MotionEvent.ACTION_DOWN, MotionEvent.ACTION_UP}) {
                    MotionEvent vEvent = MotionEvent.obtain(vTime, vTime, vAction,
                        Float.parseFloat(vParts[0]), Float.parseFloat(vParts[1]), 0);
                    objView.dispatchTouchEvent(vEvent);
                    vEvent.recycle();
                }
            });
    }

    void checkSelection(String aFile, Runnable aComplete) {
        String vScript = "document.querySelector('[data-testid=import-plan]')?.innerText.includes("
            + org.json.JSONObject.quote(aFile) + ")";
        objView.evaluateJavascript(vScript, aValue -> {
            if ("true".equals(aValue)) aComplete.run();
            else if (!isFinishing()) objView.postDelayed(() -> checkSelection(aFile, aComplete), 200);
        });
    }

    @Override protected void onActivityResult(int aCode, int aResult, Intent aData) {
        super.onActivityResult(aCode, aResult, aData);
        objSelection.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(aResult, aData));
    }
}
