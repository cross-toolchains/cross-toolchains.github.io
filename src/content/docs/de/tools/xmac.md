---
title: "xmac"
description: "Reiner Rust-Fetcher für das macOS-SDK-Sysroot und Clang-Wrapper aus dem öffentlichen Apple-CDN."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xmac/README.md"
---

> **Quelle:** [`cross-toolchains/xsysroot/crates/xmac/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xmac/README.md)
**Cross-Kompilierung für macOS von überall aus.**

Reine Rust-CLI, die minimale `MacOSX.sdk`-Sysroots direkt aus Apples öffentlichem Software-Update-CDN herunterlädt und entpackt (`splat`) —
ohne Apple-ID, ohne Mac, ohne Xcode, ohne externe `xar`/`pbzx`/`cpio`-Tools und ohne Weiterverbreitung fremder Dateien.

```console
$ xmac splat
Do you accept the license at https://www.apple.com/legal/sla/ (yes | no)?
yes
license accepted!
  Catalog [ 3s] █████████████████████████████████   6.72 MiB/  6.72 MiB  📥  downloaded
  SDK     [ 6s] █████████████████████████████████ 626.58 MiB/626.58 MiB  📦    splatted

$ ~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang -o hello hello.c
$ file hello
hello: Mach-O 64-bit executable arm64
```

_Ein vollständiges, linkfähiges `MacOSX.sdk` in Sekunden — bei nur **~56 MiB** Download statt eines mehrere GiB großen Xcode-Archivs._

---

[xwin](https://github.com/Jake-Shadle/xwin) hat es ermöglicht, Windows aus Linux-/macOS-CI-Umgebungen anzuvisieren, und [Jarred-Sumner/xmac](https://github.com/Jarred-Sumner/xmac) war Vorreiter beim Bezug von `MacOSX.sdk` aus Apples öffentlichem CDN. **Dieses `xmac` ist eine eigenständige Einzel-Binary-Implementierung in Rust**: Es ruft Apples öffentlichen Software-Update-Katalog (`swscan.apple.com`) ab, lädt ausschließlich das eigenständige **~56 MiB** große Teilpaket `CLTools_macOS*_SDK.pkg` **ohne Authentifizierung** herunter, entpackt Apples `xar -> pbzx -> cpio`-Schichten vollständig im eigenen Prozess und erzeugt sofort einsatzbereite `clang`- / `clang++`-Wrapper für `arm64` und `x86_64`.

| | Download | Apple-ID nötig | Mac nötig |
| :--- | :--- | :---: | :---: |
| Xcode `.xip` | 3 – 8 GiB | ✅ ja | ✅ ja |
| Command Line Tools `.dmg` | ~ 1 GiB | ✅ ja | ✅ ja |
| **xmac** (CLT-SDK-Teilpaket) | **~ 56 MiB** | **❌ nein** | **❌ nein** |

Da jeder Rechner das SDK-Paket direkt aus Apples öffentlichem CDN herunterlädt, hostet oder verbreitet `xmac` niemals Apple-Dateien weiter. Benutzer bestätigen Apples Software-Lizenzvereinbarung (`--accept-license`) vor dem Download.

## 📦 Installation

### Aus dem Binary

```sh
cargo binstall xmac
```

### Aus dem Tarball

Laden Sie ein vorgefertigtes Archiv von [Releases](https://github.com/cross-toolchains/xsysroot/releases) herunter:

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xmac-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Aus dem Quellcode

```sh
cargo install xmac --locked
cargo install xmac
```

`xmac` ist ein eigenständiges Einzel-Binary (reines Rust mit `ureq`, `flate2` und `lzma-rs` — kein Bun, `xz`, `xar`, `pbzx` oder `cpio` erforderlich). Für die Cross-Kompilierung mit den generierten Wrappern benötigen Sie lediglich LLVM `clang` und `lld` (`ld64.lld`) in Ihrem `PATH`.

## 🚀 Verwendung

```sh
# Interaktiv: fragt nach Zustimmung zu Apples Lizenz und entpackt nach ~/.cache/xmac/splat
xmac splat

# CI-Einzeiler (oder XMAC_ACCEPT_LICENSE=1 setzen)
xmac splat --accept-license

# Bestimmte Apple-Katalog-Produkt-ID und benutzerdefiniertes Ausgabeverzeichnis festlegen
xmac splat --accept-license --product 052-59890 --output /opt/mac-sdk

# Nur das ~56 MiB große SDK-.pkg nach ~/.cache/xmac/dl vorab herunterladen
xmac download --accept-license

# Verfügbare CLTools macOS SDK-Pakete aus Apples öffentlichem Katalog auflisten
xmac list
```

### Optionen (`xmac splat`)

| Flag | Beschreibung | Standard |
| :--- | :--- | :--- |
| `--accept-license` | Apples Software-Lizenzvereinbarung bestätigen (auch `XMAC_ACCEPT_LICENSE=1`) | interaktive Abfrage im TTY |
| `--product <ID>` | Bestimmte Produkt-ID aus Apples Software-Update-Katalog | neueste verfügbare |
| `--output <DIR>` | Zielverzeichnis für `MacOSX.sdk` und `bin/`-Wrapper | `<cache-dir>/splat` |
| `--cache-dir <DIR>` | Cache-Stammverzeichnis (`.pkg`-Archive landen in `<cache-dir>/dl`) | `~/.cache/xmac` |
| `--clang <PATH>` | Explizites LLVM `clang`-Binary für die generierten Wrapper | automatisch erkannt |
| `-v, --verbose` | Aufgelöste `MacOSX.sdk`- und `bin/`-Pfade nach dem Entpacken ausgeben | `false` |

### Ausgabestruktur

```text
~/.cache/xmac/
├── dl/
│   └── CLTools_<product>_macOSNMOS_SDK.pkg      # ~56 MiB zwischengespeichertes Apple-SDK-Paket
└── splat/                                       # Standard-Ausgabeverzeichnis (--output)
    ├── MacOSX.sdk/
    │   ├── SDKSettings.json
    │   ├── usr/include/                         # C-, POSIX-, Darwin- & libc++-Header
    │   ├── usr/lib/                             # libSystem.tbd & System-Stub-Bibliotheken
    │   └── System/Library/Frameworks/           # Cocoa, CoreFoundation, Metal usw. (.tbd)
    └── bin/
        ├── aarch64-apple-darwin-clang           # clang/clang++-Wrapper für arm64 & x86_64
        ├── aarch64-apple-darwin-clang++
        ├── x86_64-apple-darwin-clang
        └── x86_64-apple-darwin-clang++
```

## 🛠 Cross-Kompilierung

### C / C++ / Objective-C (Shell, Make, Ninja)

```sh
~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang -framework CoreFoundation -o hello hello.c
~/.cache/xmac/splat/bin/x86_64-apple-darwin-clang++ -o app main.cpp
```

### Cargo / Rust

```sh
rustup target add aarch64-apple-darwin

export SDKROOT=~/.cache/xmac/splat/MacOSX.sdk
export CARGO_TARGET_AARCH64_APPLE_DARWIN_LINKER=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang
export CC_aarch64_apple_darwin=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang
export CXX_aarch64_apple_darwin=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang++

cargo build --target aarch64-apple-darwin --release
```

Oder ganz ohne Konfiguration über [`xforge`](https://crates.io/crates/xforge):

```sh
xforge build --target aarch64-apple-darwin --accept-apple-license --release
```

### CMake

```sh
cmake -B build -G Ninja \
  -DCMAKE_SYSTEM_NAME=Darwin \
  -DCMAKE_OSX_SYSROOT=~/.cache/xmac/splat/MacOSX.sdk \
  -DCMAKE_C_COMPILER=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang \
  -DCMAKE_CXX_COMPILER=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang++
cmake --build build
```

### Go (CGO)

```sh
CGO_ENABLED=1 GOOS=darwin GOARCH=arm64 \
  CC=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang \
  go build -o hello .
```

## ⚙️ Funktionsweise

```text
swscan.apple.com ──► öffentlicher Software-Update-Katalog (.sucatalog XML-Plist)
                        │  neuestes CLTools_macOS*_SDK.pkg ermitteln
                        ▼
swcdn.apple.com  ──► CLTools_macOS*_SDK.pkg           (~56 MiB, ohne Auth)
                        │
                        ▼
                     xar (zlib TOC) ──► pbzx (chunked XZ) ──► cpio (ODC)
                                                                 │
                                                                 ▼
                                                      splat/MacOSX.sdk/ + bin/
```

`xmac` parst alle drei Apple-Container-Schichten (`xar`, `pbzx` und `cpio`) in reinem Rust und streamt den dekomprimierten `MacOSX*.sdk/`-Verzeichnisbaum direkt mit erhaltenen Symlinks und Berechtigungen auf die Festplatte.

## 📚 Was im SDK enthalten ist (und was nicht)

`MacOSX.sdk` enthält Header, Module-Maps und `.tbd`-Symboltabellen (Text-Based Stub) für alle macOS-Systembibliotheken und -Frameworks — alles, was LLVM `clang` + `ld64.lld` benötigt, um vollständige Mach-O-Executables und `.dylib`-Bibliotheken für `aarch64-apple-darwin` und `x86_64-apple-darwin` zu kompilieren und zu linken.

Nicht enthalten (reine macOS-Tools, die nicht im SDK-Teilpaket ausgeliefert werden): `codesign`, `xcodebuild`, `actool`, `ibtool` sowie der Swift-Compiler. Für Code-Signing und Notarisierung unter Linux/Windows siehe [`xsign`](https://crates.io/crates/xsign) / [`apple-codesign`](https://crates.io/crates/apple-codesign).

## 🦀 Bibliothek

```sh
cargo add xmac --no-default-features
```

```toml
[dependencies]
xmac = { version = "0.1", default-features = false }
```

```rust
use xmac::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    product_id: None,
    output_dir: splat::default_splat_dir(&cache_dir),
    cache_dir,
    clang_bin: None,
    accept_license: true,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ Lizenz & Rechtliches

Das _Tool_ `xmac` ist wahlweise unter [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xmac/LICENSE-APACHE) oder [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xmac/LICENSE-MIT) dual-lizenziert.

Das heruntergeladene SDK stammt von Apple und unterliegt Apples [Software-Lizenzvereinbarung](https://www.apple.com/legal/sla/). `xmac` hostet, spiegelt oder verbreitet **keine** Apple-Dateien weiter — führen Sie `xmac` direkt in Ihrer lokalen Umgebung oder Ihrem CI-Job aus, statt das extrahierte SDK einzuchecken oder weiterzuverbreiten. `xmac` kommuniziert ausschließlich mit `swscan.apple.com` und `swcdn.apple.com`.

Dieses Projekt steht in keiner Verbindung zu Apple Inc. und wird von Apple Inc. nicht unterstützt.
