# App Store Connect: Open in App Store

A tiny Chrome extension that adds an **Open in App Store** tab next to Distribution, Analytics and TestFlight in App Store Connect. The tab opens your app's App Store page in a new browser tab.

It only appears for apps that are live (status "Ready for Distribution").

## Install

1. Download `open-in-app-store-vX.Y.Z.zip` from the [latest release](../../releases/latest) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and select the unzipped folder.
4. Reload any open App Store Connect tabs.

Keep the unzipped folder around: Chrome loads the extension from it.

## Privacy

The extension runs only on `appstoreconnect.apple.com`, requests no extra permissions, and makes no network requests.

## Releasing

Bump `version` in `manifest.json`, commit, then push a matching tag:

```sh
git tag v1.0.1
git push origin main v1.0.1
```

GitHub Actions builds the zip and publishes the release.

---

Not affiliated with Apple. App Store and TestFlight are trademarks of Apple Inc.
