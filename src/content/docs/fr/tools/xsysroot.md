---
title: "xsysroot"
description: "Gestionnaire de sysroots et SDK cibles sans Docker pour Linux, macOS, iOS, Android, OpenHarmony et Windows."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/README.md"
---

> **Source :** [`cross-toolchains/xsysroot/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/README.md)
**Des sysroots cibles minimaux et hermétiques pour la compilation croisée — de n'importe où.**

Monorepo pur Rust de récupérateurs de sysroot en binaire unique pour Android, macOS, iOS, Linux (`glibc` et `musl`), Windows (`msvc` et `mingw`) et OpenHarmony —
sans Docker, sans IDE lourd et sans aucune redistribution.

---

## 🧰 Crates

| crate | cible | source amont | téléchargement typique |
| :--- | :--- | :--- | :---: |
| [**`xdroid`**](/fr/tools/xdroid/) | Android (`aarch64`/`armv7a`/`i686`/`x86_64`) | `.zip` Google NDK (HTTP Range `sysroot/` uniquement) | **~ 47 Mio** |
| [**`xmac`**](/fr/tools/xmac/) | macOS (`arm64` / `x86_64`) | CDN public CLT d'Apple (`xar -> pbzx -> cpio`) | **~ 56 Mio** |
| [**`xios`**](/fr/tools/xios/) | iOS / Simulateur iOS (`arm64` / `x86_64`) | `Xcode.xip` / `Xcode.app` fourni par l'utilisateur | local |
| [**`xlinux`**](/fr/tools/xlinux/) | Linux (`glibc 2.28/2.31/2.36` & `musl`) | `.deb` Debian / `.apk` Alpine | **~ 9–11 Mio** |
| [**`xohos`**](/fr/tools/xohos/) | OpenHarmony (`aarch64` / `armv7` / `x86_64`) | Miroir public du SDK OpenHarmony | en flux (streaming) |
| [**`xwindows`**](/fr/tools/xwindows/) | Windows (`msvc` & `gnullvm` / `gnu`) | Microsoft VS Build Tools (`xwin`) & `llvm-mingw` (HTTP Range) | **~ 27 Mio** (MinGW) |
| [**`xsysroot`**](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xsysroot) | CLI unifiée et bibliothèque façade | Répartit toutes les plateformes ci-dessus | — |

## 📦 Installation

Installez la CLI unifiée `xsysroot` (ou n'importe quel crate individuel : `xdroid`, `xmac`, `xios`, `xlinux`, `xohos`, `xwindows`).

### Depuis un binaire

```sh
cargo binstall xsysroot
```

### Depuis une archive tar

Téléchargez une archive précompilée depuis [Releases](https://github.com/cross-toolchains/xsysroot/releases) :

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xsysroot-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Depuis les sources

```sh
cargo install xsysroot --locked
# ou
cargo install xsysroot
```

## 🚀 Démarrage rapide

```sh
# Lister toutes les plateformes prises en charge
xsysroot list

# Déployer un sysroot cible
xsysroot splat android --accept-license
xsysroot splat macos   --accept-license
xsysroot splat linux   --target x86_64-unknown-linux-gnu.2.31
xsysroot splat ohos
xsysroot splat windows --target x86_64-pc-windows-msvc --accept-license
xsysroot splat windows --target x86_64-pc-windows-gnullvm
xsysroot splat ios     --from /path/to/Xcode.xip
```

## 🦀 Bibliothèque

```sh
cargo add xsysroot --no-default-features
```

```toml
[dependencies]
xsysroot = { version = "0.1", default-features = false }
```

```rust
use xsysroot::xwindows::{splat::{self, SplatOptions}, target::WindowsTarget};

let target = WindowsTarget::parse("x86_64-pc-windows-gnullvm")?;
let opts = SplatOptions::for_target(target);
splat::run_splat(&opts)?;
```

## ⚖️ Licence et mentions légales

Tous les outils de ce dépôt sont sous double licence au choix [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-APACHE) ou [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-MIT).

`xsysroot` n'héberge, ne met en miroir ni ne redistribue **aucun** fichier SDK ou NDK tiers. Chaque machine télécharge directement depuis les fournisseurs en amont selon leurs conditions de licence respectives.
