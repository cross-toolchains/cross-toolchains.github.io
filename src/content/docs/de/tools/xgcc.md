---
title: "xgcc"
description: "Portabler Manager für vorgefertigte Cross-GCC-Toolchains für Linux, Windows MinGW-w64 und Embedded Bare-Metal."
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/crates/xgcc/README.md"
---

> **Quelle:** [`cross-toolchains/xcompiler/crates/xgcc/README.md`](https://github.com/cross-toolchains/xcompiler/blob/main/crates/xgcc/README.md)
**Portabler Manager für vorgefertigte Cross-GCC-Toolchains für Linux (`gnu`/`musl`), Windows MinGW-w64 und Embedded-Bare-Metal-Targets.**

Lädt offizielle/xPack-/Community-vorgefertigte Toolchains auf Linux-, macOS- und Windows-Hosts herunter, ohne GCC aus dem Quellcode bauen zu müssen. Siehe **[`docs/target-matrix.md`](/de/tools/target-matrix/)** für die vollständige Host × Target-Abdeckung.

---

## 📦 Installation

### Aus dem Binary

```sh
cargo binstall xgcc
```

### Aus dem Tarball

Laden Sie ein vorgefertigtes Archiv von [Releases](https://github.com/cross-toolchains/xcompiler/releases) herunter oder entpacken Sie es direkt:

```sh
curl -fsSL https://github.com/cross-toolchains/xcompiler/releases/latest/download/xgcc-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Aus dem Quellcode

```sh
cargo install xgcc --locked
cargo install xgcc
```

## 🚀 Verwendung

```sh
# Unterstützte Cross-GCC-Targets auflisten
xgcc list

# Ein Windows-x86_64-Binary von Linux / macOS / Windows aus cross-kompilieren
xgcc install --target x86_64-pc-windows-gnu
"$(xgcc path --target x86_64-pc-windows-gnu)" hello.c -o hello.exe

# Ein ARM-Cortex-M-Bare-Metal-Objekt kompilieren
xgcc install --target arm-none-eabi
"$(xgcc path --target arm-none-eabi)" -mcpu=cortex-m4 -mthumb -c main.c -o main.o
```

## Upstream-Anbieter

| Target | Upstream |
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
**Windows ARM64-Hosts (`aarch64-pc-windows-msvc`):** Upstream-xPack-Releases veröffentlichen keine nativen `win32-arm64`-Host-Binaries, da Mainline-GCC keine vollständige Windows-on-Arm-Host-Unterstützung besitzt. `xgcc` greift automatisch auf das `win32-x64`-Archiv zurück, das unter Windows 11 ARM64 transparent über die Prism-x64-Emulation läuft. Für native Windows-ARM64-Host-Binaries verwenden Sie [`xllvm`](/de/tools/xllvm/).

**Normalisierung von Target-Triples:** Unterstützt durch [`xtarget`](https://crates.io/crates/xtarget), werden Rust-Bare-Metal- und MinGW-Triples (z. B. `thumbv7em-none-eabi`, `riscv32imac-unknown-none-elf`, `aarch64-unknown-none`, `x86_64-w64-mingw32`) automatisch auf ihre jeweilige GCC-Multilib-Toolchain weitergeleitet.
:::

## 🦀 Bibliothek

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

## Lizenz

Dual-lizenziert unter `MIT OR Apache-2.0`.
