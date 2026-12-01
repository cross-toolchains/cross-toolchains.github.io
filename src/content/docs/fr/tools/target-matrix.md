---
title: "Matrice Target × Host"
description: "Matrice complète de prise en charge de xllvm et xgcc sur les 6 hôtes et les 4 modes de répartition."
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/docs/target-matrix.md"
---

> **Source :** [`cross-toolchains/xcompiler/docs/target-matrix.md`](https://github.com/cross-toolchains/xcompiler/blob/main/docs/target-matrix.md)
Ce document recense la couverture exacte des backends de compilation pour `xllvm` et `xgcc` sur les 6 hôtes pris en charge, afin que vous puissiez choisir ou ajuster la stratégie de répartition dans `xcompiler` / `xforge`.

Vous pouvez également afficher la matrice en direct depuis la CLI à tout moment :

```sh
xcompiler matrix
```

---

## 1. Politique de répartition à 4 modes

`xllvm` et `xgcc` sont tous deux **stricts** par nature — aucun ne bascule silencieusement vers un autre backend.  
Le repli est contrôlé exclusivement dans la couche de répartition de `xcompiler` via deux paramètres orthogonaux (`backend`, `fallback`), avec `fallback` défini par défaut à **`false`** :

| Mode | Rust (`ResolveOptions`) | CLI | Comportement | Cas d'usage typique |
| :--- | :--- | :--- | :--- | :--- |
| **Strict LLVM** *(défaut)* | `backend: Llvm, fallback: false` | `--backend llvm` | Utilise `xllvm` ; échoue si `xllvm` ne prend pas en charge la cible | Builds reproductibles exclusivement LLVM |
| **Strict GCC** | `backend: Gcc, fallback: false` | `--backend gcc` | Utilise `xgcc` ; échoue s'il n'existe aucun GCC précompilé pour `(host, target)` | ABI GNU/GCC stricte ou builds embarqués |
| **LLVM d'abord, repli GCC** | `backend: Llvm, fallback: true` | `--backend llvm --fallback` | Privilégie `xllvm` ; bascule sur `xgcc` lorsque LLVM ne dispose pas du backend | Compilation croisée universelle incluant `xtensa-esp-elf` (ESP32/S2/S3) |
| **GCC d'abord, repli LLVM** | `backend: Gcc, fallback: true` | `--backend gcc --fallback` | Privilégie `xgcc` ; bascule sur `xllvm` lorsqu'aucun GCC précompilé n'existe sur l'hôte courant | Builds croisés Linux depuis Windows (`x86_64-unknown-linux-gnu`), cibles macOS/iOS/Android |

### Exemples CLI

```sh
# GCC strict (échoue sur Windows -> x86_64-unknown-linux-gnu)
xcompiler resolve --target x86_64-unknown-linux-gnu --backend gcc

# GCC d'abord, repli LLVM (utilise xgcc sur Linux/macOS, bascule sur xllvm sur Windows)
xcompiler resolve --target x86_64-unknown-linux-gnu --backend gcc --fallback

# LLVM d'abord, repli GCC (route xtensa-esp-elf vers xgcc, tout le reste vers xllvm)
xcompiler resolve --target xtensa-esp-elf --backend llvm --fallback
```

---

## 2. Matrice de prise en charge

**Colonnes :**
- **`xllvm (all 6 hosts)`** : `xllvm` fournit des binaires portables `clang` + `lld` sur les 6 hôtes (`linux-x64`, `linux-arm64`, `darwin-arm64`, `darwin-x64`, `win-x64`, `win-arm64`) ; il figure donc dans une seule colonne plutôt que dans 6 colonnes identiques. Associez-le au crate `xsysroot` indiqué (par ex. `xlinux`, `xmac`, `xwindows`) pour les en-têtes et bibliothèques système.
- **`xgcc (<host>)`** : Les chaînes d'outils croisées **GCC** précompilées varient selon l'OS et l'architecture de l'hôte ; chaque hôte possède donc sa propre colonne indiquant quel fournisseur amont `xgcc` est téléchargé (`xPack`, `gnu-cross`, `musl-cross`, `messense`, `Arm`, `Espressif`).
- **`—`** : Non disponible pour ce backend sur cet hôte (échoue en mode strict ; bascule vers l'autre backend lorsque `--fallback` est activé).

> **Windows ARM64 (`win-arm64`)** : `xllvm` fournit des binaires `win-arm64` natifs ; les entrées `xgcc` marquées `*` utilisent l'archive `win32-x64` / `mingw-w64-x86_64` via l'émulation x64 Prism de Windows.

### 2.1 Cibles OS (LLVM principal)

Ces cibles sont servies par `xllvm` (`clang` + `lld`) associé à `xsysroot` (`xmac`, `xios`, `xdroid`, `xohos`, `xwindows`). Aucun `xgcc` précompilé n'existe.

| Cible | `xllvm (all 6 hosts)` | `xgcc (all 6 hosts)` | Sysroot (`xsysroot`) |
| :--- | :---: | :---: | :--- |
| `aarch64-apple-darwin` / `x86_64-apple-darwin` | ✅ | — | `xmac` |
| `aarch64-apple-ios` / `*-apple-ios-sim` | ✅ | — | `xios` |
| `aarch64-linux-android` / `armv7-linux-androideabi` / `x86_64-linux-android` | ✅ | — | `xdroid` |
| `aarch64-unknown-linux-ohos` / `armv7-unknown-linux-ohos` / `x86_64-unknown-linux-ohos` | ✅ | — | `xohos` |
| `x86_64-pc-windows-msvc` / `aarch64-pc-windows-msvc` / `i686-pc-windows-msvc` | ✅ | — | `xwindows` |
| `x86_64-pc-windows-gnullvm` / `aarch64-pc-windows-gnullvm` | ✅ | — | `xwindows` (MinGW/UCRT) |
| `wasm32-unknown-unknown` / `wasm32-wasip1` / `wasm32-wasip2` | ✅ | — | `wasm-ld` intégré |

### 2.2 Windows MinGW-w64 (`*-pc-windows-gnu`)

| Cible | `xllvm (all 6 hosts)` | `xgcc (linux-x64)` | `xgcc (linux-arm64)` | `xgcc (darwin-arm64)` | `xgcc (darwin-x64)` | `xgcc (win-x64)` | `xgcc (win-arm64)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `x86_64-pc-windows-gnu` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `i686-pc-windows-gnu` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `aarch64-pc-windows-gnu` | ✅ | — | — | — | — | — | — |

> *`xPack*` sur `win-arm64` utilise l'archive `win32-x64` via l'émulation Prism de Windows.  
> Le téléchargement automatisé GCC pour `aarch64-pc-windows-gnu` est en attente de l'issue amont `xpack-dev-tools/mingw-w64-gcc-xpack#4` ; en attendant, activez `--fallback` pour utiliser `xllvm` ou ciblez `aarch64-pc-windows-gnullvm`.

### 2.3 Linux GNU (`glibc`)

> Sur `xllvm`, associez avec **`xlinux`** (prend en charge des versions de `glibc` épinglées arbitraires comme `2.17` / `2.28` / `2.31` sur les 6 hôtes). Les archives `xgcc` précompilées embarquent leur propre sysroot glibc fixe (et peuvent également accepter `--sysroot` depuis `xlinux`).

| Cible | `xllvm (all 6 hosts)` | `xgcc (linux-x64)` | `xgcc (linux-arm64)` | `xgcc (darwin-arm64)` | `xgcc (darwin-x64)` | `xgcc (win-x64)` | `xgcc (win-arm64)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `x86_64-unknown-linux-gnu` | ✅ (+ `xlinux`) | gnu-cross | — | messense | messense | — | — |
| `i686-unknown-linux-gnu` | ✅ (+ `xlinux`) | gnu-cross | — | messense | messense | — | — |
| `aarch64-unknown-linux-gnu` | ✅ (+ `xlinux`) | gnu-cross | — | messense | messense | Arm | Arm* |
| `armv7-unknown-linux-gnueabihf` | ✅ (+ `xlinux`) | gnu-cross | Arm | messense | messense | Arm | Arm* |
| `arm-unknown-linux-gnueabi` | ✅ (+ `xlinux`) | gnu-cross | — | messense | messense | — | — |
| `arm-unknown-linux-gnueabihf` | ✅ (+ `xlinux`) | gnu-cross | Arm | messense | messense | Arm | Arm* |
| `riscv64-unknown-linux-gnu` | ✅ (+ `xlinux`) | gnu-cross | — | — | — | — | — |
| `loongarch64-unknown-linux-gnu` | ✅ (+ `xlinux`) | gnu-cross | — | — | — | — | — |
| `powerpc64le-unknown-linux-gnu` | ✅ (+ `xlinux`) | gnu-cross | — | — | — | — | — |
| `s390x-unknown-linux-gnu` | ✅ (+ `xlinux`) | gnu-cross | — | — | — | — | — |

### 2.4 Linux `musl`

| Cible | `xllvm (all 6 hosts)` | `xgcc (linux-x64)` | `xgcc (linux-arm64)` | `xgcc (darwin-arm64)` | `xgcc (darwin-x64)` | `xgcc (win-x64)` | `xgcc (win-arm64)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `x86_64-unknown-linux-musl` | ✅ (+ `xlinux`) | musl-cross | — | messense | messense | — | — |
| `i686-unknown-linux-musl` | ✅ (+ `xlinux`) | musl-cross | — | messense | messense | — | — |
| `aarch64-unknown-linux-musl` | ✅ (+ `xlinux`) | musl-cross | — | messense | messense | — | — |
| `armv7-unknown-linux-musleabihf` | ✅ (+ `xlinux`) | musl-cross | — | messense | messense | — | — |
| `arm-unknown-linux-musleabihf` | ✅ (+ `xlinux`) | musl-cross | — | messense | messense | — | — |
| `riscv64-unknown-linux-musl` | ✅ (+ `xlinux`) | musl-cross | — | — | — | — | — |
| `loongarch64-unknown-linux-musl` | ✅ (+ `xlinux`) | musl-cross | — | — | — | — | — |
| `powerpc64le-unknown-linux-musl` | ✅ (+ `xlinux`) | musl-cross | — | — | — | — | — |
| `s390x-unknown-linux-musl` | ✅ (+ `xlinux`) | musl-cross | — | — | — | — | — |

### 2.5 Embarqué Bare-Metal

| Cible | `xllvm (all 6 hosts)` | `xgcc (linux-x64)` | `xgcc (linux-arm64)` | `xgcc (darwin-arm64)` | `xgcc (darwin-x64)` | `xgcc (win-x64)` | `xgcc (win-arm64)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `arm-none-eabi` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `aarch64-none-elf` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `riscv-none-elf` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `xtensa-esp-elf` | — | Espressif | Espressif | Espressif | Espressif | Espressif | Espressif* |

> Le LLVM standard en amont (`llvm-slim`) ne fournit pas le backend Xtensa ; `xtensa-esp-elf` (ainsi que les triplets Rust `xtensa-esp32*-none-elf`) nécessitent donc `xgcc` — soit via `--backend gcc`, soit via `--backend llvm --fallback`.

---

## 3. Fournisseurs amont et versions épinglées

| Backend | Étiquette | Dépôt / Source amont | Version épinglée | Périmètre |
| :--- | :--- | :--- | :--- | :--- |
| `xllvm` | `✅` | [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim) / [`kernel.org/pub/tools/llvm`](https://www.kernel.org/pub/tools/llvm/) | `23.1.6` | Tous les 6 hôtes, toutes les cibles LLVM standard |
| `xgcc` | `xPack` | [`xpack-dev-tools/mingw-w64-gcc-xpack`](https://github.com/xpack-dev-tools/mingw-w64-gcc-xpack) | `15.2.0-2` | `x86_64`/`i686` Windows MinGW-w64 |
| `xgcc` | `xPack` | [`xpack-dev-tools/arm-none-eabi-gcc-xpack`](https://github.com/xpack-dev-tools/arm-none-eabi-gcc-xpack) | `14.2.1-1.1` | `arm-none-eabi` |
| `xgcc` | `xPack` | [`xpack-dev-tools/aarch64-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/aarch64-none-elf-gcc-xpack) | `14.2.1-1.1` | `aarch64-none-elf` |
| `xgcc` | `xPack` | [`xpack-dev-tools/riscv-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/riscv-none-elf-gcc-xpack) | `14.2.0-3` | `riscv-none-elf` |
| `xgcc` | `gnu-cross` | [`cross-tools/gnu-cross`](https://github.com/cross-tools/gnu-cross) | `20261001` | Hôte Linux `x86_64` → 10 cibles Linux `glibc` |
| `xgcc` | `musl-cross` | [`cross-tools/musl-cross`](https://github.com/cross-tools/musl-cross) | `20261001` | Hôte Linux `x86_64` → 9 cibles Linux `musl` |
| `xgcc` | `messense` | [`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains) | `v15.2.0` | Hôtes macOS `arm64`/`x64` → 11 cibles Linux `glibc`/`musl` |
| `xgcc` | `Arm` | [Arm GNU Toolchain](https://developer.arm.com/downloads/-/arm-gnu-toolchain-downloads) | `15.2.rel1` | Hôtes Windows `x64`/`arm64` & Linux `arm64` → ARM Linux `glibc` |
| `xgcc` | `Espressif` | [`espressif/crosstool-NG`](https://github.com/espressif/crosstool-NG) | `16.2.0_20261109` | Tous les 6 hôtes → `xtensa-esp-elf` |
