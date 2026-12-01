---
title: "xcompiler"
description: "Einheitlicher portabler Compiler-Manager (xllvm + xgcc) mit 4-Modi-Fallback-Dispatch."
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/README.md"
---

> **Quelle:** [`cross-toolchains/xcompiler/README.md`](https://github.com/cross-toolchains/xcompiler/blob/main/README.md)
**Einheitlicher portabler Compiler-Manager (`xllvm` + `xgcc`) für Cross-Kompilierung ohne Docker.**

Lässt sich unter Linux, macOS und Windows direkt mit [`xsysroot`](https://github.com/cross-toolchains/xsysroot) und [`xforge`](https://github.com/cross-toolchains/xforge) kombinieren.

---

## Crates

| Crate | Engine | Targets | Upstream |
| :--- | :--- | :--- | :--- |
| [`xllvm`](/de/tools/xllvm/) | **LLVM** (`clang` + `lld` + binutils) | Linux, Windows MSVC & gnullvm, macOS, iOS, Android, OpenHarmony, WebAssembly | [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim)<br>[`kernel.org/pub/tools/llvm`](https://www.kernel.org/pub/tools/llvm/) |
| [`xgcc`](/de/tools/xgcc/) | **GCC** (cross) | Linux (`gnu` / `musl`), Windows MinGW (`*-pc-windows-gnu`), Embedded Bare-Metal (`arm-none-eabi`, `aarch64-none-elf`, `riscv-none-elf`, `xtensa-esp-elf`) | [`cross-tools/gnu-cross`](https://github.com/cross-tools/gnu-cross), [`cross-tools/musl-cross`](https://github.com/cross-tools/musl-cross)<br>[`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains)<br>[Arm GNU Toolchain](https://developer.arm.com/downloads/-/arm-gnu-toolchain-downloads)<br>[`xpack-dev-tools/*-gcc-xpack`](https://github.com/xpack-dev-tools)<br>[`espressif/crosstool-NG`](https://github.com/espressif/crosstool-NG) |
| `xcompiler` | Einheitliche CLI + Lib | Re-exportiert `xllvm` & `xgcc` mit 4-Modi-Fallback-Dispatch (`ResolveOptions`) und `xcompiler matrix` | — |
| `xcompiler-core` | Gemeinsame Lib | Streaming-HTTP, reines Rust `.tar.xz`/`.tar.gz`/`.zip`, Fortschrittsbalken, `cli-table` | — |

Siehe **[`docs/target-matrix.md`](/de/tools/target-matrix/)** für die vollständige Target × Host-Unterstützungsmatrix und die 4-Modi-Dispatch-Richtlinie (`strict llvm`, `strict gcc`, `llvm first fallback gcc`, `gcc first fallback llvm`).

## 📦 Installation

### Aus dem Binary

```sh
cargo binstall xcompiler
```

### Aus dem Tarball

Laden Sie ein vorgefertigtes Archiv von [Releases](https://github.com/cross-toolchains/xcompiler/releases) herunter oder entpacken Sie es direkt:

```sh
curl -fsSL https://github.com/cross-toolchains/xcompiler/releases/latest/download/xcompiler-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Aus dem Quellcode

```sh
cargo install xcompiler --locked
cargo install xcompiler
```

## 🚀 Verwendung

```sh
# 1) Zustand des Host- und verwalteten Compilers prüfen (prüft clang + lld)
xcompiler doctor

# 2) Portables slim LLVM (~26 MiB) installieren und clang/lld in der Shell verfügbar machen
xcompiler install llvm 23.1.6
eval "$(xllvm env --managed)"
clang hello.c -o hello

# 3) Mit xsysroot (xlinux / xdroid / xmac / xios / xohos) für Cross-Kompilierung kombinieren
xlinux splat --target x86_64-unknown-linux-gnu --clang "$(xllvm path --managed)"
~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang hello.c -o hello_linux

# 4) Oder xgcc für Cross-Kompilierung zu Linux / Windows MinGW / ARM Bare-Metal nutzen
xcompiler install gcc --target x86_64-pc-windows-gnu
"$(xgcc path --target x86_64-pc-windows-gnu)" hello.c -o hello.exe

# 5) Live-Matrix Target x Host prüfen & 4-Modi-Fallback-Dispatch testen
xcompiler matrix
xcompiler resolve --target x86_64-unknown-linux-gnu --backend gcc --fallback
xcompiler resolve --target xtensa-esp-elf --backend llvm --fallback
```

### Als Rust-Bibliothek

```rust
use xcompiler::xllvm::{InstallOptions, resolve_or_install};

let llvm = resolve_or_install(&InstallOptions::default(), false)?;
println!("clang: {}", llvm.clang.display());
println!("lld:   {}", llvm.lld.display());
```

## 🦀 Bibliothek

```sh
cargo add xcompiler --no-default-features
```

```toml
[dependencies]
xcompiler = { version = "0.1", default-features = false }
```

```rust
use xcompiler::xllvm::{self, InstallOptions};

let tc = xllvm::install_llvm(&InstallOptions::default())?;
println!("clang: {}", tc.clang.display());
```

## Lizenz

Dual-lizenziert unter `MIT OR Apache-2.0`.
