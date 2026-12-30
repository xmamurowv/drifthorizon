import UIKit
import WebKit
import Photos

/// O'yin fayllari ilova ichida, internet kerak emas. Do'stlar serveri (kompyuterdagi DriftHorizon) manzil orqali ulanadi.
@main final class AppDelegate: UIResponder, UIApplicationDelegate {
  func application(_ a: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]?) -> Bool { a.isIdleTimerDisabled = true; return true }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?
  func scene(_ s: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
    guard let s = s as? UIWindowScene else { return }
    window = UIWindow(windowScene: s); window?.rootViewController = GameController(); window?.makeKeyAndVisible()
  }
}

let gameHost = "appassets.androidplatform.net" // o'yin kodi ilovani shu nomdan taniydi

final class GameController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandlerWithReply {
  private var web: WKWebView!
  override var prefersStatusBarHidden: Bool { true }
  override var prefersHomeIndicatorAutoHidden: Bool { true }
  override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

  override func loadView() {
    let c = WKWebViewConfiguration(); c.setURLSchemeHandler(Files(), forURLScheme: "dh")
    c.allowsInlineMediaPlayback = true; c.mediaTypesRequiringUserActionForPlayback = []
    let js = "window.DHApp={save:(n,b)=>webkit.messageHandlers.save.postMessage([n,b])};"
    c.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
    c.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "save")
    web = WKWebView(frame: .zero, configuration: c); web.navigationDelegate = self; web.uiDelegate = self
    web.isOpaque = false; web.backgroundColor = UIColor(red: 0.07, green: 0.03, blue: 0.18, alpha: 1)
    web.scrollView.contentInsetAdjustmentBehavior = .never; web.scrollView.bounces = false; web.scrollView.isScrollEnabled = false; web.scrollView.pinchGestureRecognizer?.isEnabled = false
    view = web
  }
  override func viewDidLoad() {
    super.viewDidLoad(); start()
    let n = NotificationCenter.default
    n.addObserver(self, selector: #selector(pause), name: UIApplication.willResignActiveNotification, object: nil)
    n.addObserver(self, selector: #selector(resume), name: UIApplication.didBecomeActiveNotification, object: nil)
  }
  private func start() { web.load(URLRequest(url: URL(string: "dh://\(gameHost)/index.html")!)) }
  @objc private func pause() { web.evaluateJavaScript("window.appPause&&appPause(true)") }
  @objc private func resume() { web.evaluateJavaScript("window.appPause&&appPause(false)") }

  func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler done: @escaping (WKNavigationActionPolicy) -> Void) {
    guard let u = a.request.url else { return done(.cancel) }
    if a.targetFrame?.isMainFrame == false || u.scheme == "dh" && a.targetFrame != nil || u.scheme == "about" { return done(.allow) }
    if u.scheme == "https" || u.scheme == "http" { UIApplication.shared.open(u) } else if u.scheme == "dh" { w.load(a.request) }
    done(.cancel)
  }
  func webViewWebContentProcessDidTerminate(_ w: WKWebView) { start() }

  /// Foto rejimdagi rasmni Rasmlar ilovasiga saqlaydi
  func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage, replyHandler done: @escaping (Any?, String?) -> Void) {
    guard m.frameInfo.isMainFrame, m.frameInfo.securityOrigin.host == gameHost, let a = m.body as? [String], a.count == 2, a[1].count < 30_000_000, let d = Data(base64Encoded: a[1]), let img = UIImage(data: d) else { return done(false, nil) }
    PHPhotoLibrary.requestAuthorization(for: .addOnly) { s in
      guard s == .authorized || s == .limited else { return DispatchQueue.main.async { done(false, nil) } }
      PHPhotoLibrary.shared().performChanges({ PHAssetChangeRequest.creationRequestForAsset(from: img) }) { ok, _ in DispatchQueue.main.async { done(ok, nil) } }
    }
  }
}

/// dh:// manzillarini ilova ichidagi game/ papkasidan beradi
final class Files: NSObject, WKURLSchemeHandler {
  private var live = Set<ObjectIdentifier>()
  private let root = Bundle.main.resourceURL!.appendingPathComponent("game").standardizedFileURL
  private let mime = ["html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8", "txt": "text/plain; charset=utf-8", "webp": "image/webp", "png": "image/png", "jpg": "image/jpeg"]

  func webView(_ w: WKWebView, start t: WKURLSchemeTask) {
    live.insert(ObjectIdentifier(t)); let u = t.request.url!, p = u.path.count < 2 ? "/index.html" : u.path
    if p == "/lan" { return lan(t, URLComponents(url: u, resolvingAgainstBaseURL: false)?.queryItems?.first { $0.name == "h" }?.value ?? "") }
    let f = root.appendingPathComponent(p).standardizedFileURL
    DispatchQueue.global(qos: .userInitiated).async {
      let d = f.path.hasPrefix(self.root.path + "/") ? try? Data(contentsOf: f, options: .mappedIfSafe) : nil
      DispatchQueue.main.async { self.send(t, d == nil ? 404 : 200, self.mime[f.pathExtension.lowercased()] ?? "application/octet-stream", d ?? Data()) }
    }
  }
  func webView(_ w: WKWebView, stop t: WKURLSchemeTask) { live.remove(ObjectIdentifier(t)) }

  private func send(_ t: WKURLSchemeTask, _ code: Int, _ type: String, _ d: Data) {
    guard live.remove(ObjectIdentifier(t)) != nil else { return }
    t.didReceive(HTTPURLResponse(url: t.request.url!, statusCode: code, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": type, "Content-Length": String(d.count), "Cache-Control": "no-store"])!); t.didReceive(d); t.didFinish()
  }
  /// Yozilgan serverdagi ochiq xonalar ro'yxati
  private func lan(_ t: WKURLSchemeTask, _ h: String) {
    let empty = Data("[]".utf8)
    guard h.range(of: #"^[A-Za-z0-9.\-]{1,60}(:\d{1,5})?$"#, options: .regularExpression) != nil, let u = URL(string: "http://\(h)/lan") else { return send(t, 200, "application/json", empty) }
    URLSession.shared.dataTask(with: URLRequest(url: u, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 2)) { d, r, _ in
      var out = empty
      if let d = d, d.count < 100_000, (r as? HTTPURLResponse)?.statusCode == 200, var l = (try? JSONSerialization.jsonObject(with: d)) as? [[String: Any]] {
        for i in l.indices where l[i]["host"] == nil { l[i]["host"] = h }
        out = (try? JSONSerialization.data(withJSONObject: l)) ?? empty
      }
      DispatchQueue.main.async { self.send(t, 200, "application/json", out) }
    }.resume()
  }
}
