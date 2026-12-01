---
title: "xgcc"
description: "Gestionnaire portable de GCC croisé précompilé pour Linux, Windows MinGW-w64 et l'embarqué bare-metal."
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/crates/xgcc/README.md"
---

> **Source :** [`cross-toolchains/xcompiler/crates/xgcc/README.md`](https://github.com/cross-toolchains/xcompiler/blob/main/crates/xgcc/README.md)
**Gestionnaire portable de chaînes d'outils croisées GCC précompilées pour Linux (`gnu`/`musl`), Windows MinGW-w64 et les cibles embarquées bare-metal.**

Télécharge les chaînes d'outils précompilées officielles / xPack / communautaires sur les hôtes Linux, macOS et Windows sans compiler GCC depuis les sources. Consultez **[`docs/target-matrix.md`](/fr/tools/target-matrix/)** pour la couverture complète hôte × cible.

---

## 📦 Installation

### Depuis un binaire

```sh
cargo binstall xgcc
```

### Depuis une archive tar

Téléchargez une archive précompilée depuis [Releases](https://github.com/cross-toolchains/xcompiler/releases), ou extrayez-la directement :

```sh
curl -fsSL https://github.com/cross-toolchains/xcompiler/releases/latest/download/xgcc-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Depuis les sources

```sh
cargo install xgcc --locked
cargo install xgcc
```

## 🚀 Utilisation

```sh
# Lister les cibles cross-GCC prises en charge
xgcc list

# Compiler en mode croisé un binaire Windows x86_64 depuis Linux / macOS / Windows
xgcc install --target x86_64-pc-windows-gnu
"$(xgcc path --target x86_64-pc-windows-gnu)" hello.c -o hello.exe

# Compiler un objet bare-metal ARM Cortex-M
xgcc install --target arm-none-eabi
"$(xgcc path --target arm-none-eabi)" -mcpu=cortex-m4 -mthumb -c main.c -o main.o
```

## Fournisseurs amont

| Cible | Amont |
| :--- | :--- |
| `*-unknown-linux-gnu` | [`cross-tools/gnu-cross`](https://github.com/cross-tools/gnu-cross) (Linux x64), [`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains) (macOS), [Arm GNU Toolchain](https://developer.arm.com/downloads/-/arm-gnu-toolchain-downloads) (Windows & Linux ARM64 → ARM Linux) |
| `*-unknown-linux-musl` | [`cross-tools/musl-cross`](https://github.com/cross-tools/musl-cross) (Linux x64), [`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains) (macOS) |
| `x86_64-pc-windows-gnu` | [`xpack-dev-tools/mingw-w64-gcc-xpack`](https://github.com/xpack-dev-tools/mingw-w64-gcc-xpack) |
| `i686-pc-windows-gnu` | [`xpack-dev-tools/mingw-w64-gcc-xpack`](https://github.com/xpack-dev-tools/mingw-w64-gcc-xpack) |
| `aarch64-pc-windows-gnu` | [`arm/gnu-toolchain-for-windows-on-arm64`](https://github.com/arm/gnu-toolchain-for-windows-on-arm64) |
| `arm-none-eabi` | [`xpack-dev-tools/arm-none-eabi-gcc-xpack`](https://github.com/xpack-dev-tools/arm-none-eabi-gcc-xpack) |
| `aarch64-none-elf` | [`xpack-dev-tools/aarch64-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/aarch64-none-elf-gcc-xpack) |
| `riscv-none-elf` | [`xpack-dev-tools/riscv-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/riscv-none-elf-gcc-xpack) |
| `xtensa-esp-elf` | [`espressif/crosstool-NG`](https://github.com/espressif/crosstool-NG) |

:::note
**Hôtes Windows ARM64 (`aarch64-pc-windows-msvc`) :** Les versions xPack en amont ne publient pas de binaires hôtes `win32-arm64` natifs car GCC principal ne dispose pas encore d'une prise en charge complète de l'hôte Windows-on-Arm. `xgcc` bascule automatiquement sur l'archive `win32-x64`, qui s'exécute de manière transparente sur Windows 11 ARM64 via l'émulation x64 Prism. Pour des binaires hôtes Windows ARM64 natifs, utilisez [`xllvm`](/fr/tools/xllvm/).

**Normalisation des triplets de cible :** Propulsé par [`xtarget`](https://crates.io/crates/xtarget), les triplets Rust bare-metal et MinGW (par ex. `thumbv7em-none-eabi`, `riscv32imac-unknown-none-elf`, `aarch64-unknown-none`, `x86_64-w64-mingw32`) sont automatiquement routés vers leur chaîne d'outils multilib GCC correspondante.
:::

## 🦀 Bibliothèque

```sh
cargo add xgcc --no-default-features
```

```toml
[dependencies]
xgcc = { version = "0.1", default-features = false }
```

```rust
let cache_dir = xgcc::default_cache_dir();
let tc = xgcc::install_gcc("arm-none-eabi", &cache_dir)?;
println!("gcc: {}", tc.gcc.display());
```

## Licence

Double licence sous `MIT OR Apache-2.0`.
