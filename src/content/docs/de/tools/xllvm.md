---
title: "xllvm"
description: "Portabler Multi-Target-Manager für die LLVM-Toolchain (clang + lld + binutils)."
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/crates/xllvm/README.md"
---

> **Quelle:** [`cross-toolchains/xcompiler/crates/xllvm/README.md`](https://github.com/cross-toolchains/xcompiler/blob/main/crates/xllvm/README.md)
**Portabler Manager für schlankes LLVM (`clang` + `lld` + binutils) für Cross-Kompilierung ohne Docker.**

Erkennt automatisch ein funktionsfähiges Host-LLVM (überspringt Apple Clang ohne `lld`) oder lädt versionsfixierte minimale LLVM-Builds von [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim) herunter.

---

## 📦 Installation

### Aus dem Binary

```sh
cargo binstall xllvm
```

### Aus dem Tarball

Laden Sie ein vorgefertigtes Archiv von [Releases](https://github.com/cross-toolchains/xcompiler/releases) herunter oder entpacken Sie es direkt:

```sh
curl -fsSL https://github.com/cross-toolchains/xcompiler/releases/latest/download/xllvm-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Aus dem Quellcode

```sh
cargo install xllvm --locked
cargo install xllvm
```

## 🚀 Verwendung

```sh
# Status von Host- und verwaltetem LLVM prüfen
xllvm doctor

# Portables slim LLVM installieren und clang/lld zum PATH hinzufügen
xllvm install 23.1.6
eval "$(xllvm env --managed)"

# Ein C-Programm direkt kompilieren
clang hello.c -o hello

# Mit xsysroot (z. B. xlinux / xdroid / xmac) für Cross-Kompilierung ohne Docker kombinieren
xlinux splat --target x86_64-unknown-linux-gnu --clang "$(xllvm path --managed)"
~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang hello.c -o hello_linux
```

## Upstream-Quellen

| Quelle (`--source`) | Hosts | Upstream |
| :--- | :--- | :--- |
| `slim` (Standard) | Linux / macOS / Windows (`x86_64` & `aarch64`) | [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim/releases) |
| `kernel-org` | Linux (`x86_64` & `aarch64`) | [`kernel.org/pub/tools/llvm`](https://www.kernel.org/pub/tools/llvm/) |

## 🦀 Bibliothek

```sh
cargo add xllvm --no-default-features
```

```toml
[dependencies]
xllvm = { version = "0.1", default-features = false }
```

```rust
use xllvm::InstallOptions;

let tc = xllvm::install_llvm(&InstallOptions::default())?;
println!("clang: {}", tc.clang.display());
```

## Lizenz

Dual-lizenziert unter `MIT OR Apache-2.0`.
