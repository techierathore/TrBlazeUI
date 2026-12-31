// Runs one script in WKWebView (the engine of a Mac Blazor Hybrid app) without showing a window,
// and prints what it returns. Usage: zoom-webkit <url> <script file> [--tall]
// or zoom-webkit http://localhost:5213/verify-multi --multi
import AppKit
import WebKit

final class Runner: NSObject, WKNavigationDelegate, WKScriptMessageHandlerWithReply {
    let web: WKWebView
    let panel: NSPanel
    let script: String

    init(script: String) {
        self.script = script
        let vFrame = NSRect(x: 0, y: 0, width: 900, height: CommandLine.arguments.contains("--tall") ? 900 : 700)
        let vConfig = WKWebViewConfiguration()
        vConfig.websiteDataStore = .nonPersistent()
        if CommandLine.arguments.contains("--local-only") {
            let vSource = """
                const observer = new MutationObserver(() => {
                    if (!document.head) return;
                    observer.disconnect();
                    const rule = document.createElement('meta');
                    rule.httpEquiv = 'Content-Security-Policy';
                    rule.content = "default-src 'self' blob: data:; connect-src 'self' ws://localhost:*; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'";
                    window.localOnly = true;
                    document.head.prepend(rule);
                });
                observer.observe(document, {childList:true, subtree:true});
                """
            vConfig.userContentController.addUserScript(WKUserScript(source: vSource, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        web = WKWebView(frame: vFrame, configuration: vConfig)
        panel = NSPanel(contentRect: vFrame, styleMask: [.borderless, .nonactivatingPanel], backing: .buffered, defer: false)
        super.init()
        panel.contentView = web
        panel.acceptsMouseMovedEvents = true
        web.navigationDelegate = self
        web.configuration.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "capturePopover")
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard message.frameInfo.isMainFrame, message.frameInfo.securityOrigin.host == "localhost" ||
              message.frameInfo.securityOrigin.host == "127.0.0.1" else {
            replyHandler(nil, "Expected a local demo")
            return
        }
        let vFile = URL(fileURLWithPath: CommandLine.arguments[0]).deletingLastPathComponent()
            .appendingPathComponent("popover-130.png")
        web.takeSnapshot(with: nil) { aImage, _ in
            guard let vData = aImage?.tiffRepresentation,
                  let vPng = NSBitmapImageRep(data: vData)?.representation(using: .png, properties: [:]) else {
                replyHandler(nil, "No WebKit snapshot")
                return
            }
            do {
                try vPng.write(to: vFile)
                replyHandler(true, nil)
            } catch { replyHandler(nil, error.localizedDescription) }
        }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        // Give a Blazor circuit time to connect before the script touches the page.
        DispatchQueue.main.asyncAfter(deadline: .now() + 3) {
            if self.script == "--multi" {
                Task { @MainActor in
                    do { try await self.checkMulti() }
                    catch { print("FAIL \(error)"); exit(1) }
                }
                return
            }
            webView.callAsyncJavaScript("return await (\(self.script));", arguments: [:], in: nil, in: .page) { result in
                switch result {
                case .success(let value):
                    let vOutput = String(describing: value)
                    print(vOutput)
                    exit(vOutput.contains("FAIL") ? 1 : 0)
                case .failure(let error): print("ERROR \(error)"); exit(1)
                }
            }
        }
    }

    // Deliver only to this view. Never post to the application or the system event queue.
    func mouse(_ aType: NSEvent.EventType, at aPoint: NSPoint) {
        let vLocation = web.convert(aPoint, to: nil)
        let vEvent = NSEvent.mouseEvent(with: aType, location: vLocation, modifierFlags: [],
            timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: panel.windowNumber,
            context: nil, eventNumber: 1, clickCount: aType == .mouseMoved ? 0 : 1,
            pressure: aType == .leftMouseDown ? 1 : 0)!
        switch aType {
        case .leftMouseDown: web.mouseDown(with: vEvent)
        case .leftMouseUp: web.mouseUp(with: vEvent)
        default: web.mouseMoved(with: vEvent)
        }
    }

    func key(_ aText: String, code aCode: UInt16) {
        for vType in [NSEvent.EventType.keyDown, .keyUp] {
            let vEvent = NSEvent.keyEvent(with: vType, location: .zero, modifierFlags: [],
                timestamp: ProcessInfo.processInfo.systemUptime, windowNumber: panel.windowNumber,
                context: nil, characters: aText, charactersIgnoringModifiers: aText, isARepeat: false, keyCode: aCode)!
            if vType == .keyDown { web.keyDown(with: vEvent) } else { web.keyUp(with: vEvent) }
        }
    }

    func checkMulti() async throws {
        let vCenter = try await web.evaluateJavaScript("""
            (() => {
                const vButton = document.querySelector('#explicit');
                vButton.scrollIntoView({block:'center', behavior:'instant'});
                const vRect = vButton.getBoundingClientRect();
                window.receipts = [];
                new MutationObserver((aChanges, aObserver) => {
                    if (!document.querySelector('#explicit-search')) return;
                    aObserver.disconnect();
                    requestAnimationFrame(() => receipts.push('first-frame'));
                }).observe(document.body, {childList:true, subtree:true});
                for (const vType of ['pointerdown','pointerup','click','pointermove','focusin','input','keydown']) {
                    document.addEventListener(vType, aEvent => {
                        if (!aEvent.isTrusted) return;
                        const vId = vButton.contains(aEvent.target) ? 'explicit' : aEvent.target.id;
                        receipts.push(`${vType}:${vId}${vType === 'keydown' ? ':' + aEvent.key : ''}`);
                    }, true);
                }
                return [vRect.x + vRect.width / 2, vRect.y + vRect.height / 2];
            })()
            """) as! [Double]
        let vPoint = NSPoint(x: vCenter[0], y: web.isFlipped ? vCenter[1] : web.bounds.height - vCenter[1])
        mouse(.leftMouseDown, at: vPoint)
        mouse(.leftMouseUp, at: vPoint)
        try await Task.sleep(nanoseconds: 1_000_000_000)
        let vPointer = try await check("trusted pointer and first paint", """
            ['pointerdown','pointerup','click'].every(aType => receipts.includes(aType + ':explicit')) &&
            receipts.includes('first-frame')
            """)
        let vReady = try await check("search focus", """
            document.querySelector('#explicit').getAttribute('aria-expanded') === 'true' &&
            document.activeElement.id === 'explicit-search'
            """)
        if vReady { key("g", code: 5) }
        try await Task.sleep(nanoseconds: 700_000_000)
        let vTyped = try await check("typed g", """
            receipts.includes('input:explicit-search') && document.activeElement.id === 'explicit-search' &&
            document.activeElement.value === 'g' && document.querySelector('#explicit-listbox').innerText.includes('Green')
            """)
        key("\u{1b}", code: 53)
        try await Task.sleep(nanoseconds: 700_000_000)
        let vClosed = try await check("Escape dismissal", """
            receipts.includes('keydown:explicit-search:Escape') && document.querySelector('#explicit').getAttribute('aria-expanded') === 'false' &&
            !document.querySelector('#explicit-content') && document.activeElement.id !== 'explicit-search'
            """)
        // Hold only this window's next animation callbacks while a second click
        // moves focus to an ordinary text input. Never set focus from the probe.
        _ = try await web.evaluateJavaScript("""
            window.receipts = [];
            window.framesHeld = [];
            window.originalFrame = window.requestAnimationFrame.bind(window);
            window.requestAnimationFrame = fn => framesHeld.push(fn);
            const other = document.createElement('input');
            other.id = 'away';
            other.style = 'position:fixed;right:0;top:0;width:100px;height:40px;z-index:99999';
            document.body.appendChild(other); true
            """)
        mouse(.leftMouseDown, at: vPoint)
        mouse(.leftMouseUp, at: vPoint)
        try await Task.sleep(nanoseconds: 400_000_000)
        let vAway = NSPoint(x: 850, y: web.isFlipped ? 20 : web.bounds.height - 20)
        mouse(.leftMouseDown, at: vAway)
        mouse(.leftMouseUp, at: vAway)
        try await Task.sleep(nanoseconds: 100_000_000)
        let vMoved = try await check("move before pending frame", """
            receipts.includes('click:explicit') && receipts.includes('pointerdown:away') &&
            document.activeElement.id === 'away' && framesHeld.length > 0 && !receipts.includes('focusin:explicit-search')
            """)
        _ = try await web.evaluateJavaScript("window.requestAnimationFrame = originalFrame; framesHeld.forEach(originalFrame); true")
        try await Task.sleep(nanoseconds: 600_000_000)
        let vStayed = try await check("no focus theft", """
            document.activeElement.id === 'away' && !receipts.includes('focusin:explicit-search')
            """)
        exit(vPointer && vReady && vTyped && vClosed && vMoved && vStayed ? 0 : 1)
    }

    func check(_ aName: String, _ aCondition: String) async throws -> Bool {
        let vState = try await web.evaluateJavaScript("""
            ({ok: Boolean(\(aCondition)), active: document.activeElement.id, receipts: receipts.join(','),
              expanded: document.querySelector('#explicit').getAttribute('aria-expanded'),
              value: document.querySelector('#explicit-search')?.value ?? '(absent)'})
            """) as! [String: Any]
        let vPassed = vState["ok"] as? Bool == true
        print("\(vPassed ? "PASS" : "FAIL") \(aName) \(vState)")
        return vPassed
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        print("ERROR \(error.localizedDescription)")
        exit(1)
    }
}

let args = CommandLine.arguments
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let runner = Runner(script: args[2] == "--multi" ? args[2] : try! String(contentsOfFile: args[2], encoding: .utf8))
runner.panel.orderFrontRegardless()
runner.web.load(URLRequest(url: URL(string: args[1])!))
DispatchQueue.main.asyncAfter(deadline: .now() + 60) { print("ERROR timed out"); exit(1) }
app.run()
