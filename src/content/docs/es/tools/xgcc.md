---
title: "xgcc"
description: "Gestor portable de compiladores cruzados GCC precompilados para Linux, Windows MinGW-w64 y sistemas embebidos bare-metal."
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/crates/xgcc/README.md"
---

> **Fuente:** [`cross-toolchains/xcompiler/crates/xgcc/README.md`](https://github.com/cross-toolchains/xcompiler/blob/main/crates/xgcc/README.md)
**Gestor portable de toolchains cruzados GCC precompilados para destinos Linux (`gnu`/`musl`), Windows MinGW-w64 y sistemas embebidos bare-metal.**

Descarga toolchains precompilados oficiales, de xPack y de la comunidad en hosts Linux, macOS y Windows sin compilar GCC desde el código fuente. Consulta **[`docs/target-matrix.md`](/es/tools/target-matrix/)** para ver la cobertura completa de host × target.

---

## 📦 Instalación

### Desde binario

```sh
cargo binstall xgcc
```

### Desde tarball

Descarga un archivo precompilado desde [Releases](https://github.com/cross-toolchains/xcompiler/releases), o extráelo directamente:

```sh
curl -fsSL https://github.com/cross-toolchains/xcompiler/releases/latest/download/xgcc-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Desde el código fuente

```sh
cargo install xgcc --locked
cargo install xgcc
```

## 🚀 Uso

```sh
# Listar los destinos cross-GCC compatibles
xgcc list

# Compilar de forma cruzada un binario de Windows x86_64 desde Linux / macOS / Windows
xgcc install --target x86_64-pc-windows-gnu
"$(xgcc path --target x86_64-pc-windows-gnu)" hello.c -o hello.exe

# Compilar un objeto bare-metal ARM Cortex-M
xgcc install --target arm-none-eabi
"$(xgcc path --target arm-none-eabi)" -mcpu=cortex-m4 -mthumb -c main.c -o main.o
```

## Proveedores upstream

| Destino | Upstream |
| :--- | :--- |
| `*-unknown-linux-gnu` | [`cross-tools/gnu-cross`](https://github.com/cross-tools/gnu-cross) (Linux x64), [`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains) (macOS), [Arm GNU Toolchain](https://developer.arm.com/downloads/-/arm-gnu-toolchain-downloads) (Windows y Linux ARM64 → ARM Linux) |
| `*-unknown-linux-musl` | [`cross-tools/musl-cross`](https://github.com/cross-tools/musl-cross) (Linux x64), [`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains) (macOS) |
| `x86_64-pc-windows-gnu` | [`xpack-dev-tools/mingw-w64-gcc-xpack`](https://github.com/xpack-dev-tools/mingw-w64-gcc-xpack) |
| `i686-pc-windows-gnu` | [`xpack-dev-tools/mingw-w64-gcc-xpack`](https://github.com/xpack-dev-tools/mingw-w64-gcc-xpack) |
| `aarch64-pc-windows-gnu` | [`arm/gnu-toolchain-for-windows-on-arm64`](https://github.com/arm/gnu-toolchain-for-windows-on-arm64) |
| `arm-none-eabi` | [`xpack-dev-tools/arm-none-eabi-gcc-xpack`](https://github.com/xpack-dev-tools/arm-none-eabi-gcc-xpack) |
| `aarch64-none-elf` | [`xpack-dev-tools/aarch64-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/aarch64-none-elf-gcc-xpack) |
| `riscv-none-elf` | [`xpack-dev-tools/riscv-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/riscv-none-elf-gcc-xpack) |
| `xtensa-esp-elf` | [`espressif/crosstool-NG`](https://github.com/espressif/crosstool-NG) |

:::note
**Hosts Windows ARM64 (`aarch64-pc-windows-msvc`):** Los lanzamientos upstream de xPack no publican binarios nativos para host `win32-arm64` porque GCC principal carece de soporte completo de host Windows-on-Arm. `xgcc` recurre automáticamente al archivo `win32-x64`, que se ejecuta de forma transparente en Windows 11 ARM64 mediante la emulación x64 de Prism. Para obtener binarios nativos para host Windows ARM64, usa [`xllvm`](/es/tools/xllvm/).

**Normalización de tripletas de destino:** Con tecnología de [`xtarget`](https://crates.io/crates/xtarget), las tripletas bare-metal y MinGW de Rust (p. ej. `thumbv7em-none-eabi`, `riscv32imac-unknown-none-elf`, `aarch64-unknown-none`, `x86_64-w64-mingw32`) se enrutan automáticamente a su correspondiente toolchain multilib de GCC.
:::

## 🦀 Biblioteca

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

## Licencia

Con licencia dual bajo `MIT OR Apache-2.0`.
