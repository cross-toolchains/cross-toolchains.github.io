---
title: "xtarget"
description: "Bibliothèque et CLI de normalisation des triplets de cible inter-chaînes d'outils et de mappage de métadonnées."
editUrl: "https://github.com/cross-toolchains/xtarget/edit/main/README.md"
---

> **Source :** [`cross-toolchains/xtarget/README.md`](https://github.com/cross-toolchains/xtarget/blob/main/README.md)
**Un seul triplet de cible, les conventions de chaque chaîne d'outils.**

Normalisez les triplets de cible Rust, LLVM/Clang, GNU/GCC et Zig (ainsi que les qualificateurs de version) en un unique `Target` —
et mappez-les proprement vers les options de compilateur, les valeurs `cfg` de Rust, les identifiants OS/SDK et les étiquettes de plateforme multi-langages.

[![docs.rs](https://docs.rs/xtarget/badge.svg)](https://docs.rs/xtarget)

---

`xtarget` analyse les triplets de cible Rust, LLVM/Clang, GNU/GCC et Zig (ainsi que les qualificateurs de version tels que `.2.31`, `android24` et `ios16.0`) en une unique valeur `Target` et dérive les projections en aval à la demande — vérifié par rapport à `rustc --print cfg` sur l'ensemble des 331 cibles Rust intégrées.

## 📦 Installation

### Depuis un binaire

```sh
cargo binstall xtarget
```

### Depuis une archive

Téléchargez une archive précompilée depuis [Releases](https://github.com/cross-toolchains/xtarget/releases), ou extrayez-la directement :

```sh
curl -fsSL https://github.com/cross-toolchains/xtarget/releases/latest/download/xtarget-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Depuis les sources

```sh
cargo install xtarget --locked
# ou sans --locked
cargo install xtarget
```

## 🚀 Utilisation

```console
# Afficher le triplet hôte normalisé
$ xtarget host
aarch64-apple-darwin

# Interroger un seul champ (code de sortie non nul si non défini ; passez --allow-empty pour outrepasser)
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

# Inspecter toutes les métadonnées (tableau lisible ou --json ; hôte par défaut)
$ xtarget info x86_64-linux-gnu.2.31 --json
{
  "triple": "x86_64-unknown-linux-gnu",
  "os": "linux",
  "libc": "glibc",
  "debian_arch": "amd64",
  "python_platform_tag": "manylinux_2_31_x86_64",
  ...
}

# Exporter les variables pour un shell ou la CI (sh, powershell, github-env, github-output, json)
$ xtarget env --format github-output aarch64-apple-darwin
triple=aarch64-apple-darwin
os=macos
apple_sdk=MacOSX
apple_arch=arm64
oci_platform=darwin/arm64
...
```

## 🦀 Bibliothèque

```sh
cargo add xtarget --no-default-features
# avec prise en charge optionnelle de `serde`
cargo add xtarget --no-default-features --features serde
```

```toml
[dependencies]
xtarget = { version = "0.1", default-features = false }
# Prise en charge optionnelle de `serde` :
# xtarget = { version = "0.1", default-features = false, features = ["serde"] }
```

```rust
use std::process::Command;
use xtarget::{Libc, Target, TargetOs};

let target = Target::parse("riscv64-linux-gnu")?;

// Router les sysroots selon (os, libc) orthogonaux plutôt que par correspondance de chaînes
match (target.os(), target.libc()) {
    (TargetOs::Linux, Libc::Glibc) => println!("Debian arch: {:?}", target.debian_arch()),
    (TargetOs::Linux, Libc::Musl) => println!("Alpine arch: {:?}", target.alpine_arch()),
    (TargetOs::Windows, Libc::Msvc) => println!("MSVC arch: {:?}", target.msvc_arch()),
    _ => {}
}

// Piloter Clang / LLD directement
Command::new("clang")
    .arg("--target").arg(target.llvm_triple().as_ref())
    .args(target.clang_extra_args());

// Inspecter #[cfg(target_* = "...")] de Rust à la demande
let cfg = target.rust_cfg();
println!("arch={} os={} env={} endian={:?}", cfg.arch, cfg.os, cfg.env, cfg.endian);
```

- Utilisez `Target::parse()` pour une analyse stricte et prévisible des triplets (préserve textuellement les triplets multilib GCC génériques tels que `arm-none-eabi` et `riscv-none-elf` sans deviner un MCU).
- Utilisez `Target::parse_loose()` pour accepter les raccourcis CLI humains (`linux`, `musl`, `msvc`, `mingw`, `macos`, `ios-sim`, `android`, `ohos`, `wasi`).

### API

| groupe | méthodes sur `Target` |
| :--- | :--- |
| **Cœur** | `parse`, `parse_loose`, `from_triple`, `host`, `as_str`, `lexicon`, `qualifier` |
| **Plateforme & ABI** | `os`, `libc`, `endian`, `pointer_width`, `windows_abi`, `wasm_abi`, `apple_sdk`, `is_*`, `exe_suffix`, `dylib_suffix`, `staticlib_suffix` |
| **Chaînes d'outils** | `rust_triple`, `rust_cfg`, `llvm_triple`, `clang_extra_args`, `gnu_triple`, `ziglang_triple`, `lld_flavor`, `cargo_env_suffix`, `cc_rs_env_suffix`, `cmake_system_name`, `cmake_system_processor` |
| **Distributions & SDK** | `debian_arch`, `alpine_arch`, `msvc_arch`, `apple_arch`, `android_abi`, `ohos_abi` |
| **Écosystèmes** | `node_platform`/`arch`, `python_platform_tag`, `golang_os`/`arch`, `jvm_os`/`arch`/`classifier`, `dotnet_rid`, `kotlin_native_target`, `dart_os`/`arch`, `ruby_platform`, `luajit_os`/`arch`, `oci_platform` |

## ⚖️ Licence

Double licence au choix sous [Apache-2.0](https://github.com/cross-toolchains/xtarget/blob/main/LICENSE-APACHE) ou [MIT](https://github.com/cross-toolchains/xtarget/blob/main/LICENSE-MIT).
