---
title: "xcompiler"
description: "Gestionnaire unifié de compilateurs portables (xllvm + xgcc) avec répartition et repli à 4 modes."
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/README.md"
---

> **Source :** [`cross-toolchains/xcompiler/README.md`](https://github.com/cross-toolchains/xcompiler/blob/main/README.md)
**Gestionnaire unifié de compilateurs portables (`xllvm` + `xgcc`) pour la compilation croisée sans Docker.**

S'associe directement avec [`xsysroot`](https://github.com/cross-toolchains/xsysroot) et [`xforge`](https://github.com/cross-toolchains/xforge) sur Linux, macOS et Windows.

---

## Crates

| Crate | Moteur | Cibles | Amont |
| :--- | :--- | :--- | :--- |
| [`xllvm`](/fr/tools/xllvm/) | **LLVM** (`clang` + `lld` + binutils) | Linux, Windows MSVC et gnullvm, macOS, iOS, Android, OpenHarmony, WebAssembly | [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim)<br>[`kernel.org/pub/tools/llvm`](https://www.kernel.org/pub/tools/llvm/) |
| [`xgcc`](/fr/tools/xgcc/) | **GCC** (croisé) | Linux (`gnu` / `musl`), Windows MinGW (`*-pc-windows-gnu`), embarqué bare-metal (`arm-none-eabi`, `aarch64-none-elf`, `riscv-none-elf`, `xtensa-esp-elf`) | [`cross-tools/gnu-cross`](https://github.com/cross-tools/gnu-cross), [`cross-tools/musl-cross`](https://github.com/cross-tools/musl-cross)<br>[`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains)<br>[Arm GNU Toolchain](https://developer.arm.com/downloads/-/arm-gnu-toolchain-downloads)<br>[`xpack-dev-tools/*-gcc-xpack`](https://github.com/xpack-dev-tools)<br>[`espressif/crosstool-NG`](https://github.com/espressif/crosstool-NG) |
| `xcompiler` | CLI unifiée + Bib | Réexporte `xllvm` et `xgcc` avec répartition à repli 4 modes (`ResolveOptions`) et `xcompiler matrix` | — |
| `xcompiler-core` | Bib partagée | HTTP en flux, `.tar.xz`/`.tar.gz`/`.zip` pur Rust, barres de progression, `cli-table` | — |

Consultez **[`docs/target-matrix.md`](/fr/tools/target-matrix/)** pour la matrice complète de prise en charge Target × Host et la politique de répartition à 4 modes (`strict llvm`, `strict gcc`, `llvm first fallback gcc`, `gcc first fallback llvm`).

## 📦 Installation

### Depuis un binaire

```sh
cargo binstall xcompiler
```

### Depuis une archive tar

Téléchargez une archive précompilée depuis [Releases](https://github.com/cross-toolchains/xcompiler/releases), ou extrayez-la directement :

```sh
curl -fsSL https://github.com/cross-toolchains/xcompiler/releases/latest/download/xcompiler-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Depuis les sources

```sh
cargo install xcompiler --locked
cargo install xcompiler
```

## 🚀 Utilisation

```sh
# 1) Vérifier l'état du compilateur hôte et du compilateur géré (vérifie clang + lld)
xcompiler doctor

# 2) Installer LLVM slim portable (~26 Mio) et exposer clang/lld dans votre shell
xcompiler install llvm 23.1.6
eval "$(xllvm env --managed)"
clang hello.c -o hello

# 3) Associer avec xsysroot (xlinux / xdroid / xmac / xios / xohos) pour la compilation croisée
xlinux splat --target x86_64-unknown-linux-gnu --clang "$(xllvm path --managed)"
~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang hello.c -o hello_linux

# 4) Ou utiliser xgcc pour compiler en mode croisé vers Linux / Windows MinGW / ARM bare-metal
xcompiler install gcc --target x86_64-pc-windows-gnu
"$(xgcc path --target x86_64-pc-windows-gnu)" hello.c -o hello.exe

# 5) Inspecter la matrice de prise en charge Target x Host en direct et tester le repli 4 modes
xcompiler matrix
xcompiler resolve --target x86_64-unknown-linux-gnu --backend gcc --fallback
xcompiler resolve --target xtensa-esp-elf --backend llvm --fallback
```

### En tant que bibliothèque Rust

```rust
use xcompiler::xllvm::{InstallOptions, resolve_or_install};

let llvm = resolve_or_install(&InstallOptions::default(), false)?;
println!("clang: {}", llvm.clang.display());
println!("lld:   {}", llvm.lld.display());
```

## 🦀 Bibliothèque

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

## Licence

Double licence sous `MIT OR Apache-2.0`.
