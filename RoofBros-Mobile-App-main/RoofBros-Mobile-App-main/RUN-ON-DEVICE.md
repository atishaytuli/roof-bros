# Run on a real phone over USB — without Android Studio

Verified against this project on 2026-08-06: React Native **0.86.0**, Gradle **9.3.1**,
compileSdk **36**, buildTools **36.0.0**, `newArchEnabled=true`, Hermes on.

**You cannot skip the Android SDK** — this is bare RN with 7 native modules
(`react-native-maps`, `reanimated`, `svg`, `screens`, `gesture-handler`,
`safe-area-context`, `reanimated-carousel`), so it compiles to a real APK. There is no
Expo Go shortcut.

**You can skip Android Studio.** Install three pieces of what it bundles — about
**450 MB** instead of ~8 GB.

**And you only build once.** After the first install, Metro serves JS over the cable and
Fast Refresh updates the screen in about a second. You rebuild only when a *native*
dependency changes.

---

## ⚠️ Fix this first

`ANDROID_HOME` is currently set to **`C:\Users\admin\.local\bin`** — that is not an
Android SDK and Gradle will fail on it. Step 2 overwrites it.

---

## 1 · JDK 17  (~180 MB)

React Native 0.86 needs JDK 17.

Download **Eclipse Temurin 17 (LTS), Windows x64, `.msi`**:
<https://adoptium.net/temurin/releases/?version=17&os=windows&arch=x64>

In the installer, tick **"Set JAVA_HOME variable"**.

Open a **new** PowerShell and check:

```powershell
java -version      # should say 17.x
echo $env:JAVA_HOME
```

---

## 2 · Android SDK command-line tools  (~260 MB total)

**a.** Download **"Command line tools only"** for Windows from
<https://developer.android.com/studio#command-line-tools-only> (the zip near the bottom
of the page, ~130 MB).

**b.** Unzip so the layout is exactly this — the nested `latest` folder is required:

```
C:\Android\cmdline-tools\latest\bin\sdkmanager.bat
```

**c.** Set the environment variables (PowerShell, then **restart your terminal**):

```powershell
[Environment]::SetEnvironmentVariable('ANDROID_HOME','C:\Android','User')
[Environment]::SetEnvironmentVariable('ANDROID_SDK_ROOT','C:\Android','User')
$p = [Environment]::GetEnvironmentVariable('Path','User')
[Environment]::SetEnvironmentVariable('Path',
  "$p;C:\Android\cmdline-tools\latest\bin;C:\Android\platform-tools",'User')
```

**d.** Install the SDK bits this project needs, and accept the licences:

```powershell
sdkmanager --licenses          # press y until it stops asking
sdkmanager "platform-tools" "platforms;android-36" "build-tools;36.0.0"
```

Sizes: platform-tools ~10 MB (this is `adb`), platform ~60 MB, build-tools ~60 MB.

> **NDK:** `android/build.gradle` names `ndkVersion 27.1.12297006`, but React Native
> ships prebuilt binaries so you almost certainly won't need it. It's ~2 GB — **only**
> install it if a build actually fails asking for it:
> `sdkmanager "ndk;27.1.12297006"`

Check:

```powershell
adb version
```

---

## 3 · The phone

1. **Settings → About phone → tap "Build number" 7 times** → Developer options unlock
2. **Settings → Developer options → USB debugging: ON**
3. Plug in with a **data** cable (many charge-only cables won't work — this is the most
   common cause of "device not found")
4. Accept the **"Allow USB debugging?"** prompt on the phone — tick *always allow*

```powershell
adb devices
# List of devices attached
# R58M12ABCDE     device        ← "device" is what you want, not "unauthorized"
```

`unauthorized` = you haven't accepted the prompt yet. `offline` = unplug and replug.

---

## 4 · Build and install (once)

```powershell
cd C:\Users\admin\Documents\RoofBros\RoofBros-Mobile-App-main\RoofBros-Mobile-App-main
npm install          # already done — 636 packages
npx react-native run-android
```

First build takes **5–15 minutes** (Gradle downloads its dependencies). Later builds are
about a minute. When it finishes the app opens on the phone and Metro is running in that
terminal.

---

## 5 · Live changes over the cable

This is the bit you wanted. Metro runs on your PC at port 8081; the phone reaches it
through the USB cable:

```powershell
adb reverse tcp:8081 tcp:8081
```

`run-android` usually does this for you. **Re-run it after every unplug.**

Now edit any file under `src/` and save — **the screen updates in about a second.** No
rebuild, no reinstall.

**On-device shortcuts** — shake the phone, or:

```powershell
adb shell input keyevent 82        # open the dev menu
```

- **Reload** — full JS reload
- **Enable Fast Refresh** — should already be on

Two terminals is the comfortable setup:

```powershell
# terminal 1 — leave running
npx react-native start

# terminal 2 — only when you need to rebuild native
npx react-native run-android
```

### When you must rebuild (not just refresh)

| Change | Rebuild? |
|---|---|
| Anything in `src/`, `App.tsx` | No — Fast Refresh |
| New `npm i` of a **JS-only** package | No — restart Metro |
| New package with **native code** | **Yes** |
| `AndroidManifest.xml`, any `.gradle`, app icon | **Yes** |
| `babel.config.js` | Restart Metro with `--reset-cache` |

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| `SDK location not found` | `ANDROID_HOME` still wrong, or terminal not restarted. Or create `android/local.properties` with `sdk.dir=C\:\\Android` |
| `adb: command not found` | `C:\Android\platform-tools` not on PATH, or terminal not restarted |
| Device shows `unauthorized` | Accept the prompt on the phone |
| Device not listed at all | Charge-only cable, or USB debugging off. Try another cable first |
| `Unable to load script` / red screen | `adb reverse tcp:8081 tcp:8081`, then Reload |
| Build fails on JDK version | `java -version` must be 17 |
| Changes not appearing | Fast Refresh off in the dev menu, or Metro died — restart it |
| Weird stale behaviour | `npx react-native start --reset-cache` |
| Gradle out of memory | Raise `org.gradle.jvmargs` in `android/gradle.properties` (currently `-Xmx2048m`) |

---

## Two things to know about this project

**1. Maps will only work if that API key is valid.**
`android/app/src/main/AndroidManifest.xml:20` has a **hardcoded** Google Maps key:

```xml
<meta-data android:name="com.google.android.geo.API_KEY"
           android:value="AIzaSy…CJs"/>
```

Used by `src/screens/addressSearch` and `src/screens/measuring`. If the map renders grey,
the key is missing Maps SDK for Android, or is restricted to another app's signing
certificate. Same problem exists in the web app — **move it to a Gradle property before
this repo goes anywhere public.**

**2. iOS is not an option here.** `npm run ios` needs macOS and Xcode. Android over USB
is your only route on Windows.

---

## Wireless, once it's working

Handy when the cable gets in the way — same live reload, no cable:

```powershell
adb tcpip 5555
adb shell ip route            # note the phone's IP
adb connect 192.168.1.42:5555
# now unplug
```
