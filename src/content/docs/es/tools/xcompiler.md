---
title: "xcompiler"
description: "Gestor unificado de compiladores portables (xllvm + xgcc) con despacho por respaldo en 4 modos."
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/README.md"
---

> **Fuente:** [`cross-toolchains/xcompiler/README.md`](https://github.com/cross-toolchains/xcompiler/blob/main/README.md)
**Gestor unificado de compiladores portables (`xllvm` + `xgcc`) para compilación cruzada sin Docker.**

Se integra directamente con [`xsysroot`](https://github.com/cross-toolchains/xsysroot) y [`xforge`](https://github.com/cross-toolchains/xforge) en Linux, macOS y Windows.

---

## Crates

| Crate | Motor | Destinos | Upstream |
| :--- | :--- | :--- | :--- |
| [`xllvm`](/es/tools/xllvm/) | **LLVM** (`clang` + `lld` + binutils) | Linux, Windows MSVC y gnullvm, macOS, iOS, Android, OpenHarmony, WebAssembly | [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim)<br>[`kernel.org/pub/tools/llvm`](https://www.kernel.org/pub/tools/llvm/) |
| [`xgcc`](/es/tools/xgcc/) | **GCC** (cruzado) | Linux (`gnu` / `musl`), Windows MinGW (`*-pc-windows-gnu`), Embedded bare-metal (`arm-none-eabi`, `aarch64-none-elf`, `riscv-none-elf`, `xtensa-esp-elf`) | [`cross-tools/gnu-cross`](https://github.com/cross-tools/gnu-cross), [`cross-tools/musl-cross`](https://github.com/cross-tools/musl-cross)<br>[`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains)<br>[Arm GNU Toolchain](https://developer.arm.com/downloads/-/arm-gnu-toolchain-downloads)<br>[`xpack-dev-tools/*-gcc-xpack`](https://github.com/xpack-dev-tools)<br>[`espressif/crosstool-NG`](https://github.com/espressif/crosstool-NG) |
| `xcompiler` | CLI unificada + Biblioteca | Reexporta `xllvm` y `xgcc` con despacho por respaldo en 4 modos (`ResolveOptions`) y `xcompiler matrix` | — |
| `xcompiler-core` | Biblioteca compartida | HTTP en streaming, `.tar.xz`/`.tar.gz`/`.zip` en Rust puro, barras de progreso, `cli-table` | — |

Consulta **[`docs/target-matrix.md`](/es/tools/target-matrix/)** para ver la matriz completa de compatibilidad Target × Host y la política de despacho en 4 modos (`strict llvm`, `strict gcc`, `llvm first fallback gcc`, `gcc first fallback llvm`).

## 📦 Instalación

### Desde binario

```sh
cargo binstall xcompiler
```

### Desde tarball

Descarga un archivo precompilado desde [Releases](https://github.com/cross-toolchains/xcompiler/releases), o extráelo directamente:

```sh
curl -fsSL https://github.com/cross-toolchains/xcompiler/releases/latest/download/xcompiler-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Desde el código fuente

```sh
cargo install xcompiler --locked
cargo install xcompiler
```

## 🚀 Uso

```sh
# 1) Comprobar el estado del compilador del host y del gestionado (verifica clang + lld)
xcompiler doctor

# 2) Instalar LLVM slim portable (~26 MiB) y exponer clang/lld en tu shell
xcompiler install llvm 23.1.6
eval "$(xllvm env --managed)"
clang hello.c -o hello

# 3) Combinar con xsysroot (xlinux / xdroid / xmac / xios / xohos) para compilación cruzada
xlinux splat --target x86_64-unknown-linux-gnu --clang "$(xllvm path --managed)"
~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang hello.c -o hello_linux

# 4) O usar xgcc para compilar de forma cruzada Linux / Windows MinGW / ARM bare-metal
xcompiler install gcc --target x86_64-pc-windows-gnu
"$(xgcc path --target x86_64-pc-windows-gnu)" hello.c -o hello.exe

# 5) Inspeccionar la matriz de compatibilidad Target x Host en vivo y probar el despacho con respaldo en 4 modos
xcompiler matrix
xcompiler resolve --target x86_64-unknown-linux-gnu --backend gcc --fallback
xcompiler resolve --target xtensa-esp-elf --backend llvm --fallback
```

### Como biblioteca de Rust

```rust
use xcompiler::xllvm::{InstallOptions, resolve_or_install};

let llvm = resolve_or_install(&InstallOptions::default(), false)?;
println!("clang: {}", llvm.clang.display());
println!("lld:   {}", llvm.lld.display());
```

## 🦀 Biblioteca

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

## Licencia

Con licencia dual bajo `MIT OR Apache-2.0`.
