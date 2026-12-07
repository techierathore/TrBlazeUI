using Foundation;

namespace MacAot;

/// <summary>
/// The UIKit scene delegate (registered as SceneDelegate). This macOS stops an app at launch
/// when it has not adopted the scene life cycle, so the manifest in Info.plist names this class.
/// </summary>
[Register("SceneDelegate")]
public class MacSceneHost : MauiUISceneDelegate
{
}
