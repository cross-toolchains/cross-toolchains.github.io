---
title: "llvm-slim"
description: "Minimale, ~26 MiB große portable Multi-Target-LLVM-Builds für alle 6 großen Host-Plattformen."
editUrl: "https://github.com/cross-toolchains/llvm-slim/edit/main/README.md"
---

> **Quelle:** [`cross-toolchains/llvm-slim/README.md`](https://github.com/cross-toolchains/llvm-slim/blob/main/README.md)
**Minimale, portable, Multi-Target-fähige vorgefertigte LLVM-Binaries (`clang` + `lld` + binutils) für Linux, macOS und Windows.**

Direkt aus Upstream [llvm/llvm-project](https://github.com/llvm/llvm-project) mithilfe offizieller LLVM-CMake-Distributions-Flags gebaut — ohne `lldb`, ohne `clangd` und ohne statische LLVM-Dev-Bibliotheken.

---

## Was enthalten ist

Jedes `llvm-slim-<version>-<target>`-Archiv enthält ausschließlich die gestrippten Runtime-Tools, die für das Cross-Kompilieren von C, C++, Rust und Go nach Linux, Windows MSVC, macOS, iOS, Android, OpenHarmony und WebAssembly benötigt werden:

- **Compiler**: `clang`, `clang++`, `clang-cl`
- **Linker**: `lld`, `ld.lld` (ELF), `ld64.lld` (Mach-O), `lld-link` (PE/COFF), `wasm-ld` (Wasm)
- **Binutils**: `llvm-ar`, `llvm-ranlib`, `llvm-objcopy`, `llvm-strip`, `llvm-nm`, `llvm-lib`, `llvm-dlltool`, `llvm-rc`
- **Header**: `lib/clang/<major>/include` (`clang-resource-headers`)
- **Aktivierte Targets**: `X86`, `AArch64`, `ARM`, `RISCV`, `WebAssembly`

## Unterstützte Hosts

| Host-Triple | Archivformat |
| :--- | :--- |
| `x86_64-unknown-linux-gnu` | `llvm-slim-<ver>-x86_64-unknown-linux-gnu.tar.xz` |
| `aarch64-unknown-linux-gnu` | `llvm-slim-<ver>-aarch64-unknown-linux-gnu.tar.xz` |
| `aarch64-apple-darwin` | `llvm-slim-<ver>-aarch64-apple-darwin.tar.xz` |
| `x86_64-apple-darwin` | `llvm-slim-<ver>-x86_64-apple-darwin.tar.xz` |
| `x86_64-pc-windows-msvc` | `llvm-slim-<ver>-x86_64-pc-windows-msvc.zip` |
| `aarch64-pc-windows-msvc` | `llvm-slim-<ver>-aarch64-pc-windows-msvc.zip` |

## Verwendung

Empfohlen über [`xllvm`](https://github.com/cross-toolchains/xcompiler):

```sh
xllvm install 23.1.6
```

Oder direkt von [Releases](https://github.com/cross-toolchains/llvm-slim/releases) herunterladen.

## Build auslösen

Pushen Sie ein Tag im Format `llvm-<version>` (z. B. `llvm-23.1.6`) oder starten Sie den Workflow **Build llvm-slim** manuell über `workflow_dispatch`.

## Lizenz

- Build-Skripte und Workflows in diesem Repository sind dual-lizenziert unter `MIT OR Apache-2.0`.
- Ausgelieferte LLVM-Binaries stehen unter der Upstream-Lizenz [Apache-2.0 WITH LLVM-exception](https://llvm.org/LICENSE.txt).
