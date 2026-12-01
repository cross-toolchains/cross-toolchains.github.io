---
title: "xtarget"
description: "Biblioteca y CLI para normalización de tripletas de destino entre toolchains y mapeo de metadatos."
editUrl: "https://github.com/cross-toolchains/xtarget/edit/main/README.md"
---

> **Fuente:** [`cross-toolchains/xtarget/README.md`](https://github.com/cross-toolchains/xtarget/blob/main/README.md)
**Una sola tripleta de destino, las convenciones de cada toolchain.**

Normaliza tripletas de destino de Rust, LLVM/Clang, GNU/GCC y Zig (incluidos calificadores de versión) en un único `Target` —
y mapéalas limpiamente a flags del compilador, valores `cfg` de Rust, identificadores de SO/SDK y etiquetas de plataforma multilenguaje.

[![docs.rs](https://docs.rs/xtarget/badge.svg)](https://docs.rs/xtarget)

---

`xtarget` analiza tripletas de destino de Rust, LLVM/Clang, GNU/GCC y Zig (además de calificadores de versión como `.2.31`, `android24` e `ios16.0`) en un único valor `Target` y deriva proyecciones posteriores bajo demanda — verificado frente a `rustc --print cfg` en los 331 objetivos integrados de Rust.

## 📦 Instalación

### Desde binario

```sh
cargo binstall xtarget
```

### Desde archivo comprimido

Descarga un archivo precompilado desde [Releases](https://github.com/cross-toolchains/xtarget/releases), o extráelo directamente:

```sh
curl -fsSL https://github.com/cross-toolchains/xtarget/releases/latest/download/xtarget-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Desde el código fuente

```sh
cargo install xtarget --locked
# o sin --locked
cargo install xtarget
```

## 🚀 Uso

```console
# Imprimir la tripleta normalizada del host
$ xtarget host
aarch64-apple-darwin

# Consultar un único campo (sale con código distinto de cero si no está definido; pasa --allow-empty para anularlo)
$ xtarget get llvm-triple riscv64-linux-gnu
riscv64-unknown-linux-gnu

$ xtarget get clang-args riscv64-linux-gnu
-march=rv64gc -mabi=lp64d

$ xtarget get debian-arch armv7-unknown-linux-gnueabihf
armhf

$ xtarget get ohos-abi ohos --loose
arm64-v8a

$ xtarget get rust-cfg.env aarch64-unknown-linux-ohos
ohos

# Inspeccionar todos los metadatos (tabla legible o --json; por defecto usa el host)
$ xtarget info x86_64-linux-gnu.2.31 --json
{
  "triple": "x86_64-unknown-linux-gnu",
  "os": "linux",
  "libc": "glibc",
  "debian_arch": "amd64",
  "python_platform_tag": "manylinux_2_31_x86_64",
  ...
}

# Exportar variables para shell o CI (sh, powershell, github-env, github-output, json)
$ xtarget env --format github-output aarch64-apple-darwin
triple=aarch64-apple-darwin
os=macos
apple_sdk=MacOSX
apple_arch=arm64
oci_platform=darwin/arm64
...
```

## 🦀 Biblioteca

```sh
cargo add xtarget --no-default-features
# con soporte opcional de `serde`
cargo add xtarget --no-default-features --features serde
```

```toml
[dependencies]
xtarget = { version = "0.1", default-features = false }
# Soporte opcional de `serde`:
# xtarget = { version = "0.1", default-features = false, features = ["serde"] }
```

```rust
use std::process::Command;
use xtarget::{Libc, Target, TargetOs};

let target = Target::parse("riscv64-linux-gnu")?;

// Enrutar sysroots por (os, libc) ortogonales en lugar de comparar cadenas
match (target.os(), target.libc()) {
    (TargetOs::Linux, Libc::Glibc) => println!("Debian arch: {:?}", target.debian_arch()),
    (TargetOs::Linux, Libc::Musl) => println!("Alpine arch: {:?}", target.alpine_arch()),
    (TargetOs::Windows, Libc::Msvc) => println!("MSVC arch: {:?}", target.msvc_arch()),
    _ => {}
}

// Invocar Clang / LLD directamente
Command::new("clang")
    .arg("--target").arg(target.llvm_triple().as_ref())
    .args(target.clang_extra_args());

// Inspeccionar #[cfg(target_* = "...")] de Rust bajo demanda
let cfg = target.rust_cfg();
println!("arch={} os={} env={} endian={:?}", cfg.arch, cfg.os, cfg.env, cfg.endian);
```

- Usa `Target::parse()` para un análisis estricto y predecible de tripletas (conserva literalmente tripletas multilib genéricas de GCC como `arm-none-eabi` y `riscv-none-elf` sin adivinar una MCU).
- Usa `Target::parse_loose()` cuando aceptes abreviaturas humanas de CLI (`linux`, `musl`, `msvc`, `mingw`, `macos`, `ios-sim`, `android`, `ohos`, `wasi`).

### API

| grupo | métodos en `Target` |
| :--- | :--- |
| **Core** | `parse`, `parse_loose`, `from_triple`, `host`, `as_str`, `lexicon`, `qualifier` |
| **Plataforma y ABI** | `os`, `libc`, `endian`, `pointer_width`, `windows_abi`, `wasm_abi`, `apple_sdk`, `is_*`, `exe_suffix`, `dylib_suffix`, `staticlib_suffix` |
| **Toolchains** | `rust_triple`, `rust_cfg`, `llvm_triple`, `clang_extra_args`, `gnu_triple`, `ziglang_triple`, `lld_flavor`, `cargo_env_suffix`, `cc_rs_env_suffix`, `cmake_system_name`, `cmake_system_processor` |
| **Distros y SDKs** | `debian_arch`, `alpine_arch`, `msvc_arch`, `apple_arch`, `android_abi`, `ohos_abi` |
| **Ecosistemas** | `node_platform`/`arch`, `python_platform_tag`, `golang_os`/`arch`, `jvm_os`/`arch`/`classifier`, `dotnet_rid`, `kotlin_native_target`, `dart_os`/`arch`, `ruby_platform`, `luajit_os`/`arch`, `oci_platform` |

## ⚖️ Licencia

Con licencia dual bajo [Apache-2.0](https://github.com/cross-toolchains/xtarget/blob/main/LICENSE-APACHE) o [MIT](https://github.com/cross-toolchains/xtarget/blob/main/LICENSE-MIT), a tu elección.
