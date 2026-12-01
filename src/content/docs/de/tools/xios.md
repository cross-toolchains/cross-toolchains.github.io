---
title: "xios"
description: "Extraktor für iOS-Geräte- & Simulator-SDK-Sysroots und Clang-Wrapper."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xios/README.md"
---

> **Quelle:** [`cross-toolchains/xsysroot/crates/xios/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xios/README.md)
**Minimale iOS-SDK-Sysroots für die Cross-Kompilierung extrahieren und entpacken (`splat`).**

Reine Rust-CLI, die `iPhoneOS.sdk` und `iPhoneSimulator.sdk` aus einem vom Benutzer bereitgestellten `Xcode.xip`-Archiv oder einer lokalen `Xcode.app` extrahiert —
ohne externe `xar`/`pbzx`/`cpio`-Tools und ohne Weiterverbreitung fremder Dateien.

```console
$ xios splat
  iPhoneOS  [ 1s] █████████████████████████████████ 209.09 MiB/209.09 MiB  📦    splatted

$ ~/.cache/xios/splat/bin/aarch64-apple-ios-clang -c hello.c -o hello.o
$ file hello.o
hello.o: Mach-O 64-bit object arm64
```

---

Anders als `MacOSX.sdk` (das Apple ohne Authentifizierung über Command Line Tools für [`xmac`](https://crates.io/crates/xmac) bereitstellt), sind `iPhoneOS.sdk` und `iPhoneSimulator.sdk` ausschließlich in `Xcode.xip` / `Xcode.app` gebündelt. **xios** parst `Xcode.xip` (`xar -> pbzx -> cpio`) in reinem Rust (oder liest eine lokale `Xcode.app` unter macOS), extrahiert nur die portablen iOS-SDKs nach `~/.cache/xios/splat` und erzeugt sofort einsatzbereite `clang`- / `clang++`-Wrapper für Geräte (`aarch64-apple-ios`) und den Simulator (`aarch64-apple-ios-sim`, `x86_64-apple-ios`).

## 📦 Installation

### Aus dem Binary

```sh
cargo binstall xios
```

### Aus dem Tarball

Laden Sie ein vorgefertigtes Archiv von [Releases](https://github.com/cross-toolchains/xsysroot/releases) herunter:

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xios-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Aus dem Quellcode

```sh
cargo install xios --locked
cargo install xios
```

`xios` ist ein eigenständiges Einzel-Binary (reines Rust mit `flate2` und `lzma-rs` — keine `xar`-, `pbzx`-, `cpio`- oder `xz`-Binaries erforderlich). Für die Cross-Kompilierung mit den generierten Wrappern benötigen Sie lediglich LLVM `clang` und `lld` (`ld64.lld`) in Ihrem `PATH`.

## 🚀 Verwendung

```sh
# Unter Linux / Windows / macOS: direkt aus einer heruntergeladenen Xcode.xip extrahieren
xios splat --from /path/to/Xcode.xip

# Zusätzlich iPhoneSimulator.sdk + Simulator-Wrapper extrahieren
xios splat --from /path/to/Xcode.xip --simulator

# Unter macOS: lokales /Applications/Xcode.app automatisch erkennen
xios splat --simulator

# Minimales iOS-Deployment-Target und Ausgabeverzeichnis anpassen
xios splat --from /path/to/Xcode.xip --min-ios 15.0 --output /opt/ios-sdk

# Erkannten lokalen Xcode-Developer-Pfad ausgeben (macOS)
xios detect
```

### Optionen (`xios splat`)

| Flag | Beschreibung | Standard |
| :--- | :--- | :--- |
| `--from <PATH>` | Pfad zum `Xcode.xip`-Archiv oder `Xcode.app`-Verzeichnis | lokales Xcode automatisch erkennen (macOS) |
| `--output <DIR>` | Zielverzeichnis für extrahierte SDK(s) und `bin/`-Wrapper | `~/.cache/xios/splat` |
| `--min-ios <VER>` | Minimales iOS-Deployment-Target für generierte Wrapper | `13.0` |
| `--simulator` | Auch `iPhoneSimulator.sdk` und Simulator-Wrapper extrahieren | `false` |
| `--clang <PATH>` | Explizites LLVM `clang`-Binary für die generierten Wrapper | automatisch erkannt |
| `-v, --verbose` | Aufgelöste SDK- und Wrapper-Pfade nach dem Entpacken ausgeben | `false` |

### Ausgabestruktur

```text
~/.cache/xios/splat/
├── iPhoneOS.sdk/                                # Geräte-SDK (Header + .tbd-Stubs)
├── iPhoneSimulator.sdk/                         # Simulator-SDK (wenn --simulator gesetzt ist)
└── bin/
    ├── aarch64-apple-ios-clang                  # Geräte-Wrapper (arm64)
    ├── aarch64-apple-ios-clang++
    ├── aarch64-apple-ios-sim-clang              # Simulator-Wrapper (arm64)
    ├── aarch64-apple-ios-sim-clang++
    ├── x86_64-apple-ios-clang                   # Simulator-Wrapper (x86_64)
    └── x86_64-apple-ios-clang++
```

## 🛠 Cross-Kompilierung

### Cargo / Rust

```sh
rustup target add aarch64-apple-ios

export SDKROOT=~/.cache/xios/splat/iPhoneOS.sdk
export IPHONEOS_DEPLOYMENT_TARGET=13.0
export CARGO_TARGET_AARCH64_APPLE_IOS_LINKER=~/.cache/xios/splat/bin/aarch64-apple-ios-clang
export CC_aarch64_apple_ios=~/.cache/xios/splat/bin/aarch64-apple-ios-clang
export CXX_aarch64_apple_ios=~/.cache/xios/splat/bin/aarch64-apple-ios-clang++

cargo build --target aarch64-apple-ios --release
```

Oder über [`xforge`](https://crates.io/crates/xforge):

```sh
xforge build --target aarch64-apple-ios --apple-sdk ~/.cache/xios/splat/iPhoneOS.sdk --release
```

## ⚙️ Funktionsweise

```text
Xcode.xip ──► xar (zlib TOC: Content) ──► pbzx (chunked XZ) ──► cpio (ODC)
                                                                   │
                                 Filter: .../iPhoneOS*.sdk/**      ▼
                                         .../iPhoneSimulator*.sdk/**
                                                                   ▼
                                                      splat/iPhoneOS.sdk + bin/
```

## 📚 Was im SDK enthalten ist (und was nicht)

`iPhoneOS.sdk` (und `iPhoneSimulator.sdk`, wenn `--simulator` übergeben wird) enthält C-/Objective-C-/C++-Header, Module-Maps und `.tbd`-Symboltabellen (Text-Based Stub) für alle iOS-Systembibliotheken und -Frameworks (`UIKit`, `Foundation`, `CoreGraphics`, `Metal`, `Security` usw.) — alles, was LLVM `clang` + `ld64.lld` benötigt, um native statische iOS-Bibliotheken (`.a`), dynamische Frameworks und Executables zu kompilieren und zu linken.

Nicht enthalten: das iOS-Simulator-Runtime-Image (zum Booten von Simulatoren), `xcodebuild`, `codesign`, `actool`, `ibtool`, der Swift-Compiler sowie Werkzeuge für `.ipa`-Paketierung oder -Signierung. Für plattformübergreifendes Code-Signing siehe [`xsign`](https://crates.io/crates/xsign) / [`apple-codesign`](https://crates.io/crates/apple-codesign).

## 🦀 Bibliothek

```sh
cargo add xios --no-default-features
```

```toml
[dependencies]
xios = { version = "0.1", default-features = false }
```

```rust
use std::path::PathBuf;
use xios::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    from: Some(PathBuf::from("/path/to/Xcode.xip")),
    output_dir: splat::default_splat_dir(&cache_dir),
    min_ios: "16.0".to_string(),
    include_simulator: true,
    clang_bin: None,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ Lizenz & Rechtliches

Das _Tool_ `xios` ist wahlweise unter [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xios/LICENSE-APACHE) oder [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xios/LICENSE-MIT) dual-lizenziert.

`xios` hostet, spiegelt oder verbreitet **keine** Apple-Dateien weiter. Benutzer stellen ihr eigenes Xcode-Archiv gemäß Apples Xcode- und Apple-SDK-Lizenzvereinbarung bereit.

Dieses Projekt steht in keiner Verbindung zu Apple Inc. und wird von Apple Inc. nicht unterstützt.
