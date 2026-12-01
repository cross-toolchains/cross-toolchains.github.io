---
title: "llvm-slim"
description: "Builds LLVM multi-cibles portables et minimaux (~26 Mio) pour les 6 plateformes hôtes majeures."
editUrl: "https://github.com/cross-toolchains/llvm-slim/edit/main/README.md"
---

> **Source :** [`cross-toolchains/llvm-slim/README.md`](https://github.com/cross-toolchains/llvm-slim/blob/main/README.md)
**Binaires précompilés LLVM (`clang` + `lld` + binutils) minimaux, portables et multi-cibles pour Linux, macOS et Windows.**

Compilé directement depuis [llvm/llvm-project](https://github.com/llvm/llvm-project) en amont à l'aide des options officielles de distribution CMake LLVM — sans `lldb`, sans `clangd` et sans bibliothèques statiques de développement LLVM.

---

## Contenu de l'archive

Chaque archive `llvm-slim-<version>-<target>` contient uniquement les outils d'exécution allégés nécessaires pour compiler en mode croisé du C, C++, Rust et Go vers Linux, Windows MSVC, macOS, iOS, Android, OpenHarmony et WebAssembly :

- **Compilateurs** : `clang`, `clang++`, `clang-cl`
- **Éditeurs de liens** : `lld`, `ld.lld` (ELF), `ld64.lld` (Mach-O), `lld-link` (PE/COFF), `wasm-ld` (Wasm)
- **Binutils** : `llvm-ar`, `llvm-ranlib`, `llvm-objcopy`, `llvm-strip`, `llvm-nm`, `llvm-lib`, `llvm-dlltool`, `llvm-rc`
- **En-têtes** : `lib/clang/<major>/include` (`clang-resource-headers`)
- **Cibles activées** : `X86`, `AArch64`, `ARM`, `RISCV`, `WebAssembly`

## Hôtes pris en charge

| Triplet hôte | Format d'archive |
| :--- | :--- |
| `x86_64-unknown-linux-gnu` | `llvm-slim-<ver>-x86_64-unknown-linux-gnu.tar.xz` |
| `aarch64-unknown-linux-gnu` | `llvm-slim-<ver>-aarch64-unknown-linux-gnu.tar.xz` |
| `aarch64-apple-darwin` | `llvm-slim-<ver>-aarch64-apple-darwin.tar.xz` |
| `x86_64-apple-darwin` | `llvm-slim-<ver>-x86_64-apple-darwin.tar.xz` |
| `x86_64-pc-windows-msvc` | `llvm-slim-<ver>-x86_64-pc-windows-msvc.zip` |
| `aarch64-pc-windows-msvc` | `llvm-slim-<ver>-aarch64-pc-windows-msvc.zip` |

## Utilisation

Recommandé via [`xllvm`](https://github.com/cross-toolchains/xcompiler) :

```sh
xllvm install 23.1.6
```

Ou téléchargez directement depuis [Releases](https://github.com/cross-toolchains/llvm-slim/releases).

## Déclencher un build

Poussez une étiquette correspondant à `llvm-<version>` (par ex. `llvm-23.1.6`) ou lancez manuellement le workflow **Build llvm-slim** via `workflow_dispatch`.

## Licence

- Les scripts et workflows de build de ce dépôt sont sous double licence `MIT OR Apache-2.0`.
- Les binaires LLVM distribués sont sous la licence amont [Apache-2.0 WITH LLVM-exception](https://llvm.org/LICENSE.txt).
