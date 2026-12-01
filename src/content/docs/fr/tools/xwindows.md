---
title: "xwindows"
description: "Gestionnaire unifié de sysroots Windows MSVC CRT + SDK Windows et MinGW/UCRT."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xwindows/README.md"
---

> **Source :** [`cross-toolchains/xsysroot/crates/xwindows/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xwindows/README.md)
**Compilez en mode croisé vers Windows (MSVC et MinGW/UCRT) de n'importe où.**

CLI et bibliothèque pur Rust qui télécharge et déploie des sysroots minimaux Windows MSVC CRT + SDK Windows (adapté de [`Jake-Shadle/xwin`](https://github.com/Jake-Shadle/xwin)) **et** des sysroots minimaux MinGW / UCRT depuis [`mstorsjo/llvm-mingw`](https://github.com/mstorsjo/llvm-mingw) via HTTP `Range` —
sans machine Windows, sans programme d'installation Visual Studio, sans Docker et sans aucune redistribution.

```console
$ xwindows splat --target x86_64-pc-windows-msvc --accept-license
$ ~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-clang -o hello.exe hello.c
$ file hello.exe
hello.exe: PE32+ executable (console) x86-64, for MS Windows

$ xwindows splat --target aarch64-pc-windows-gnullvm
$ ~/.cache/xwindows/splat/aarch64-pc-windows-gnullvm/bin/aarch64-pc-windows-gnullvm-clang -o hello_arm64.exe hello.c
$ file hello_arm64.exe
hello_arm64.exe: PE32+ executable (console) Aarch64, for MS Windows
```

_Les deux ABI **MSVC** (`*-pc-windows-msvc`) et **MinGW / UCRT** (`*-pc-windows-gnullvm` / `*-pc-windows-gnu`) dans un seul outil Rust autonome._

---

`xwindows` unifie les deux ABI de compilation croisée Windows sous le même flux de travail `xsysroot` :

| ABI | cibles | source amont | invite de licence |
| :--- | :--- | :--- | :---: |
| **MSVC** | `x86_64`, `aarch64`, `i686` (`*-pc-windows-msvc`) | Manifeste Microsoft Visual Studio Build Tools (adapté de [`xwin`](https://github.com/Jake-Shadle/xwin)) | `--accept-license` |
| **MinGW / UCRT** | `x86_64`, `aarch64`, `i686`, `armv7` (`*-pc-windows-gnullvm` / `-gnu`) | [`mstorsjo/llvm-mingw`](https://github.com/mstorsjo/llvm-mingw) (HTTP `Range` `sysroot` uniquement) | open source |

Parce que chaque machine télécharge directement depuis le CDN de Microsoft ou GitHub Releases, `xwindows` n'héberge ni ne redistribue jamais aucun fichier SDK tiers.

## 📦 Installation

### Depuis un binaire

```sh
cargo binstall xwindows
```

### Depuis une archive tar

Téléchargez une archive précompilée depuis [Releases](https://github.com/cross-toolchains/xsysroot/releases) :

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xwindows-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Depuis les sources

```sh
cargo install xwindows --locked
cargo install xwindows
```

Pour compiler et lier avec les wrappers générés, vous n'avez besoin que de LLVM `clang` et `lld` (`lld-link` / `ld.lld`) dans votre `PATH` (ou gérés via [`xllvm`](https://crates.io/crates/xllvm)).

## 🚀 Utilisation

```sh
# Lister toutes les cibles Windows prises en charge (MSVC + MinGW/UCRT)
xwindows list

# Déployer le MSVC CRT + SDK Windows x86_64 (invite de licence interactive)
xwindows splat --target x86_64-pc-windows-msvc

# Ligne unique pour CI pour MSVC (ou définissez XWINDOWS_ACCEPT_LICENSE=1)
xwindows splat --target aarch64-pc-windows-msvc --accept-license

# Déployer le sysroot minimal MinGW / UCRT via HTTP Range (aucune invite de licence requise)
xwindows splat --target x86_64-pc-windows-gnullvm
xwindows splat --target aarch64-pc-windows-gnullvm

# Associer avec le LLVM géré de couche 2 (xllvm)
xwindows splat --target x86_64-pc-windows-msvc --accept-license --clang "$(xllvm path --managed)"

# Pré-télécharger les paquets dans ~/.cache/xwindows sans déployer
xwindows download --target x86_64-pc-windows-gnullvm
```

### Options (`xwindows splat`)

| option | description | défaut |
| :--- | :--- | :--- |
| `-t, --target <TRIPLE>` | Triplet cible (`x86_64-pc-windows-msvc`, `aarch64-pc-windows-gnullvm`, …) | `x86_64-pc-windows-msvc` |
| `--output <DIR>` | Répertoire de destination pour le sysroot et les wrappers `bin/` | `<cache-dir>/splat/<target>` |
| `--cache-dir <DIR>` | Répertoire racine du cache | `~/.cache/xwindows` |
| `--clang <PATH>` | Binaire LLVM `clang` explicite pour exécuter les wrappers générés | détecté automatiquement |
| `--accept-license` | Accepter la licence Microsoft pour MSVC (`XWINDOWS_ACCEPT_LICENSE=1`) | invite interactive dans un TTY |
| `--sdk-version <VER>` | Version spécifique du SDK Windows (MSVC) | dernière disponible |
| `--crt-version <VER>` | Version spécifique du MSVC CRT (MSVC) | dernière disponible |
| `--include-atl` | Inclure les en-têtes et bibliothèques Active Template Library (MSVC) | `false` |
| `--use-winsysroot-style` | Utiliser la disposition `clang-cl /winsysroot` (MSVC) | `false` |
| `--mingw-release <TAG>` | Étiquette de version `mstorsjo/llvm-mingw` en amont (MinGW) | `20261117` |
| `--crt <ucrt\|msvcrt>` | Variante d'exécution C MinGW | `ucrt` |
| `-v, --verbose` | Afficher les chemins résolus du sysroot et des wrappers après le déploiement | `false` |

### Arborescence de sortie

```text
~/.cache/xwindows/
├── msvc/                                               # manifestes et charges utiles Microsoft VS en cache
├── dl/
│   └── llvm-mingw-<release>-ucrt-<arch>-sysroot.zip    # cache mini-zip HTTP Range
└── splat/
    ├── x86_64-pc-windows-msvc/
    │   ├── crt/                                        # en-têtes et bibliothèques MSVC CRT
    │   ├── sdk/                                        # SDK Windows (ucrt / um / shared)
    │   └── bin/
    │       ├── x86_64-pc-windows-msvc-clang
    │       ├── x86_64-pc-windows-msvc-clang++
    │       ├── x86_64-pc-windows-msvc-clang-cl
    │       └── x86_64-pc-windows-msvc-lld-link
    └── x86_64-pc-windows-gnullvm/
        ├── sysroot/                                    # en-têtes, bibliothèques, libc++ et builtins MinGW-w64 UCRT
        └── bin/
            ├── x86_64-pc-windows-gnullvm-clang
            └── x86_64-pc-windows-gnullvm-clang++
```

## 🛠 Compilation croisée

### C / C++ (MSVC & MinGW)

```sh
# MSVC
~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-clang -o hello.exe hello.c
~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-clang++ -o app.exe main.cpp

# MinGW / UCRT
~/.cache/xwindows/splat/x86_64-pc-windows-gnullvm/bin/x86_64-pc-windows-gnullvm-clang -o hello.exe hello.c
~/.cache/xwindows/splat/x86_64-pc-windows-gnullvm/bin/x86_64-pc-windows-gnullvm-clang++ -o app.exe main.cpp
```

### Cargo / Rust

```sh
# Windows MSVC
rustup target add x86_64-pc-windows-msvc
export CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_LINKER=~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-lld-link
export CC_x86_64_pc_windows_msvc=~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-clang-cl
cargo build --target x86_64-pc-windows-msvc --release

# Windows MinGW / UCRT (gnullvm)
rustup target add x86_64-pc-windows-gnullvm
export CARGO_TARGET_X86_64_PC_WINDOWS_GNULLVM_LINKER=~/.cache/xwindows/splat/x86_64-pc-windows-gnullvm/bin/x86_64-pc-windows-gnullvm-clang
export CC_x86_64_pc_windows_gnullvm=~/.cache/xwindows/splat/x86_64-pc-windows-gnullvm/bin/x86_64-pc-windows-gnullvm-clang
cargo build --target x86_64-pc-windows-gnullvm --release
```

## 🦀 Bibliothèque

```sh
cargo add xwindows --no-default-features
```

```toml
[dependencies]
xwindows = { version = "0.1", default-features = false }
```

```rust
use xwindows::splat::{self, SplatOptions};
use xwindows::target::WindowsTarget;

let target = WindowsTarget::parse("x86_64-pc-windows-gnullvm")?;
let opts = SplatOptions::for_target(target);
splat::run_splat(&opts)?;
```

## ⚖️ Licence et mentions légales

L'_outil_ `xwindows` est sous double licence au choix [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-APACHE) ou [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-MIT).

Le moteur de récupération, de décompression et de déploiement du MSVC CRT et du SDK Windows dans `src/msvc/` est adapté de [**Jake-Shadle/xwin**](https://github.com/Jake-Shadle/xwin) (sous double licence Apache-2.0 OU MIT).

Les fichiers Microsoft CRT et Windows SDK téléchargés pour les cibles `*-pc-windows-msvc` sont soumis à la [licence Visual Studio / Windows SDK de Microsoft](https://go.microsoft.com/fwlink/?LinkId=2086102). Les sysroots MinGW/UCRT sont récupérés directement depuis [`mstorsjo/llvm-mingw`](https://github.com/mstorsjo/llvm-mingw) sous ses licences open source. `xwindows` n'héberge, ne met en miroir ni ne redistribue **aucun** fichier SDK tiers.

Ce projet n'est ni affilié à ni approuvé par Microsoft Corporation.
