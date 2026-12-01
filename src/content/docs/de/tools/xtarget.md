---
title: "xtarget"
description: "Bibliothek und CLI für Normalisierung und Metadaten-Mapping von Cross-Toolchain-Target-Triples."
editUrl: "https://github.com/cross-toolchains/xtarget/edit/main/README.md"
---

> **Quelle:** [`cross-toolchains/xtarget/README.md`](https://github.com/cross-toolchains/xtarget/blob/main/README.md)
**Ein Target-Triple, die Konventionen jeder Toolchain.**

Normalisiert Rust-, LLVM/Clang-, GNU/GCC- und Zig-Target-Triples (einschließlich Versionsqualifikatoren) in ein einziges `Target` —
und bildet sie sauber auf Compiler-Flags, Rust-`cfg`-Werte, OS-/SDK-Bezeichner sowie sprachübergreifende Plattform-Tags ab.

[![docs.rs](https://docs.rs/xtarget/badge.svg)](https://docs.rs/xtarget)

---

`xtarget` parst Rust-, LLVM/Clang-, GNU/GCC- und Zig-Target-Triples (sowie Versionsqualifikatoren wie `.2.31`, `android24` und `ios16.0`) in einen einzigen `Target`-Wert und leitet nachgelagerte Projektionen bei Bedarf ab — verifiziert gegen `rustc --print cfg` über alle 331 eingebauten Rust-Targets hinweg.

## 📦 Installation

### Als Binärdatei

```sh
cargo binstall xtarget
```

### Aus dem Tarball

Laden Sie ein vorkompiliertes Archiv von [Releases](https://github.com/cross-toolchains/xtarget/releases) herunter oder entpacken Sie es direkt:

```sh
curl -fsSL https://github.com/cross-toolchains/xtarget/releases/latest/download/xtarget-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Aus dem Quellcode

```sh
cargo install xtarget --locked
# oder ohne --locked
cargo install xtarget
```

## 🚀 Verwendung

```console
# Normalisiertes Host-Triple ausgeben
$ xtarget host
aarch64-apple-darwin

# Einzelnes Feld abfragen (beendet mit Exit-Code ungleich null, wenn nicht gesetzt; --allow-empty zum Überschreiben übergeben)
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

# Alle Metadaten prüfen (menschenlesbare Tabelle oder --json; Standard ist Host)
$ xtarget info x86_64-linux-gnu.2.31 --json
{
  "triple": "x86_64-unknown-linux-gnu",
  "os": "linux",
  "libc": "glibc",
  "debian_arch": "amd64",
  "python_platform_tag": "manylinux_2_31_x86_64",
  ...
}

# Variablen für Shell oder CI exportieren (sh, powershell, github-env, github-output, json)
$ xtarget env --format github-output aarch64-apple-darwin
triple=aarch64-apple-darwin
os=macos
apple_sdk=MacOSX
apple_arch=arm64
oci_platform=darwin/arm64
...
```

## 🦀 Bibliothek

```sh
cargo add xtarget --no-default-features
# mit optionaler `serde`-Unterstützung
cargo add xtarget --no-default-features --features serde
```

```toml
[dependencies]
xtarget = { version = "0.1", default-features = false }
# Optionale `serde`-Unterstützung:
# xtarget = { version = "0.1", default-features = false, features = ["serde"] }
```

```rust
use std::process::Command;
use xtarget::{Libc, Target, TargetOs};

let target = Target::parse("riscv64-linux-gnu")?;

// Sysroots anhand orthogonaler (os, libc)-Kombination statt String-Matching zuweisen
match (target.os(), target.libc()) {
    (TargetOs::Linux, Libc::Glibc) => println!("Debian arch: {:?}", target.debian_arch()),
    (TargetOs::Linux, Libc::Musl) => println!("Alpine arch: {:?}", target.alpine_arch()),
    (TargetOs::Windows, Libc::Msvc) => println!("MSVC arch: {:?}", target.msvc_arch()),
    _ => {}
}

// Clang / LLD direkt ansteuern
Command::new("clang")
    .arg("--target").arg(target.llvm_triple().as_ref())
    .args(target.clang_extra_args());

// Rust #[cfg(target_* = "...")] bei Bedarf prüfen
let cfg = target.rust_cfg();
println!("arch={} os={} env={} endian={:?}", cfg.arch, cfg.os, cfg.env, cfg.endian);
```

- Verwenden Sie `Target::parse()` für striktes, vorhersagbares Triple-Parsing (behält generische GCC-Multilib-Triples wie `arm-none-eabi` und `riscv-none-elf` unverändert bei, ohne eine MCU zu erraten).
- Verwenden Sie `Target::parse_loose()`, wenn menschliche CLI-Kurzformen akzeptiert werden sollen (`linux`, `musl`, `msvc`, `mingw`, `macos`, `ios-sim`, `android`, `ohos`, `wasi`).

### API

| Gruppe | Methoden auf `Target` |
| :--- | :--- |
| **Kern** | `parse`, `parse_loose`, `from_triple`, `host`, `as_str`, `lexicon`, `qualifier` |
| **Plattform & ABI** | `os`, `libc`, `endian`, `pointer_width`, `windows_abi`, `wasm_abi`, `apple_sdk`, `is_*`, `exe_suffix`, `dylib_suffix`, `staticlib_suffix` |
| **Toolchains** | `rust_triple`, `rust_cfg`, `llvm_triple`, `clang_extra_args`, `gnu_triple`, `ziglang_triple`, `lld_flavor`, `cargo_env_suffix`, `cc_rs_env_suffix`, `cmake_system_name`, `cmake_system_processor` |
| **Distributionen & SDKs** | `debian_arch`, `alpine_arch`, `msvc_arch`, `apple_arch`, `android_abi`, `ohos_abi` |
| **Ökosysteme** | `node_platform`/`arch`, `python_platform_tag`, `golang_os`/`arch`, `jvm_os`/`arch`/`classifier`, `dotnet_rid`, `kotlin_native_target`, `dart_os`/`arch`, `ruby_platform`, `luajit_os`/`arch`, `oci_platform` |

## ⚖️ Lizenz

Dual-lizenziert wahlweise unter [Apache-2.0](https://github.com/cross-toolchains/xtarget/blob/main/LICENSE-APACHE) oder [MIT](https://github.com/cross-toolchains/xtarget/blob/main/LICENSE-MIT).
