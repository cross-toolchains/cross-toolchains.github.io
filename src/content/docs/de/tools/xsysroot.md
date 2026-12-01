---
title: "xsysroot"
description: "Target-Sysroot- & SDK-Manager ohne Docker für Linux, macOS, iOS, Android, OpenHarmony und Windows."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/README.md"
---

> **Quelle:** [`cross-toolchains/xsysroot/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/README.md)
**Minimale, hermetische Target-Sysroots für Cross-Kompilierung — von überall aus.**

Ein reines Rust-Monorepo aus Einzel-Binary-Sysroot-Fetchern für Android, macOS, iOS, Linux (`glibc` & `musl`), Windows (`msvc` & `mingw`) und OpenHarmony —
ohne Docker, ohne schwere IDEs und ohne Weiterverbreitung fremder Dateien.

---

## 🧰 Crates

| Crate | Target | Upstream-Quelle | Typischer Download |
| :--- | :--- | :--- | :---: |
| [**`xdroid`**](/de/tools/xdroid/) | Android (`aarch64`/`armv7a`/`i686`/`x86_64`) | Google NDK `.zip` (nur HTTP-Range `sysroot/`) | **~ 47 MiB** |
| [**`xmac`**](/de/tools/xmac/) | macOS (`arm64` / `x86_64`) | Öffentliches Apple CLT CDN (`xar -> pbzx -> cpio`) | **~ 56 MiB** |
| [**`xios`**](/de/tools/xios/) | iOS / iOS Simulator (`arm64` / `x86_64`) | Vom Benutzer bereitgestelltes `Xcode.xip` / `Xcode.app` | lokal |
| [**`xlinux`**](/de/tools/xlinux/) | Linux (`glibc 2.28/2.31/2.36` & `musl`) | Debian `.deb` / Alpine `.apk` | **~ 9–11 MiB** |
| [**`xohos`**](/de/tools/xohos/) | OpenHarmony (`aarch64` / `armv7` / `x86_64`) | Öffentlicher OpenHarmony SDK-Mirror | Streaming |
| [**`xwindows`**](/de/tools/xwindows/) | Windows (`msvc` & `gnullvm` / `gnu`) | Microsoft VS Build Tools (`xwin`) & `llvm-mingw` (HTTP-Range) | **~ 27 MiB** (MinGW) |
| [**`xsysroot`**](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xsysroot) | Einheitliche CLI & Facade-Bibliothek | Dispatcht alle oben genannten Plattformen | — |

## 📦 Installation

Installieren Sie die einheitliche `xsysroot`-CLI (oder ein beliebiges einzelnes Crate: `xdroid`, `xmac`, `xios`, `xlinux`, `xohos`, `xwindows`).

### Aus dem Binary

```sh
cargo binstall xsysroot
```

### Aus dem Tarball

Laden Sie ein vorgefertigtes Archiv von [Releases](https://github.com/cross-toolchains/xsysroot/releases) herunter:

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xsysroot-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Aus dem Quellcode

```sh
cargo install xsysroot --locked
# oder
cargo install xsysroot
```

## 🚀 Schnellstart

```sh
# Alle unterstützten Plattformen auflisten
xsysroot list

# Ein Target-Sysroot entpacken (splat)
xsysroot splat android --accept-license
xsysroot splat macos   --accept-license
xsysroot splat linux   --target x86_64-unknown-linux-gnu.2.31
xsysroot splat ohos
xsysroot splat windows --target x86_64-pc-windows-msvc --accept-license
xsysroot splat windows --target x86_64-pc-windows-gnullvm
xsysroot splat ios     --from /path/to/Xcode.xip
```

## 🦀 Bibliothek

```sh
cargo add xsysroot --no-default-features
```

```toml
[dependencies]
xsysroot = { version = "0.1", default-features = false }
```

```rust
use xsysroot::xwindows::{splat::{self, SplatOptions}, target::WindowsTarget};

let target = WindowsTarget::parse("x86_64-pc-windows-gnullvm")?;
let opts = SplatOptions::for_target(target);
splat::run_splat(&opts)?;
```

## ⚖️ Lizenz & Rechtliches

Alle Tools in diesem Repository sind wahlweise unter [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-APACHE) oder [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-MIT) dual-lizenziert.

`xsysroot` hostet, spiegelt oder verbreitet **keinerlei** SDK- oder NDK-Dateien von Drittanbietern weiter. Jeder Rechner lädt direkt von den jeweiligen Upstream-Anbietern unter deren entsprechenden Lizenzbedingungen herunter.
