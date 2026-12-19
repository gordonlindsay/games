import UIKit
import Capacitor

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = TryController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

import GameKit

final class TryController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(TryAwards())
    }
}

@objc(TryAwards)
final class TryAwards: CAPPlugin, CAPBridgedPlugin {
    let identifier = "TryAwards"
    let jsName = "TryAwards"
    let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "sync", returnType: CAPPluginReturnPromise)]
    private var waiting: CAPPluginCall?
    @objc func sync(_ call: CAPPluginCall) {
        DispatchQueue.main.async { [self] in
            guard Bundle.main.object(forInfoDictionaryKey: "TryAwardsEnabled") as? Bool == true else {
                call.resolve(["setup": true]); return
            }
            guard self.waiting == nil else { call.reject("Busy"); return }
            self.waiting = call
            let player = GKLocalPlayer.local
            if player.isAuthenticated { self.report(); return }
            player.authenticateHandler = { [weak self] controller, _ in
                guard let self = self, self.waiting != nil else { return }
                if let controller = controller, let host = self.bridge?.viewController {
                    host.present(controller, animated: true)
                } else { self.report() }
            }
        }
    }
    private func report() {
        guard let call = waiting else { return }
        waiting = nil
        guard GKLocalPlayer.local.isAuthenticated, let ids = call.getArray("ids", String.self), !ids.isEmpty else {
            call.reject("Sign in to Game Center"); return
        }
        let items = ids.map { id -> GKAchievement in
            let a = GKAchievement(identifier: "ai.signcheck.tryline." + id)
            a.percentComplete = 100
            a.showsCompletionBanner = false
            return a
        }
        GKAchievement.report(items) { error in call.resolve(["ok": error == nil]) }
    }
}
