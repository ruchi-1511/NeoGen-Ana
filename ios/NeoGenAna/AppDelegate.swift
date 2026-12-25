import UIKit
import FirebaseCore
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
  var window: UIWindow?

  var reactNativeDelegate: ReactNativeDelegate?
  var reactNativeFactory: RCTReactNativeFactory?
  var launchOptions: [UIApplication.LaunchOptionsKey: Any]?

  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {
    FirebaseApp.configure()

    let delegate = ReactNativeDelegate()
    let factory = RCTReactNativeFactory(delegate: delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    reactNativeDelegate = delegate
    reactNativeFactory = factory

    // The window belongs to the scene (SceneDelegate), which starts React Native.
    self.launchOptions = launchOptions

    return true
  }
}

// iOS apps built with a current Xcode need the scene life cycle. Kept in this file so that no new
// file has to be added to the Xcode project; Info.plist names it under UIApplicationSceneManifest.
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?

  func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    guard let windowScene = scene as? UIWindowScene,
      let appDelegate = UIApplication.shared.delegate as? AppDelegate
    else { return }

    let window = UIWindow(windowScene: windowScene)
    self.window = window
    // Some libraries still look for the window on the app delegate.
    appDelegate.window = window

    appDelegate.reactNativeFactory?.startReactNative(
      withModuleName: "NeoGenAna",
      in: window,
      launchOptions: appDelegate.launchOptions
    )
  }
}

class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
  // JavaScript paints nothing until the first screen is ready. Keep the splash picture behind it,
  // as the Android window background does, so there is no white gap after the launch screen.
  override func customize(_ rootView: RCTRootView) {
    super.customize(rootView)

    let splash = UIImageView(image: UIImage(named: "Splash"))
    splash.contentMode = .scaleAspectFill
    splash.clipsToBounds = true
    splash.translatesAutoresizingMaskIntoConstraints = false
    rootView.insertSubview(splash, at: 0)
    NSLayoutConstraint.activate([
      splash.topAnchor.constraint(equalTo: rootView.topAnchor),
      splash.bottomAnchor.constraint(equalTo: rootView.bottomAnchor),
      splash.leadingAnchor.constraint(equalTo: rootView.leadingAnchor),
      splash.trailingAnchor.constraint(equalTo: rootView.trailingAnchor),
    ])
  }

  override func sourceURL(for bridge: RCTBridge) -> URL? {
    self.bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
#else
    Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }
}
