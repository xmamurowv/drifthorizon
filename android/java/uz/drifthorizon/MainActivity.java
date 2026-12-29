package uz.drifthorizon;

import android.app.Activity;
import android.content.*;
import android.net.Uri;
import android.net.wifi.WifiManager;
import android.os.*;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import org.json.*;

/** O'yin fayllari APK ichida; Wi-Fi dagi DriftHorizon serverlarini o'zi topadi. */
public class MainActivity extends Activity {
  static final String HOST = "appassets.androidplatform.net", HOME = "https://" + HOST + "/index.html";
  static final class Srv { JSONArray rooms; long t; }
  final Map<String, Srv> found = new ConcurrentHashMap<>();
  WebView web; ValueCallback<Uri[]> pick; WifiManager.MulticastLock lock; volatile DatagramSocket sock; volatile boolean on;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    WifiManager w = (WifiManager) getApplicationContext().getSystemService(WIFI_SERVICE);
    if (w != null) { lock = w.createMulticastLock("drifthorizon"); lock.setReferenceCounted(false); }
    open();
  }

  void open() {
    web = new WebView(this); web.setBackgroundColor(0xFF10182A); web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
    s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW); // do'stlar serveri: ws://
    s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100); s.setSupportZoom(false);
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl(); if (!HOST.equals(u.getHost())) return null;
        String p = u.getPath(); if (p == null || p.length() < 2) p = "/index.html"; p = p.substring(1);
        if (p.equals("lan")) return lan(u.getQueryParameter("h"));
        try { return new WebResourceResponse(mime(p), text(p) ? "utf-8" : null, 200, "OK", new HashMap<>(), getAssets().open("game/" + p)); }
        catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", new HashMap<>(), new ByteArrayInputStream(new byte[0])); }
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (!r.isForMainFrame() || HOST.equals(r.getUrl().getHost())) return false;
        String c = r.getUrl().getScheme(); if ("https".equals(c) || "http".equals(c)) try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (ActivityNotFoundException e) { }
        return true;
      }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { v.destroy(); open(); return true; }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
        if (pick != null) pick.onReceiveValue(null); pick = cb;
        Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("audio/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        try { startActivityForResult(i, 1); } catch (ActivityNotFoundException e) { pick.onReceiveValue(null); pick = null; }
        return true;
      }
    });
    web.addJavascriptInterface(new Object() { // foto rejimdagi rasmni Rasmlar/DriftHorizon ga saqlaydi
      @JavascriptInterface public boolean save(String name, String b64) { return photo(name, b64); }
    }, "DHApp");
    setContentView(web); web.loadUrl(HOME); full();
  }

  boolean photo(String name, String b64) {
    if (name == null || !name.matches("DriftHorizon-[0-9-]{1,30}\\.jpg") || b64 == null || b64.length() > 30000000) return false;
    try {
      byte[] d = Base64.decode(b64, Base64.DEFAULT); if (d.length < 3 || d[0] != (byte) 0xFF || d[1] != (byte) 0xD8) return false;
      if (Build.VERSION.SDK_INT < 29) { File f = new File(getExternalFilesDir(Environment.DIRECTORY_PICTURES), name); try (OutputStream o = new FileOutputStream(f)) { o.write(d); } return true; }
      ContentValues v = new ContentValues(); v.put(MediaStore.Images.Media.DISPLAY_NAME, name); v.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg"); v.put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/DriftHorizon");
      Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v); if (u == null) return false;
      try (OutputStream o = getContentResolver().openOutputStream(u)) { if (o == null) return false; o.write(d); } return true;
    } catch (IOException | RuntimeException e) { return false; }
  }

  static boolean text(String p) { return p.endsWith(".js") || p.endsWith(".css") || p.endsWith(".html") || p.endsWith(".txt"); }
  static String mime(String p) { return p.endsWith(".html") ? "text/html" : p.endsWith(".js") ? "text/javascript" : p.endsWith(".css") ? "text/css" : p.endsWith(".webp") ? "image/webp" : p.endsWith(".txt") ? "text/plain" : "application/octet-stream"; }

  @Override protected void onActivityResult(int q, int code, Intent d) {
    super.onActivityResult(q, code, d); if (q != 1 || pick == null) return;
    List<Uri> l = new ArrayList<>();
    if (code == RESULT_OK && d != null) { ClipData c = d.getClipData(); if (c != null) for (int i = 0; i < c.getItemCount(); i++) l.add(c.getItemAt(i).getUri()); else if (d.getData() != null) l.add(d.getData()); }
    pick.onReceiveValue(l.isEmpty() ? null : l.toArray(new Uri[0])); pick = null;
  }

  // --- Wi-Fi ---
  static boolean okHost(String h) { return h != null && h.matches("[A-Za-z0-9.-]{1,80}(:[0-9]{1,5})?"); }
  void ask(String h) { // serverdan xonalar ro'yxatini so'rash
    HttpURLConnection c = null;
    try {
      c = (HttpURLConnection) new URL("http://" + h + "/lan").openConnection(); c.setConnectTimeout(900); c.setReadTimeout(900); c.setInstanceFollowRedirects(false);
      if (c.getResponseCode() != 200) return;
      ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[8192]; int n; try (InputStream i = c.getInputStream()) { while ((n = i.read(b)) > 0 && o.size() < 65536) o.write(b, 0, n); }
      put(h, new JSONArray(new String(o.toByteArray(), StandardCharsets.UTF_8)));
    } catch (Exception e) { } finally { if (c != null) c.disconnect(); }
  }
  void put(String h, JSONArray r) { if (found.size() > 30 && !found.containsKey(h)) return; Srv s = new Srv(); s.rooms = r; s.t = System.currentTimeMillis(); found.put(h, s); }
  WebResourceResponse lan(String h) {
    if (okHost(h)) ask(h);
    JSONArray out = new JSONArray(); Set<String> ids = new HashSet<>(); StringBuilder srv = new StringBuilder(); long now = System.currentTimeMillis();
    for (Map.Entry<String, Srv> e : found.entrySet()) {
      if (now - e.getValue().t > 7000) { found.remove(e.getKey()); continue; }
      if (srv.length() > 0) srv.append(','); srv.append(e.getKey());
      for (int i = 0; i < e.getValue().rooms.length() && out.length() < 30; i++) try {
        JSONObject x = new JSONObject(e.getValue().rooms.getJSONObject(i).toString()); if (!x.has("host")) x.put("host", e.getKey());
        if (ids.add(x.optString("id"))) out.put(x);
      } catch (JSONException z) { }
    }
    Map<String, String> hd = new HashMap<>(); hd.put("Cache-Control", "no-store"); hd.put("X-Servers", srv.toString());
    return new WebResourceResponse("application/json", "utf-8", 200, "OK", hd, new ByteArrayInputStream(out.toString().getBytes(StandardCharsets.UTF_8)));
  }
  void listen() {
    if (on) return; on = true; if (lock != null) try { lock.acquire(); } catch (RuntimeException e) { }
    new Thread(() -> { // server e'lonlari (UDP 41234)
      try (DatagramSocket s = new DatagramSocket(null)) {
        s.setReuseAddress(true); s.setBroadcast(true); s.bind(new InetSocketAddress(41234)); sock = s; if (!on) return; byte[] b = new byte[16384];
        while (on) { DatagramPacket p = new DatagramPacket(b, b.length); s.receive(p);
          try { JSONObject m = new JSONObject(new String(b, 0, p.getLength(), StandardCharsets.UTF_8)); int port = m.optInt("port"); if ("drifthorizon".equals(m.optString("g")) && port > 0 && port < 65536 && m.optJSONArray("rooms") != null) put(p.getAddress().getHostAddress() + ":" + port, m.getJSONArray("rooms")); } catch (JSONException e) { } }
      } catch (IOException e) { }
    }).start();
    new Thread(() -> { while (on) { ask("127.0.0.1:3000"); try { Thread.sleep(3000); } catch (InterruptedException e) { return; } } }).start(); // shu telefondagi Termux
  }
  void quiet() { on = false; DatagramSocket s = sock; if (s != null) s.close(); if (lock != null && lock.isHeld()) lock.release(); }

  // --- ekran, orqaga tugmasi, to'xtash ---
  void full() { getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION); }
  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) full(); }
  @Override public void onBackPressed() {
    if (web.canGoBack()) { web.goBack(); return; }
    web.evaluateJavascript("window.appBack?appBack():0", r -> { if (!"1".equals(r)) moveTaskToBack(true); });
  }
  @Override protected void onResume() { super.onResume(); web.onResume(); web.evaluateJavascript("window.appPause&&appPause(false)", null); listen(); full(); }
  @Override protected void onPause() { web.evaluateJavascript("window.appPause&&appPause(true)", null); web.onPause(); quiet(); super.onPause(); }
  @Override protected void onDestroy() { quiet(); web.destroy(); super.onDestroy(); }
}
