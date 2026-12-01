---
title: "xohos"
description: "Récupérateur de sysroot NDK OpenHarmony et wrapper Clang pour les cibles Rust Tier-2."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xohos/README.md"
---

> **Source :** [`cross-toolchains/xsysroot/crates/xohos/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xohos/README.md)
**Compilez en mode croisé vers OpenHarmony / HarmonyOS de n'importe où.**

CLI pur Rust qui lit en flux uniquement `native-*.zip` depuis les versions publiques officielles du SDK OpenHarmony, extrait `sysroot/` en processus et génère des wrappers LLVM `clang` —
sans DevEco Studio, sans `tar`/`unzip` requis et sans aucune redistribution.

```console
$ xohos splat
  Sysroot [ 0s] █████████████████████████████████  50.33 MiB/ 50.33 MiB  📦    splatted

$ ~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang -o hello hello.c
$ file hello
hello: ELF 64-bit LSB pie executable, ARM aarch64, dynamically linked, interpreter /lib/ld-musl-aarch64.so.1
```

---

**xohos** transpose le modèle de [xwin](https://github.com/Jake-Shadle/xwin) / [xmac](https://crates.io/crates/xmac) / [xdroid](https://crates.io/crates/xdroid) à OpenHarmony (`*-unknown-linux-ohos`). Au lieu de télécharger et décompresser des bundles SDK complets de plusieurs Gio (DevEco Studio, ETS, JS, Previewer), `xohos` lit en flux l'archive `.tar.gz` officielle d'OpenHarmony, extrait uniquement `native-*.zip` (en arrêtant le flux HTTP dès qu'il a été lu), décompresse `native/sysroot/` en processus et génère des wrappers `clang` / `clang++` prêts à l'emploi pour `aarch64`, `armv7` et `x86_64`.

## 📦 Installation

### Depuis un binaire

```sh
cargo binstall xohos
```

### Depuis une archive tar

Téléchargez une archive précompilée depuis [Releases](https://github.com/cross-toolchains/xsysroot/releases) :

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xohos-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Depuis les sources

```sh
cargo install xohos --locked
cargo install xohos
```

`xohos` est un binaire unique autonome (pur Rust avec `ureq`, `flate2` et `zip` — aucun `curl`, `tar` ou `unzip` requis). Pour compiler en mode croisé avec les wrappers générés, vous n'avez besoin que de LLVM `clang` et `lld` dans votre `PATH`.

## 🚀 Utilisation

```sh
# Télécharger et déployer le sysroot OpenHarmony 6.1-Release dans ~/.cache/xohos/splat
xohos splat

# Épingler une version spécifique d'OpenHarmony et un répertoire de sortie personnalisé
xohos splat --version 6.0-Release --output /opt/ohos-sysroot

# Hors ligne : extraire depuis un fichier local native-*.zip ou ohos-sdk-*.tar.gz
xohos splat --from /path/to/native-linux-x64-6.1-Release.zip

# Pré-télécharger uniquement native-*.zip dans ~/.cache/xohos/dl
xohos download

# Lister les URL connues des versions publiques du SDK OpenHarmony
xohos list
```

### Options (`xohos splat`)

| option | description | défaut |
| :--- | :--- | :--- |
| `--version <TAG>` | Étiquette de version OpenHarmony | `6.1-Release` |
| `--from <PATH>` | Fichier local `native-*.zip` ou `ohos-sdk-*.tar.gz` (ignore le téléchargement) | téléchargement depuis le miroir officiel |
| `--output <DIR>` | Répertoire de destination pour `sysroot/` et les wrappers `bin/` | `<cache-dir>/splat` |
| `--cache-dir <DIR>` | Répertoire racine du cache (`native-*.zip` en cache va dans `<cache-dir>/dl`) | `~/.cache/xohos` |
| `--clang <PATH>` | Binaire LLVM `clang` explicite pour exécuter les wrappers générés | détecté automatiquement |
| `-v, --verbose` | Afficher les chemins résolus de `sysroot/` et `bin/` après le déploiement | `false` |

### Arborescence de sortie

```text
~/.cache/xohos/
├── dl/
│   └── ohos-native-6.1-Release.zip              # archive SDK native en cache
└── splat/                                       # répertoire --output par défaut
    ├── sysroot/
    │   └── usr/
    │       ├── include/                         # en-têtes musl C, POSIX, OpenHarmony et C++
    │       └── lib/
    │           ├── aarch64-linux-ohos/          # stubs .so, crt*.o, libc++
    │           ├── arm-linux-ohos/
    │           └── x86_64-linux-ohos/
    └── bin/
        ├── aarch64-unknown-linux-ohos-clang     # wrappers clang/clang++ pour les 3 ABI
        ├── aarch64-unknown-linux-ohos-clang++
        ├── armv7-unknown-linux-ohos-clang
        ├── armv7-unknown-linux-ohos-clang++
        ├── x86_64-unknown-linux-ohos-clang
        └── x86_64-unknown-linux-ohos-clang++
```

## 🛠 Compilation croisée

### C / C++ (shell, Make, Ninja)

```sh
~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang -o hello hello.c
~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang++ -shared -fPIC -o libfoo.so foo.cpp
```

### Cargo / Rust

```sh
rustup target add aarch64-unknown-linux-ohos

export CARGO_TARGET_AARCH64_UNKNOWN_LINUX_OHOS_LINKER=~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang
export CC_aarch64_unknown_linux_ohos=~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang
export CXX_aarch64_unknown_linux_ohos=~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang++

cargo build --target aarch64-unknown-linux-ohos --release
```

### CMake

```sh
cmake -B build -G Ninja \
  -DCMAKE_SYSTEM_NAME=OHOS \
  -DCMAKE_SYSROOT=~/.cache/xohos/splat/sysroot \
  -DCMAKE_C_COMPILER=~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang \
  -DCMAKE_CXX_COMPILER=~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang++
cmake --build build
```

## ⚙️ Fonctionnement

```text
repo.huaweicloud.com ──► flux ohos-sdk-mac-public.tar.gz
                            │  analyse gzip + POSIX tar en ligne
                            ▼  arrêt immédiat du flux après native-*.zip
                         dl/ohos-native-<ver>.zip
                            │  extraction zip en processus (filtre : */sysroot/*)
                            ▼
                         splat/sysroot/ + bin/*-clang
```

Comme `native/sysroot/` ne contient que les en-têtes et les stubs `.so` de l'architecture cible, il est 100 % indépendant de l'hôte — lire en flux l'archive SDK publique macOS (plus petite) et interrompre le téléchargement dès que `native-*.zip` est extrait évite de télécharger des gigaoctets d'outils JS/ETS/Previewer sans rapport.

## 📚 Contenu du sysroot (et ce qui n'y est pas)

Le `sysroot/` extrait contient tout le nécessaire pour compiler et lier des exécutables ELF OpenHarmony natifs et des bibliothèques N-API `.so` pour `aarch64-unknown-linux-ohos`, `armv7-unknown-linux-ohos` et `x86_64-unknown-linux-ohos` :
- En-têtes musl C/POSIX, en-têtes UAPI Linux et en-têtes d'API natives OpenHarmony (`<hilog/log.h>`, `<napi/native_api.h>`, `<rawfile/...>`, etc.)
- Stubs de liaison `.so` système, objets de démarrage `crt*.o` et `libc++`

Non inclus : DevEco Studio, compilateur ArkTS/ETS, Previewer, `hdc` ou outils d'empaquetage et de signature `.hap`/`.har`/`.app`.

## 🦀 Bibliothèque

```sh
cargo add xohos --no-default-features
```

```toml
[dependencies]
xohos = { version = "0.1", default-features = false }
```

```rust
use xohos::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    version: "5.0.0".to_string(),
    from: None,
    output_dir: splat::default_splat_dir(&cache_dir),
    cache_dir,
    clang_bin: None,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ Licence et mentions légales

L'_outil_ `xohos` est sous double licence au choix [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xohos/LICENSE-APACHE) ou [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xohos/LICENSE-MIT).

`xohos` n'héberge, ne met en miroir ni ne redistribue **aucun** fichier SDK/NDK OpenHarmony. Chaque machine télécharge les versions publiques officielles directement depuis la source amont.
