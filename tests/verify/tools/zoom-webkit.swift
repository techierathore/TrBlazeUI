// Runs one script in WKWebView (the engine of a Mac Blazor Hybrid app) without showing a window,
// and prints what it returns. Usage: zoom-webkit <url> <script file>
import AppKit
import WebKit

final class Runner: NSObject, WKNavigationDelegate {
    let web = WKWebView(frame: NSRect(x: 0, y: 0, width: 900, height: 700))
    let script: String

    init(script: String) {
        self.script = script
        super.init()
        web.navigationDelegate = self
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        // Give a Blazor circuit time to connect before the script touches the page.
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) {
            webView.callAsyncJavaScript("return await (\(self.script));", arguments: [:], in: nil, in: .page) { result in
                switch result {
                case .success(let value): print(value); exit(0)
                case .failure(let error): print("ERROR \(error)"); exit(1)
                }
            }
        }
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        print("ERROR \(error.localizedDescription)")
        exit(1)
    }
}

let args = CommandLine.arguments
let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
let runner = Runner(script: try! String(contentsOfFile: args[2], encoding: .utf8))
runner.web.load(URLRequest(url: URL(string: args[1])!))
DispatchQueue.main.asyncAfter(deadline: .now() + 60) { print("ERROR timed out"); exit(1) }
app.run()
