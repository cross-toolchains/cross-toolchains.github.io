---
title: "xlinux"
description: "Compilation croisée vers Linux (glibc et musl) avec des versions de glibc épinglées, de n'importe où."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xlinux/README.md"
---

> **Source :** [`cross-toolchains/xsysroot/crates/xlinux/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xlinux/README.md)
**Compilez en mode croisé vers Linux (`glibc` et `musl`) de n'importe où.**

CLI pur Rust qui télécharge et déploie des sysroots Linux minimaux à version épinglée pour `glibc` (Debian) et `musl` (Alpine) destinés à LLVM `clang` + `lld` —
sans Docker, sans Zig, sans lourdes chaînes d'outils croisées GCC et sans aucune redistribution.

```console
$ xlinux splat --target x86_64-unknown-linux-gnu.2.31
  Index   [ 4s] █████████████████████████████████  10.58 MiB/ 10.58 MiB  📥  downloaded
  Sysroot [ 1s] █████████████████████████████████  61.50 MiB/ 61.50 MiB  📦    splatted

$ ~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang -o hello hello.c
$ file hello
hello: ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, for GNU/Linux 3.2.0
```

_Un sysroot Linux `glibc 2.31` complet et éditable par liens en quelques secondes — en ne téléchargeant que **~11 Mio** de paquets `.deb` (~9 Mio pour Alpine `musl`)._

---

Cibler des bases `glibc` plus anciennes (telles que `2.28` ou `2.31`) ou `musl` depuis macOS, Windows ou un hôte Linux plus récent nécessitait traditionnellement des conteneurs Docker ou des chaînes d'outils croisées GCC de plusieurs centaines de Mio. **xlinux** télécharge uniquement les en-têtes C minimaux, les en-têtes UAPI du noyau, les objets CRT, `libgcc`/`libstdc++` et les bibliothèques `.so` versionnées directement depuis les miroirs officiels Debian et Alpine, décompresse `.deb` (`ar` -> `data.tar.{xz,gz}`) et `.apk` (`tar.gz`) entièrement en mémoire/processus, réécrit automatiquement les scripts de l'éditeur de liens GNU absolus et les liens symboliques en chemins relatifs portables, et génère des wrappers `clang` / `clang++` prêts à l'emploi.

| référence cible | source amont | téléchargement des paquets | sysroot décompressé |
| :--- | :--- | :---: | :---: |
| `x86_64` / `aarch64` `musl` | Alpine `v3.21` (`.apk`) | **~ 9,1 Mio** | **~ 41,5 Mio** |
| `x86_64` / `aarch64` `glibc 2.31` | Debian 11 Bullseye (`.deb`) | **~ 11,0 Mio** | **~ 61,5 Mio** |
| `x86_64` / `aarch64` `glibc 2.36` | Debian 12 Bookworm (`.deb`) | ~ 12 Mio | ~ 65 Mio |
| `x86_64` / `aarch64` `glibc 2.28` | Debian 10 Buster (`.deb`) | ~ 11 Mio | ~ 60 Mio |

## 📦 Installation

### Depuis un binaire

```sh
cargo binstall xlinux
```

### Depuis une archive tar

Téléchargez une archive précompilée depuis [Releases](https://github.com/cross-toolchains/xsysroot/releases) :

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xlinux-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Depuis les sources

```sh
cargo install xlinux --locked
cargo install xlinux
```

`xlinux` est un binaire unique autonome (pur Rust avec `ureq`, `flate2` et `lzma-rs` — aucun binaire `dpkg`, `ar`, `tar`, `xz` ou `curl` requis). Pour compiler en mode croisé avec les wrappers générés, vous n'avez besoin que de LLVM `clang` et `lld` (`ld.lld`) dans votre `PATH`.

## 🚀 Utilisation

```sh
# Déployer le sysroot x86_64 Linux glibc 2.31 (par défaut)
xlinux splat --target x86_64-unknown-linux-gnu.2.31

# Déployer le sysroot aarch64 Linux glibc 2.28
xlinux splat --target aarch64-unknown-linux-gnu --glibc 2.28

# Déployer le sysroot aarch64 Alpine musl
xlinux splat --target aarch64-unknown-linux-musl

# Spécifier un binaire LLVM clang explicite (recommandé sur macOS pour éviter Apple Clang sans lld)
xlinux splat --target x86_64-unknown-linux-gnu.2.31 --clang /opt/homebrew/opt/llvm/bin/clang

# Lister les cibles et bases glibc/musl prises en charge
xlinux list
```

### Options (`xlinux splat`)

| option | description | défaut |
| :--- | :--- | :--- |
| `-t, --target <TRIPLE>` | Triplet cible Linux (accepte le suffixe glibc `.2.XX`) | `x86_64-unknown-linux-gnu` |
| `--glibc <VERSION>` | Version de référence glibc (`2.28`, `2.31`, `2.36`) pour `*-linux-gnu` | `2.31` |
| `--output <DIR>` | Répertoire de destination pour `sysroot/` et les wrappers `bin/` | `<cache-dir>/splat/<target>` |
| `--cache-dir <DIR>` | Répertoire racine du cache (les paquets téléchargés vont dans `<cache-dir>/dl`) | `~/.cache/xlinux` |
| `--clang <PATH>` | Binaire LLVM `clang` explicite pour exécuter les wrappers générés | détecté automatiquement |
| `-v, --verbose` | Afficher les chemins résolus de `sysroot/` et `bin/` après le déploiement | `false` |

### Arborescence de sortie

```text
~/.cache/xlinux/
├── dl/
│   ├── debian-2.31-amd64/*.deb                  # paquets Debian en cache
│   └── alpine-aarch64/*.apk                     # paquets Alpine en cache
└── splat/
    └── x86_64-unknown-linux-gnu.2.31/
        ├── sysroot/                             # sysroot portable (liens symboliques relatifs et scripts de l'éditeur de liens)
        │   ├── lib/x86_64-linux-gnu/
        │   └── usr/{include,lib}/
        └── bin/
            ├── x86_64-unknown-linux-gnu-clang
            └── x86_64-unknown-linux-gnu-clang++
```

## 🛠 Compilation croisée

### C / C++ (shell, Make, Ninja)

```sh
~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang -o hello hello.c
```

### Cargo / Rust

```sh
rustup target add x86_64-unknown-linux-gnu

export CARGO_TARGET_X86_64_UNKNOWN_LINUX_GNU_LINKER=~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang
export CC_x86_64_unknown_linux_gnu=~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang
export CXX_x86_64_unknown_linux_gnu=~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang++

cargo build --target x86_64-unknown-linux-gnu --release
```

Ou via [`xforge`](https://crates.io/crates/xforge) :

```sh
xforge build --target x86_64-unknown-linux-gnu --sysroot ~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/sysroot --release
```

## ⚙️ Fonctionnement

```text
Miroir Debian ──► Packages.gz ──► libc6 / libc6-dev / linux-libc-dev / libgcc / libstdc++ (.deb)
                                       │  ar -> data.tar.{xz,gz} (pur Rust)
                                       ▼  réécriture des scripts de l'éditeur de liens /lib/* et liens symboliques absolus
                                  splat/<target>/sysroot/ + bin/*-clang

Miroir Alpine ──► APKINDEX.tar.gz ──► musl / musl-dev / linux-headers / libgcc / libstdc++ (.apk)
                                       │  gzip multi-membres -> tar (pur Rust)
                                       ▼
                                  splat/<target>/sysroot/ + bin/*-clang
```

## 📚 Contenu du sysroot (et ce qui n'y est pas)

Le répertoire `sysroot/` extrait contient les en-têtes C/POSIX/C++, les en-têtes UAPI du noyau Linux, les objets de démarrage CRT (`crt1.o`, `Scrt1.o`, `crti.o`, `crtn.o`, `crtbegin*.o`) et les bibliothèques `glibc` ou `musl` + `libstdc++` à version épinglée — tout ce dont LLVM `clang` + `ld.lld` a besoin pour compiler en mode croisé et lier des binaires ELF Linux et des bibliothèques partagées `.so`.

Non inclus : compilateurs hôtes (`gcc`), démons système, gestionnaires de paquets ou bibliothèques de bureau tierces (GTK, X11, Wayland, OpenSSL).

## 🦀 Bibliothèque

```sh
cargo add xlinux --no-default-features
```

```toml
[dependencies]
xlinux = { version = "0.1", default-features = false }
```

```rust
use xlinux::splat::{self, SplatOptions};
use xlinux::target::LinuxTarget;

let (target, glibc) = LinuxTarget::parse("x86_64-unknown-linux-gnu.2.31")?;
let glibc = glibc.unwrap_or_else(|| "2.31".to_string());
let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    output_dir: splat::default_splat_dir(&cache_dir, &target, &glibc),
    target,
    glibc,
    cache_dir,
    clang_bin: None,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ Licence et mentions légales

L'_outil_ `xlinux` est sous double licence au choix [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xlinux/LICENSE-APACHE) ou [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xlinux/LICENSE-MIT).

`xlinux` n'héberge, ne met en miroir ni ne redistribue **aucune** archive de distribution tierce. Chaque machine télécharge les paquets officiels directement depuis les miroirs Debian et Alpine en amont.
