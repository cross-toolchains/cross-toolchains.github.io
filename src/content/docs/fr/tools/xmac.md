---
title: "xmac"
description: "Récupérateur de sysroot SDK macOS pur Rust et wrapper Clang depuis le CDN public d'Apple."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xmac/README.md"
---

> **Source :** [`cross-toolchains/xsysroot/crates/xmac/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xmac/README.md)
**Compilez en mode croisé vers macOS de n'importe où.**

CLI pur Rust qui télécharge et déploie des sysroots minimaux `MacOSX.sdk` directement depuis le CDN public de mise à jour logicielle d'Apple —
sans identifiant Apple, sans Mac, sans Xcode, sans outils externes `xar`/`pbzx`/`cpio` et sans aucune redistribution.

```console
$ xmac splat
Do you accept the license at https://www.apple.com/legal/sla/ (yes | no)?
yes
license accepted!
  Catalog [ 3s] █████████████████████████████████   6.72 MiB/  6.72 MiB  📥  downloaded
  SDK     [ 6s] █████████████████████████████████ 626.58 MiB/626.58 MiB  📦    splatted

$ ~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang -o hello hello.c
$ file hello
hello: Mach-O 64-bit executable arm64
```

_Un `MacOSX.sdk` complet et prêt pour l'édition de liens en quelques secondes — en ne téléchargeant que **~56 Mio** au lieu d'une archive Xcode de plusieurs Gio._

---

[xwin](https://github.com/Jake-Shadle/xwin) a permis de cibler Windows depuis une CI Linux/macOS, et [Jarred-Sumner/xmac](https://github.com/Jarred-Sumner/xmac) a ouvert la voie en récupérant `MacOSX.sdk` depuis le CDN public d'Apple. **Cette version de `xmac` est une implémentation Rust autonome en binaire unique** : elle récupère le catalogue public de mises à jour logicielles d'Apple (`swscan.apple.com`), télécharge uniquement le sous-paquet autonome `CLTools_macOS*_SDK.pkg` de **~56 Mio** **sans authentification**, décompresse les couches Apple `xar -> pbzx -> cpio` entièrement dans le même processus et génère des wrappers `clang` / `clang++` prêts à l'emploi pour `arm64` et `x86_64`.

| | téléchargement | nécessite un Apple ID | nécessite un Mac |
| :--- | :--- | :---: | :---: |
| Xcode `.xip` | 3 – 8 Gio | ✅ oui | ✅ oui |
| Command Line Tools `.dmg` | ~ 1 Gio | ✅ oui | ✅ oui |
| **xmac** (sous-paquet CLT SDK) | **~ 56 Mio** | **❌ non** | **❌ non** |

Parce que chaque machine télécharge le paquet SDK directement depuis le CDN public d'Apple, `xmac` n'héberge ni ne redistribue jamais aucun fichier Apple. Les utilisateurs acceptent le contrat de licence logicielle d'Apple (`--accept-license`) avant le téléchargement.

## 📦 Installation

### Depuis un binaire

```sh
cargo binstall xmac
```

### Depuis une archive tar

Téléchargez une archive précompilée depuis [Releases](https://github.com/cross-toolchains/xsysroot/releases) :

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xmac-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Depuis les sources

```sh
cargo install xmac --locked
cargo install xmac
```

`xmac` est un binaire unique autonome (pur Rust avec `ureq`, `flate2` et `lzma-rs` — aucun binaire Bun, `xz`, `xar`, `pbzx` ou `cpio` requis). Pour effectuer une compilation croisée avec les wrappers générés, vous n'avez besoin que de LLVM `clang` et `lld` (`ld64.lld`) dans votre `PATH`.

## 🚀 Utilisation

```sh
# Mode interactif : invite à accepter la licence Apple et déploie dans ~/.cache/xmac/splat
xmac splat

# Ligne unique pour CI (ou définissez XMAC_ACCEPT_LICENSE=1)
xmac splat --accept-license

# Épingler un ID de produit spécifique du catalogue Apple et un répertoire de sortie personnalisé
xmac splat --accept-license --product 052-59890 --output /opt/mac-sdk

# Pré-télécharger uniquement le .pkg SDK de ~56 Mio dans ~/.cache/xmac/dl
xmac download --accept-license

# Lister les paquets SDK macOS CLTools disponibles dans le catalogue public d'Apple
xmac list
```

### Options (`xmac splat`)

| option | description | défaut |
| :--- | :--- | :--- |
| `--accept-license` | Accepter le contrat de licence logicielle d'Apple (ou `XMAC_ACCEPT_LICENSE=1`) | invite interactive dans un TTY |
| `--product <ID>` | ID de produit spécifique du catalogue de mises à jour Apple | dernier disponible |
| `--output <DIR>` | Répertoire de destination pour `MacOSX.sdk` et les wrappers `bin/` | `<cache-dir>/splat` |
| `--cache-dir <DIR>` | Répertoire racine du cache (les archives `.pkg` vont dans `<cache-dir>/dl`) | `~/.cache/xmac` |
| `--clang <PATH>` | Binaire LLVM `clang` explicite pour exécuter les wrappers générés | détecté automatiquement |
| `-v, --verbose` | Afficher les chemins résolus de `MacOSX.sdk` et `bin/` après le déploiement | `false` |

### Arborescence de sortie

```text
~/.cache/xmac/
├── dl/
│   └── CLTools_<product>_macOSNMOS_SDK.pkg      # paquet SDK Apple en cache (~56 Mio)
└── splat/                                       # répertoire --output par défaut
    ├── MacOSX.sdk/
    │   ├── SDKSettings.json
    │   ├── usr/include/                         # en-têtes C, POSIX, Darwin et libc++
    │   ├── usr/lib/                             # libSystem.tbd et bibliothèques stub système
    │   └── System/Library/Frameworks/           # Cocoa, CoreFoundation, Metal, etc. (.tbd)
    └── bin/
        ├── aarch64-apple-darwin-clang           # wrappers clang/clang++ pour arm64 et x86_64
        ├── aarch64-apple-darwin-clang++
        ├── x86_64-apple-darwin-clang
        └── x86_64-apple-darwin-clang++
```

## 🛠 Compilation croisée

### C / C++ / Objective-C (shell, Make, Ninja)

```sh
~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang -framework CoreFoundation -o hello hello.c
~/.cache/xmac/splat/bin/x86_64-apple-darwin-clang++ -o app main.cpp
```

### Cargo / Rust

```sh
rustup target add aarch64-apple-darwin

export SDKROOT=~/.cache/xmac/splat/MacOSX.sdk
export CARGO_TARGET_AARCH64_APPLE_DARWIN_LINKER=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang
export CC_aarch64_apple_darwin=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang
export CXX_aarch64_apple_darwin=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang++

cargo build --target aarch64-apple-darwin --release
```

Ou sans configuration via [`xforge`](https://crates.io/crates/xforge) :

```sh
xforge build --target aarch64-apple-darwin --accept-apple-license --release
```

### CMake

```sh
cmake -B build -G Ninja \
  -DCMAKE_SYSTEM_NAME=Darwin \
  -DCMAKE_OSX_SYSROOT=~/.cache/xmac/splat/MacOSX.sdk \
  -DCMAKE_C_COMPILER=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang \
  -DCMAKE_CXX_COMPILER=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang++
cmake --build build
```

### Go (CGO)

```sh
CGO_ENABLED=1 GOOS=darwin GOARCH=arm64 \
  CC=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang \
  go build -o hello .
```

## ⚙️ Fonctionnement

```text
swscan.apple.com ──► catalogue public de mises à jour logicielles (.sucatalog XML plist)
                        │  localise le dernier CLTools_macOS*_SDK.pkg
                        ▼
swcdn.apple.com  ──► CLTools_macOS*_SDK.pkg           (~56 Mio, sans authentification)
                        │
                        ▼
                     xar (TOC zlib) ──► pbzx (XZ par morceaux) ──► cpio (ODC)
                                                                       │
                                                                       ▼
                                                            splat/MacOSX.sdk/ + bin/
```

`xmac` analyse les trois couches de conteneurs Apple (`xar`, `pbzx` et `cpio`) en pur Rust, en écrivant l'arborescence `MacOSX*.sdk/` décompressée en flux directement sur disque avec les liens symboliques et les permissions intacts.

## 📚 Contenu du SDK (et ce qui n'y est pas)

`MacOSX.sdk` contient les en-têtes, les module maps et les tables de symboles `.tbd` (Text-Based Stub) pour toutes les bibliothèques et frameworks système de macOS — tout ce dont LLVM `clang` + `ld64.lld` a besoin pour compiler et lier des exécutables Mach-O complets et des bibliothèques `.dylib` pour `aarch64-apple-darwin` et `x86_64-apple-darwin`.

Non inclus (outils spécifiques à macOS non fournis dans le sous-paquet SDK) : `codesign`, `xcodebuild`, `actool`, `ibtool` et le compilateur Swift. Pour la signature de code et la notarisation depuis Linux/Windows, consultez [`xsign`](https://crates.io/crates/xsign) / [`apple-codesign`](https://crates.io/crates/apple-codesign).

## 🦀 Bibliothèque

```sh
cargo add xmac --no-default-features
```

```toml
[dependencies]
xmac = { version = "0.1", default-features = false }
```

```rust
use xmac::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    product_id: None,
    output_dir: splat::default_splat_dir(&cache_dir),
    cache_dir,
    clang_bin: None,
    accept_license: true,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ Licence et mentions légales

L'_outil_ `xmac` est sous double licence au choix [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xmac/LICENSE-APACHE) ou [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xmac/LICENSE-MIT).

Le SDK qu'il télécharge appartient à Apple et est soumis au [Contrat de licence logicielle d'Apple](https://www.apple.com/legal/sla/). `xmac` n'héberge, ne met en miroir ni ne redistribue **aucun** fichier Apple — exécutez `xmac` directement dans votre environnement local ou tâche CI plutôt que de commiter ou redistribuer le SDK extrait. `xmac` communique uniquement avec `swscan.apple.com` et `swcdn.apple.com`.

Ce projet n'est ni affilié à ni approuvé par Apple Inc.
