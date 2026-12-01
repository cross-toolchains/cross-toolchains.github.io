---
title: "xios"
description: "Extracteur de sysroot SDK iOS appareil & simulateur et wrapper Clang."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xios/README.md"
---

> **Source :** [`cross-toolchains/xsysroot/crates/xios/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xios/README.md)
**Extrayez et déployez des sysroots SDK iOS minimaux pour la compilation croisée.**

CLI pur Rust qui extrait `iPhoneOS.sdk` et `iPhoneSimulator.sdk` depuis une archive `Xcode.xip` fournie par l'utilisateur ou un `Xcode.app` local —
sans outils externes `xar`/`pbzx`/`cpio` et sans aucune redistribution.

```console
$ xios splat
  iPhoneOS  [ 1s] █████████████████████████████████ 209.09 MiB/209.09 MiB  📦    splatted

$ ~/.cache/xios/splat/bin/aarch64-apple-ios-clang -c hello.c -o hello.o
$ file hello.o
hello.o: Mach-O 64-bit object arm64
```

---

Contrairement à `MacOSX.sdk` (qu'Apple fournit sans authentification via Command Line Tools pour [`xmac`](https://crates.io/crates/xmac)), `iPhoneOS.sdk` et `iPhoneSimulator.sdk` sont inclus exclusivement dans `Xcode.xip` / `Xcode.app`. **xios** analyse `Xcode.xip` (`xar -> pbzx -> cpio`) en pur Rust (ou lit un `Xcode.app` local sur macOS), extrait uniquement les SDK iOS portables dans `~/.cache/xios/splat` et génère des wrappers `clang` / `clang++` prêts à l'emploi pour appareil (`aarch64-apple-ios`) et simulateur (`aarch64-apple-ios-sim`, `x86_64-apple-ios`).

## 📦 Installation

### Depuis un binaire

```sh
cargo binstall xios
```

### Depuis une archive tar

Téléchargez une archive précompilée depuis [Releases](https://github.com/cross-toolchains/xsysroot/releases) :

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xios-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Depuis les sources

```sh
cargo install xios --locked
cargo install xios
```

`xios` est un binaire unique autonome (pur Rust avec `flate2` et `lzma-rs` — aucun binaire `xar`, `pbzx`, `cpio` ou `xz` requis). Pour compiler en mode croisé avec les wrappers générés, vous n'avez besoin que de LLVM `clang` et `lld` (`ld64.lld`) dans votre `PATH`.

## 🚀 Utilisation

```sh
# Sur Linux / Windows / macOS : extraire directement depuis un Xcode.xip téléchargé
xios splat --from /path/to/Xcode.xip

# Extraire également iPhoneSimulator.sdk + les wrappers du simulateur
xios splat --from /path/to/Xcode.xip --simulator

# Sur macOS : détecter automatiquement /Applications/Xcode.app local
xios splat --simulator

# Personnaliser la cible de déploiement iOS minimale et le répertoire de sortie
xios splat --from /path/to/Xcode.xip --min-ios 15.0 --output /opt/ios-sdk

# Afficher le chemin local détecté de Xcode Developer (macOS)
xios detect
```

### Options (`xios splat`)

| option | description | défaut |
| :--- | :--- | :--- |
| `--from <PATH>` | Chemin vers l'archive `Xcode.xip` ou le répertoire `Xcode.app` | détection auto du Xcode local (macOS) |
| `--output <DIR>` | Répertoire de destination pour les SDK extraits et les wrappers `bin/` | `~/.cache/xios/splat` |
| `--min-ios <VER>` | Cible de déploiement iOS minimale pour les wrappers générés | `13.0` |
| `--simulator` | Extraire également `iPhoneSimulator.sdk` et les wrappers du simulateur | `false` |
| `--clang <PATH>` | Binaire LLVM `clang` explicite pour exécuter les wrappers générés | détecté automatiquement |
| `-v, --verbose` | Afficher les chemins résolus des SDK et des wrappers après le déploiement | `false` |

### Arborescence de sortie

```text
~/.cache/xios/splat/
├── iPhoneOS.sdk/                                # SDK appareil (en-têtes + stubs .tbd)
├── iPhoneSimulator.sdk/                         # SDK simulateur (si --simulator est défini)
└── bin/
    ├── aarch64-apple-ios-clang                  # wrappers appareil (arm64)
    ├── aarch64-apple-ios-clang++
    ├── aarch64-apple-ios-sim-clang              # wrappers simulateur (arm64)
    ├── aarch64-apple-ios-sim-clang++
    ├── x86_64-apple-ios-clang                   # wrappers simulateur (x86_64)
    └── x86_64-apple-ios-clang++
```

## 🛠 Compilation croisée

### Cargo / Rust

```sh
rustup target add aarch64-apple-ios

export SDKROOT=~/.cache/xios/splat/iPhoneOS.sdk
export IPHONEOS_DEPLOYMENT_TARGET=13.0
export CARGO_TARGET_AARCH64_APPLE_IOS_LINKER=~/.cache/xios/splat/bin/aarch64-apple-ios-clang
export CC_aarch64_apple_ios=~/.cache/xios/splat/bin/aarch64-apple-ios-clang
export CXX_aarch64_apple_ios=~/.cache/xios/splat/bin/aarch64-apple-ios-clang++

cargo build --target aarch64-apple-ios --release
```

Ou via [`xforge`](https://crates.io/crates/xforge) :

```sh
xforge build --target aarch64-apple-ios --apple-sdk ~/.cache/xios/splat/iPhoneOS.sdk --release
```

## ⚙️ Fonctionnement

```text
Xcode.xip ──► xar (TOC zlib : Content) ──► pbzx (XZ par morceaux) ──► cpio (ODC)
                                                                          │
                                        filtre : .../iPhoneOS*.sdk/**     ▼
                                                 .../iPhoneSimulator*.sdk/**
                                                                          ▼
                                                             splat/iPhoneOS.sdk + bin/
```

## 📚 Contenu du SDK (et ce qui n'y est pas)

`iPhoneOS.sdk` (et `iPhoneSimulator.sdk` lorsque `--simulator` est passé) contient les en-têtes C/Objective-C/C++, les module maps et les tables de symboles `.tbd` (Text-Based Stub) pour toutes les bibliothèques et frameworks système d'iOS (`UIKit`, `Foundation`, `CoreGraphics`, `Metal`, `Security`, etc.) — tout ce dont LLVM `clang` + `ld64.lld` a besoin pour compiler et lier des bibliothèques statiques iOS natives (`.a`), des frameworks dynamiques et des exécutables.

Non inclus : l'image iOS Simulator Runtime (pour démarrer les simulateurs), `xcodebuild`, `codesign`, `actool`, `ibtool`, le compilateur Swift ou les outils d'empaquetage/signature `.ipa`. Pour la signature de code multiplateforme, consultez [`xsign`](https://crates.io/crates/xsign) / [`apple-codesign`](https://crates.io/crates/apple-codesign).

## 🦀 Bibliothèque

```sh
cargo add xios --no-default-features
```

```toml
[dependencies]
xios = { version = "0.1", default-features = false }
```

```rust
use std::path::PathBuf;
use xios::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    from: Some(PathBuf::from("/path/to/Xcode.xip")),
    output_dir: splat::default_splat_dir(&cache_dir),
    min_ios: "16.0".to_string(),
    include_simulator: true,
    clang_bin: None,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ Licence et mentions légales

L'_outil_ `xios` est sous double licence au choix [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xios/LICENSE-APACHE) ou [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xios/LICENSE-MIT).

`xios` n'héberge, ne met en miroir ni ne redistribue **aucun** fichier Apple. Les utilisateurs fournissent leur propre archive Xcode conformément au contrat de licence Xcode et des SDK Apple.

Ce projet n'est ni affilié à ni approuvé par Apple Inc.
