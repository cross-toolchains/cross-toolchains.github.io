---
title: "xdroid"
description: "Récupérateur de sysroot Android NDK avec bibliothèques d'exécution LLVM par ABI et wrapper Clang."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xdroid/README.md"
---

> **Source :** [`cross-toolchains/xsysroot/crates/xdroid/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xdroid/README.md)
**Compilez en mode croisé vers Android de n'importe où.**

Télécharge et déploie des sysroots Android NDK minimaux directement depuis le dépôt public de Google —
sans Android Studio, sans `sdkmanager`, sans Java et sans aucune redistribution.

```console
$ xdroid splat
Do you accept the license at https://developer.android.com/studio/terms (yes | no)?
yes
license accepted!
  Index   [ 1s] █████████████████████████████████   1.41 MiB/  1.41 MiB  📥  downloaded
  Sysroot [ 9s] █████████████████████████████████ 133.32 MiB/133.32 MiB  📦    splatted

$ ~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang -o hello hello.c
$ file hello
hello: ELF 64-bit LSB pie executable, ARM aarch64, dynamically linked, interpreter /system/bin/linker64
```

_Un sysroot Android NDK complet et prêt pour l'édition de liens en une dizaine de secondes — en ne téléchargeant que **~47 Mio** au lieu de ~800 Mio._

---

[xwin](https://github.com/Jake-Shadle/xwin) a permis de cibler Windows depuis une CI Linux/macOS, et [xmac](https://github.com/cross-toolchains/xmac) a transposé le même modèle à macOS. **xdroid applique la même idée à Android** : Google distribue des archives `.zip` autonomes du NDK Android depuis `dl.google.com` **sans authentification** et avec prise en charge complète de HTTP `Range`. `xdroid` lit uniquement le Central Directory du ZIP distant (~1,4 Mio), ne télécharge **que la plage d'octets de ~45 Mio correspondant à `sysroot/`** (en ignorant `lldb`, `clang`, Python et les outils hôtes — **94 % de bande passante économisée**), extrait le `sysroot/` portable dans le même processus et génère des wrappers `clang` / `clang++` prêts à l'emploi pour les quatre ABI Android.

| | téléchargement | nécessite Android Studio | nécessite `sdkmanager` / JDK |
| :--- | :--- | :---: | :---: |
| Android Studio + SDK Manager | ~2 Gio + JDK | ✅ oui | ✅ oui |
| Android NDK `.zip` complet | ~800 Mio | ❌ non | ❌ non |
| **xdroid** (HTTP Range `sysroot/` uniquement) | **~ 47 Mio** | **❌ non** | **❌ non** |

Parce que chaque machine télécharge l'archive NDK officielle directement depuis `dl.google.com`, `xdroid` n'héberge ni ne redistribue jamais aucun fichier Google. Les utilisateurs acceptent le contrat de licence du SDK Android de Google (`--accept-license`) avant le téléchargement.

## 📦 Installation

### Depuis un binaire

```sh
cargo binstall xdroid
```

### Depuis une archive tar

Téléchargez une archive précompilée depuis [Releases](https://github.com/cross-toolchains/xsysroot/releases) :

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xdroid-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Depuis les sources

```sh
cargo install xdroid --locked
cargo install xdroid
```

`xdroid` est un binaire unique autonome (pur Rust avec `ureq` + `zip` — aucun `curl` ou `unzip` requis). Pour effectuer une compilation croisée avec les wrappers générés, vous n'avez besoin que de LLVM `clang` et `lld` dans votre `PATH`.

## 🚀 Utilisation

```sh
# Mode interactif : invite à accepter la licence du SDK Android et déploie dans ~/.cache/xdroid/splat
xdroid splat

# Ligne unique pour CI (ou définissez XDROID_ACCEPT_LICENSE=1)
xdroid splat --accept-license

# Épingler la version du NDK, le niveau d'API Android et un répertoire de sortie personnalisé
xdroid splat --accept-license --ndk r27c --api 24 --output /opt/android-sysroot

# Pré-télécharger uniquement l'archive sysroot de ~47 Mio dans ~/.cache/xdroid/dl (ex. cache de couche Docker)
xdroid download --accept-license

# Lister les versions NDK connues et les URL officielles de téléchargement Google
xdroid list
```

### Options (`xdroid splat`)

| option | description | défaut |
| :--- | :--- | :--- |
| `--accept-license` | Accepter le contrat de licence du SDK Android (ou `XDROID_ACCEPT_LICENSE=1`) | invite interactive dans un TTY |
| `--ndk <VERSION>` | Étiquette de version officielle du NDK Android | `r27c` |
| `--api <LEVEL>` | Niveau d'API Android minimal pour les wrappers de compilateur générés | `24` |
| `--output <DIR>` | Répertoire de destination pour `sysroot/` et les wrappers `bin/` | `<cache-dir>/splat` |
| `--cache-dir <DIR>` | Répertoire racine du cache (les mini-archives téléchargées vont dans `<cache-dir>/dl`) | `~/.cache/xdroid` |
| `--clang <PATH>` | Binaire LLVM `clang` explicite pour exécuter les wrappers générés | détecté automatiquement |
| `-v, --verbose` | Afficher les chemins résolus de `sysroot/` et `bin/` après le déploiement | `false` |

### Arborescence de sortie

```text
~/.cache/xdroid/
├── dl/
│   └── android-ndk-r27c-<host>-sysroot.zip      # tranche sysroot en cache (~47 Mio)
└── splat/                                       # répertoire --output par défaut
    ├── sysroot/
    │   └── usr/
    │       ├── include/                         # en-têtes Bionic C, POSIX, Android et C++
    │       └── lib/
    │           ├── aarch64-linux-android/       # stubs .so API 21–35, crt*.o, libc++
    │           ├── arm-linux-androideabi/
    │           ├── i686-linux-android/
    │           └── x86_64-linux-android/
    └── bin/
        ├── aarch64-linux-android24-clang        # wrappers clang/clang++ pour les 4 ABI
        ├── aarch64-linux-android24-clang++
        ├── armv7a-linux-androideabi24-clang
        ├── armv7a-linux-androideabi24-clang++
        ├── i686-linux-android24-clang
        ├── i686-linux-android24-clang++
        ├── x86_64-linux-android24-clang
        └── x86_64-linux-android24-clang++
```

## 🛠 Compilation croisée

### C / C++ (shell, Make, Ninja)

```sh
~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang -o hello hello.c
~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang++ -shared -fPIC -o libfoo.so foo.cpp
```

### Cargo / Rust

```sh
rustup target add aarch64-linux-android

export CARGO_TARGET_AARCH64_LINUX_ANDROID_LINKER=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang
export CC_aarch64_linux_android=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang
export CXX_aarch64_linux_android=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang++

cargo build --target aarch64-linux-android --release
```

Ou sans configuration via [`xforge`](https://crates.io/crates/xforge) :

```sh
xforge build --target aarch64-linux-android --accept-android-license --release
```

### CMake

```sh
cmake -B build -G Ninja \
  -DCMAKE_SYSTEM_NAME=Android \
  -DCMAKE_SYSTEM_VERSION=24 \
  -DCMAKE_ANDROID_ARCH_ABI=arm64-v8a \
  -DCMAKE_SYSROOT=~/.cache/xdroid/splat/sysroot \
  -DCMAKE_C_COMPILER=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang \
  -DCMAKE_CXX_COMPILER=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang++
cmake --build build
```

### Go (CGO)

```sh
CGO_ENABLED=1 GOOS=android GOARCH=arm64 \
  CC=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang \
  go build -o hello .
```

## ⚙️ Fonctionnement

```text
dl.google.com ──► HEAD android-ndk-r27c-<host>.zip        (content-length : ~797 Mio)
                        │
                        ▼
                  Range : derniers 64 Kio + Central Directory  (~1,4 Mio)
                        │  filtre : */toolchains/llvm/prebuilt/*/sysroot/*
                        ▼
                  Range : plage d'octets sysroot fusionnée     (~45,2 Mio, 1 requête)
                        │
                        ▼
                  réassemblage d'un mini .zip valide dans dl/ ──► extraction zip en processus ──► splat/sysroot/
```

Au lieu de télécharger l'intégralité de l'archive NDK de ~800 Mio (dont la majeure partie est constituée d'une chaîne d'outils hôte LLVM/LLDB/Python), `xdroid` analyse l'End of Central Directory et le Central Directory du ZIP distant via HTTP `Range`, fusionne toutes les plages d'entrées `sysroot/` correspondantes en une seule requête HTTP `Range`, réécrit un mini `.zip` autonome dans `<cache-dir>/dl/` et l'extrait directement dans le même processus à l'aide du crate `zip`.

## 📚 Contenu du sysroot (et ce qui n'y est pas)

Le `sysroot/` extrait contient tout le nécessaire pour compiler et lier des exécutables ELF Android natifs et des bibliothèques JNI `.so` pour `aarch64`, `armv7a`, `i686` et `x86_64` :
- En-têtes Bionic C/POSIX, en-têtes UAPI du noyau Linux et en-têtes du NDK Android (`<android/log.h>`, `<vulkan/vulkan.h>`, OpenGL ES, etc.)
- Stubs de liaison `.so` par niveau d'API (`libc.so`, `libm.so`, `libdl.so`, `liblog.so`, `libz.so`, `libandroid.so`, etc.)
- Objets de démarrage `crtbegin_*.o` / `crtend_*.o` et `libc++` (`libc++_shared.so`, `libc++_static.a`)

Non inclus (hors du périmètre de la compilation croisée native) : Android Studio, `sdkmanager`, `adb`, `d8`, Gradle, Java/JDK ou les outils d'empaquetage `.apk`/`.aab`.

## 🦀 Bibliothèque

```sh
cargo add xdroid --no-default-features
```

```toml
[dependencies]
xdroid = { version = "0.1", default-features = false }
```

```rust
use xdroid::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    ndk_version: "r27c".to_string(),
    api_level: 24,
    output_dir: splat::default_splat_dir(&cache_dir),
    cache_dir,
    clang_bin: None,
    accept_license: true,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ Licence et mentions légales

L'_outil_ `xdroid` est sous double licence au choix [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xdroid/LICENSE-APACHE) ou [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xdroid/LICENSE-MIT).

Le sysroot NDK qu'il télécharge appartient à Google et est soumis au [Contrat de licence du kit de développement logiciel Android de Google](https://developer.android.com/studio/terms). `xdroid` n'héberge, ne met en miroir ni ne redistribue **aucun** fichier Google ou Android — exécutez `xdroid` directement dans votre environnement local ou tâche CI plutôt que de commiter ou redistribuer le sysroot extrait. `xdroid` communique uniquement avec `dl.google.com`.

Ce projet n'est ni affilié à ni approuvé par Google LLC.
