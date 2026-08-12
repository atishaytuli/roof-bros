# See it live without installing anything

You already have Node. That's all you need.

**GitHub builds the APK in the cloud → you install it on your phone → Metro runs on your
PC → the phone talks to Metro over WiFi → live reload works.**

No JDK. No Android SDK. No Android Studio. No `adb`. No cable.

```
GitHub Actions  →  debug APK  →  your phone
                                     ↕  WiFi (same network)
                          Metro on your PC (node only)
```

---

## Why this works

A **debug** APK has the React Native dev menu in it. That menu lets you point the app at
any Metro server. So the APK is built once in the cloud, and after that **all your JS
changes come from your own machine** — same Fast Refresh as a local build.

You only need a new APK when a **native** dependency changes. JS/TS changes never need one.

---

## One-time: 3 steps

### 1 · Push the workflow

```powershell
cd C:\Users\admin\Documents\RoofBros
git add .github/workflows/android-debug-apk.yml
git add RoofBros-Mobile-App-main/RoofBros-Mobile-App-main/android/app/debug.keystore
git commit -m "ci: cloud-build a debug APK"
git push
```

⚠️ `debug.keystore` is **not committed yet** and the build fails without it. `.gitignore`
already has `!debug.keystore` to allow it. It's the standard public Android debug key
(password `android`) — safe to commit, and it's debug-only, never for the Play Store.

### 2 · Run the build

GitHub → **Actions** → **Build debug APK** → **Run workflow**.

First run ~15 min (Gradle warms its cache), later runs ~5. When it's green, open the run
and download **`roofbros-debug-apk`** from **Artifacts** at the bottom.

### 3 · Install on the phone

Unzip, put `app-debug.apk` on the phone (Google Drive, WhatsApp to yourself, USB copy —
anything), tap it, allow **"Install unknown apps"** when asked.

---

## Every day after that

**a. Start Metro on your PC** — bind it to the network, not just localhost:

```powershell
cd C:\Users\admin\Documents\RoofBros\RoofBros-Mobile-App-main\RoofBros-Mobile-App-main
npx react-native start --host 0.0.0.0
```

**b. Let it through the firewall — once.** Windows will prompt on first run; tick
**Private networks**. If you missed it:

```powershell
# run PowerShell as Administrator
New-NetFirewallRule -DisplayName "Metro 8081" -Direction Inbound -LocalPort 8081 `
  -Protocol TCP -Action Allow -Profile Private
```

**c. Point the app at your PC.** Open the app, **shake the phone** → **Configure Bundler**
→ enter:

```
192.168.0.130      port 8081
```

Then **Reload** from the same menu.

> Your PC has three IPs. **`192.168.0.130` is the one to use** — `192.168.0.1` is your
> router and `172.30.128.1` is a virtual adapter (WSL/Docker), neither will work.
> Re-check with `ipconfig` if your router reassigns it.

**d. Edit and save.** Change anything in `src/` — the screen updates in about a second.

---

## Requirements

- **Phone and PC on the same WiFi.** Guest networks and "client isolation" break this.
- Metro left running in that terminal.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| Red screen, "Unable to load script" | Wrong IP, Metro not started, or firewall. Re-check with `ipconfig` |
| "Could not connect to development server" | Confirm the same WiFi; try `http://192.168.0.130:8081/status` in the **phone's** browser — it should say `packager-status:running` |
| Changes not showing | Shake → make sure **Fast Refresh** is enabled |
| Weird stale behaviour | `npx react-native start --reset-cache` |
| No dev menu when shaking | It's a release APK, not debug — check you grabbed the artifact from `assembleDebug` |
| Build fails: "keystore not found" | Step 1 — `debug.keystore` wasn't committed |
| Maps render grey | The hardcoded key in `AndroidManifest.xml:20` is restricted or lacks Maps SDK for Android. Unrelated to this setup |

---

## The other options, and why this one

| Option | Installs needed | Live reload | Verdict |
|---|---|---|---|
| **This — cloud APK + local Metro** | **none** | **yes** | **best fit** |
| Local build ([RUN-ON-DEVICE.md](RUN-ON-DEVICE.md)) | JDK + SDK, ~450 MB | yes | faster iteration once native code changes |
| Ask the dev for a debug APK | none | yes | same as this, but you wait on them each time |
| Appetize / BrowserStack | none | **no** | upload an APK, click through in a browser. Fine for a demo, useless for iterating |
| Expo Go | none | — | **not possible.** This is bare RN with 7 native modules |

**When you'd switch to the local build:** only if you start changing native code or adding
native packages. For looking at screens and tweaking UI, this is the better setup —
nothing installed and no cable.
