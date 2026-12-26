package com.playertracker.tv;

import android.app.Activity;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.view.View;
import android.view.WindowManager;
import android.webkit.ValueCallback;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Player Tracker TV: shows the TV page of the website full screen, keeps the TV awake, and tries again by itself when the internet is out. */
public class Main extends Activity {
  static final String HOST = "kheanandclean.com", PAGE = "https://" + HOST + "/inHouseEstimator/tv-app";
  static final String WAITING = "<body style='margin:0;height:100vh;display:flex;align-items:center;justify-content:center;background:#0b1220;color:#fff;font:4vh sans-serif;text-align:center'>"
      + "<div><b style='color:#E3B64A'>No internet right now</b><br><br>Check the TV's Wi-Fi. This keeps trying by itself.</div>";
  WebView web;
  boolean failed;
  final Handler later = new Handler();
  final Runnable retry = new Runnable() { public void run() { failed = false; web.loadUrl(PAGE); } };

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    web = new WebView(this);
    web.setBackgroundColor(0xff0b1220);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);   // remembers the casino
    s.setUseWideViewPort(true);
    s.setLoadWithOverviewMode(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {   // only this website opens in here
        Uri u = Uri.parse(url);
        return !("https".equals(u.getScheme()) && HOST.equals(u.getHost()));
      }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (!r.isForMainFrame() || failed) return;
        failed = true;
        v.loadDataWithBaseURL(null, WAITING, "text/html", "utf-8", null);
        later.postDelayed(retry, 10000);
      }
    });
    setContentView(web);
    web.requestFocus();
    web.loadUrl(PAGE);
  }

  @Override public void onWindowFocusChanged(boolean on) {
    super.onWindowFocusChanged(on);
    if (on) web.setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
  }

  /** Back: the page gets the first say (menu, erase a number); if it has nothing to do, the app closes. */
  @Override public void onBackPressed() {
    web.evaluateJavascript("!!(window.ptBack && window.ptBack())", new ValueCallback<String>() {
      public void onReceiveValue(String v) { if (!"true".equals(v)) finish(); }
    });
  }

  @Override protected void onDestroy() { later.removeCallbacks(retry); web.destroy(); super.onDestroy(); }
}
