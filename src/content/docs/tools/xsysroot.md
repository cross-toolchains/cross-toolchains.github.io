---
title: "xsysroot"
description: "Zero-Docker target sysroot & SDK manager for Linux, macOS, iOS, Android, OpenHarmony, and Windows."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/README.md"
---

> **Source:** [`cross-toolchains/xsysroot/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/README.md)
**Minimal, hermetic target sysroots for cross-compilation — from anywhere.**

Pure-Rust monorepo of single-binary sysroot fetchers for Android, macOS, iOS, Linux (`glibc` & `musl`), Windows (`msvc` & `mingw`), and OpenHarmony —
no Docker, no heavy IDEs, and nothing redistributed.

---

## 🧰 Crates

| crate | target | upstream source | typical download |
| :--- | :--- | :--- | :---: |
| [**`xdroid`**](/tools/xdroid/) | Android (`aarch64`/`armv7a`/`i686`/`x86_64`) | Google NDK `.zip` (HTTP Range `sysroot/` only) | **~ 47 MiB** |
| [**`xmac`**](/tools/xmac/) | macOS (`arm64` / `x86_64`) | Apple public CLT CDN (`xar -> pbzx -> cpio`) | **~ 56 MiB** |
| [**`xios`**](/tools/xios/) | iOS / iOS Simulator (`arm64` / `x86_64`) | User-supplied `Xcode.xip` / `Xcode.app` | local |
| [**`xlinux`**](/tools/xlinux/) | Linux (`glibc 2.28/2.31/2.36` & `musl`) | Debian `.deb` / Alpine `.apk` | **~ 9–11 MiB** |
| [**`xohos`**](/tools/xohos/) | OpenHarmony (`aarch64` / `armv7` / `x86_64`) | OpenHarmony public SDK mirror | streaming |
| [**`xwindows`**](/tools/xwindows/) | Windows (`msvc` & `gnullvm` / `gnu`) | Microsoft VS Build Tools (`xwin`) & `llvm-mingw` (HTTP Range) | **~ 27 MiB** (MinGW) |
| [**`xsysroot`**](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xsysroot) | Unified CLI & facade library | Dispatches all platforms above | — |

## 📦 Install

Install the unified `xsysroot` CLI (or any individual crate: `xdroid`, `xmac`, `xios`, `xlinux`, `xohos`, `xwindows`).

### From binary

```sh
cargo binstall xsysroot
```

### From tarball

Download a prebuilt archive from [Releases](https://github.com/cross-toolchains/xsysroot/releases):

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xsysroot-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### From source

```sh
cargo install xsysroot --locked
# or
cargo install xsysroot
```

## 🚀 Quick Start

```sh
# List all supported platforms
xsysroot list

# Splat a target sysroot
xsysroot splat android --accept-license
xsysroot splat macos   --accept-license
xsysroot splat linux   --target x86_64-unknown-linux-gnu.2.31
xsysroot splat ohos
xsysroot splat windows --target x86_64-pc-windows-msvc --accept-license
xsysroot splat windows --target x86_64-pc-windows-gnullvm
xsysroot splat ios     --from /path/to/Xcode.xip
```

## 🦀 Library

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

## ⚖️ License & Legal

All tools in this repository are dual-licensed under either of [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-APACHE) or [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-MIT) at your option.

`xsysroot` does **not** host, mirror, or redistribute any third-party SDK or NDK files. Every machine downloads directly from upstream vendors under their respective license terms.
