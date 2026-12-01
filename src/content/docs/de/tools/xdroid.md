---
title: "xdroid"
description: "Android-NDK-Sysroot-Fetcher mit ABI-spezifischen LLVM-Runtime-Bibliotheken und Clang-Wrapper."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xdroid/README.md"
---

> **Quelle:** [`cross-toolchains/xsysroot/crates/xdroid/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xdroid/README.md)
**Cross-Kompilierung für Android von überall aus.**

Lädt minimale Android-NDK-Sysroots direkt aus Googles öffentlichem Repository herunter und entpackt sie (`splat`) —
ohne Android Studio, ohne `sdkmanager`, ohne Java und ohne Weiterverbreitung fremder Dateien.

```console
$ xdroid splat
Do you accept the license at https://developer.android.com/studio/terms (yes | no)?
yes
license accepted!
  Index   [ 1s] █████████████████████████████████   1.41 MiB/  1.41 MiB  📥  downloaded
  Sysroot [ 9s] █████████████████████████████████ 133.32 MiB/133.32 MiB  📦    splatted

$ ~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang -o hello hello.c
$ file hello
hello: ELF 64-bit LSB pie executable, ARM aarch64, dynamically linked, interpreter /system/bin/linker64
```

_Ein vollständiges, linkfähiges Android-NDK-Sysroot in rund zehn Sekunden — bei nur **~47 MiB** Download statt ~800 MiB._

---

[xwin](https://github.com/Jake-Shadle/xwin) hat es ermöglicht, Windows aus Linux-/macOS-CI-Umgebungen anzuvisieren, und [xmac](https://github.com/cross-toolchains/xmac) hat dasselbe Modell auf macOS übertragen. **xdroid ist dieselbe Idee für Android**: Google stellt eigenständige Android-NDK-`.zip`-Archive auf `dl.google.com` **ohne Authentifizierung** und mit voller HTTP-`Range`-Unterstützung bereit. `xdroid` liest nur das Central Directory der entfernten ZIP-Datei (~1,4 MiB), lädt **ausschließlich den ~45 MiB großen Bytebereich von `sysroot/`** herunter (überspringt `lldb`, `clang`, Python und Host-Tools — **94 % Bandbreite gespart**), entpackt das portable `sysroot/` direkt im eigenen Prozess und erzeugt sofort einsatzbereite `clang`- / `clang++`-Wrapper für alle vier Android-ABIs.

| | Download | Android Studio nötig | `sdkmanager` / JDK nötig |
| :--- | :--- | :---: | :---: |
| Android Studio + SDK Manager | ~2 GiB + JDK | ✅ ja | ✅ ja |
| Vollständiges Android NDK `.zip` | ~800 MiB | ❌ nein | ❌ nein |
| **xdroid** (nur HTTP-Range `sysroot/`) | **~ 47 MiB** | **❌ nein** | **❌ nein** |

Da jeder Rechner das offizielle NDK-Archiv direkt von `dl.google.com` herunterlädt, hostet oder verbreitet `xdroid` niemals Google-Dateien weiter. Benutzer bestätigen Googles Android-SDK-Lizenzvereinbarung (`--accept-license`) vor dem Download.

## 📦 Installation

### Aus dem Binary

```sh
cargo binstall xdroid
```

### Aus dem Tarball

Laden Sie ein vorgefertigtes Archiv von [Releases](https://github.com/cross-toolchains/xsysroot/releases) herunter:

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xdroid-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Aus dem Quellcode

```sh
cargo install xdroid --locked
cargo install xdroid
```

`xdroid` ist ein eigenständiges Einzel-Binary (reines Rust mit `ureq` + `zip` — kein `curl` oder `unzip` erforderlich). Für die Cross-Kompilierung mit den generierten Wrappern benötigen Sie lediglich LLVM `clang` und `lld` in Ihrem `PATH`.

## 🚀 Verwendung

```sh
# Interaktiv: fragt nach Zustimmung zur Android-SDK-Lizenz und entpackt nach ~/.cache/xdroid/splat
xdroid splat

# CI-Einzeiler (oder XDROID_ACCEPT_LICENSE=1 setzen)
xdroid splat --accept-license

# NDK-Version, Android-API-Level und benutzerdefiniertes Ausgabeverzeichnis festlegen
xdroid splat --accept-license --ndk r27c --api 24 --output /opt/android-sysroot

# Nur das ~47 MiB große Sysroot-Archiv nach ~/.cache/xdroid/dl vorab herunterladen (z. B. Docker-Layer-Caching)
xdroid download --accept-license

# Bekannte NDK-Releases und offizielle Google-Download-URLs auflisten
xdroid list
```

### Optionen (`xdroid splat`)

| Flag | Beschreibung | Standard |
| :--- | :--- | :--- |
| `--accept-license` | Android-SDK-Lizenzvereinbarung bestätigen (auch `XDROID_ACCEPT_LICENSE=1`) | interaktive Abfrage im TTY |
| `--ndk <VERSION>` | Offizielles Android-NDK-Release-Tag | `r27c` |
| `--api <LEVEL>` | Minimales Android-API-Level für generierte Compiler-Shims | `24` |
| `--output <DIR>` | Zielverzeichnis für `sysroot/` und `bin/`-Wrapper | `<cache-dir>/splat` |
| `--cache-dir <DIR>` | Cache-Stammverzeichnis (heruntergeladene Mini-Archive landen in `<cache-dir>/dl`) | `~/.cache/xdroid` |
| `--clang <PATH>` | Explizites LLVM `clang`-Binary für die generierten Wrapper | automatisch erkannt |
| `-v, --verbose` | Aufgelöste `sysroot/`- und `bin/`-Pfade nach dem Entpacken ausgeben | `false` |

### Ausgabestruktur

```text
~/.cache/xdroid/
├── dl/
│   └── android-ndk-r27c-<host>-sysroot.zip      # ~47 MiB zwischengespeicherter Sysroot-Ausschnitt
└── splat/                                       # Standard-Ausgabeverzeichnis (--output)
    ├── sysroot/
    │   └── usr/
    │       ├── include/                         # Bionic C-, POSIX-, Android- & C++-Header
    │       └── lib/
    │           ├── aarch64-linux-android/       # API 21–35 .so-Stubs, crt*.o, libc++
    │           ├── arm-linux-androideabi/
    │           ├── i686-linux-android/
    │           └── x86_64-linux-android/
    └── bin/
        ├── aarch64-linux-android24-clang        # clang/clang++-Wrapper für alle 4 ABIs
        ├── aarch64-linux-android24-clang++
        ├── armv7a-linux-androideabi24-clang
        ├── armv7a-linux-androideabi24-clang++
        ├── i686-linux-android24-clang
        ├── i686-linux-android24-clang++
        ├── x86_64-linux-android24-clang
        └── x86_64-linux-android24-clang++
```

## 🛠 Cross-Kompilierung

### C / C++ (Shell, Make, Ninja)

```sh
~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang -o hello hello.c
~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang++ -shared -fPIC -o libfoo.so foo.cpp
```

### Cargo / Rust

```sh
rustup target add aarch64-linux-android

export CARGO_TARGET_AARCH64_LINUX_ANDROID_LINKER=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang
export CC_aarch64_linux_android=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang
export CXX_aarch64_linux_android=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang++

cargo build --target aarch64-linux-android --release
```

Oder ganz ohne Konfiguration über [`xforge`](https://crates.io/crates/xforge):

```sh
xforge build --target aarch64-linux-android --accept-android-license --release
```

### CMake

```sh
cmake -B build -G Ninja \
  -DCMAKE_SYSTEM_NAME=Android \
  -DCMAKE_SYSTEM_VERSION=24 \
  -DCMAKE_ANDROID_ARCH_ABI=arm64-v8a \
  -DCMAKE_SYSROOT=~/.cache/xdroid/splat/sysroot \
  -DCMAKE_C_COMPILER=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang \
  -DCMAKE_CXX_COMPILER=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang++
cmake --build build
```

### Go (CGO)

```sh
CGO_ENABLED=1 GOOS=android GOARCH=arm64 \
  CC=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang \
  go build -o hello .
```

## ⚙️ Funktionsweise

```text
dl.google.com ──► HEAD android-ndk-r27c-<host>.zip        (content-length: ~797 MiB)
                        │
                        ▼
                  Range: letzte 64 KiB + Central Directory  (~1.4 MiB)
                        │  Filter: */toolchains/llvm/prebuilt/*/sysroot/*
                        ▼
                  Range: zusammengefasster sysroot-Bytebereich (~45.2 MiB, 1 Request)
                        │
                        ▼
                  gültige Mini-.zip in dl/ zusammensetzen ──► In-Process-ZIP-Extraktion ──► splat/sysroot/
```

Statt das gesamte ~800 MiB große NDK-Archiv herunterzuladen (das überwiegend aus einer gebündelten Host-LLVM/LLDB/Python-Toolchain besteht), parst `xdroid` das End of Central Directory und das Central Directory der entfernten ZIP-Datei per HTTP-`Range`, fasst alle passenden `sysroot/`-Eintragsbereiche zu einer einzigen HTTP-`Range`-Anfrage zusammen, schreibt eine eigenständige Mini-`.zip`-Datei nach `<cache-dir>/dl/` und extrahiert sie direkt im Prozess mithilfe des `zip`-Crates.

## 📚 Was im Sysroot enthalten ist (und was nicht)

Das extrahierte `sysroot/` enthält alles, was zum Kompilieren und Linken nativer Android-ELF-Executables und JNI-`.so`-Bibliotheken für `aarch64`, `armv7a`, `i686` und `x86_64` benötigt wird:
- Bionic C-/POSIX-Header, Linux-Kernel-UAPI-Header sowie Android-NDK-Header (`<android/log.h>`, `<vulkan/vulkan.h>`, OpenGL ES usw.)
- API-Level-spezifische `.so`-Link-Stubs (`libc.so`, `libm.so`, `libdl.so`, `liblog.so`, `libz.so`, `libandroid.so` usw.)
- `crtbegin_*.o`- / `crtend_*.o`-Startobjekte und `libc++` (`libc++_shared.so`, `libc++_static.a`)

Nicht enthalten (nicht Teil der nativen Cross-Kompilierung): Android Studio, `sdkmanager`, `adb`, `d8`, Gradle, Java/JDK oder Werkzeuge zur `.apk`/`.aab`-Paketierung.

## 🦀 Bibliothek

```sh
cargo add xdroid --no-default-features
```

```toml
[dependencies]
xdroid = { version = "0.1", default-features = false }
```

```rust
use xdroid::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    ndk_version: "r27c".to_string(),
    api_level: 24,
    output_dir: splat::default_splat_dir(&cache_dir),
    cache_dir,
    clang_bin: None,
    accept_license: true,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ Lizenz & Rechtliches

Das _Tool_ `xdroid` ist wahlweise unter [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xdroid/LICENSE-APACHE) oder [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xdroid/LICENSE-MIT) dual-lizenziert.

Das heruntergeladene NDK-Sysroot stammt von Google und unterliegt Googles [Android Software Development Kit License Agreement](https://developer.android.com/studio/terms). `xdroid` hostet, spiegelt oder verbreitet **keine** Google- oder Android-Dateien weiter — führen Sie `xdroid` direkt in Ihrer lokalen Umgebung oder Ihrem CI-Job aus, statt das extrahierte Sysroot einzuchecken oder weiterzuverbreiten. `xdroid` kommuniziert ausschließlich mit `dl.google.com`.

Dieses Projekt steht in keiner Verbindung zu Google LLC und wird von Google LLC nicht unterstützt.
