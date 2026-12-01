---
title: "llvm-slim"
description: "Compilaciones portables mínimas de LLVM multiobjetivo de ~26 MiB para las 6 plataformas de host principales."
editUrl: "https://github.com/cross-toolchains/llvm-slim/edit/main/README.md"
---

> **Fuente:** [`cross-toolchains/llvm-slim/README.md`](https://github.com/cross-toolchains/llvm-slim/blob/main/README.md)
**Binarios precompilados mínimos, portables y multiobjetivo de LLVM (`clang` + `lld` + binutils) para Linux, macOS y Windows.**

Compilados directamente desde [llvm/llvm-project](https://github.com/llvm/llvm-project) upstream usando los flags oficiales de distribución CMake de LLVM — sin `lldb`, sin `clangd` y sin bibliotecas de desarrollo estáticas de LLVM.

---

## Qué incluye

Cada archivo `llvm-slim-<version>-<target>` contiene únicamente las herramientas de ejecución depuradas necesarias para la compilación cruzada de C, C++, Rust y Go hacia Linux, Windows MSVC, macOS, iOS, Android, OpenHarmony y WebAssembly:

- **Compiladores**: `clang`, `clang++`, `clang-cl`
- **Enlazadores**: `lld`, `ld.lld` (ELF), `ld64.lld` (Mach-O), `lld-link` (PE/COFF), `wasm-ld` (Wasm)
- **Binutils**: `llvm-ar`, `llvm-ranlib`, `llvm-objcopy`, `llvm-strip`, `llvm-nm`, `llvm-lib`, `llvm-dlltool`, `llvm-rc`
- **Cabeceras**: `lib/clang/<major>/include` (`clang-resource-headers`)
- **Objetivos habilitados**: `X86`, `AArch64`, `ARM`, `RISCV`, `WebAssembly`

## Hosts compatibles

| Tripleta de host | Formato de archivo |
| :--- | :--- |
| `x86_64-unknown-linux-gnu` | `llvm-slim-<ver>-x86_64-unknown-linux-gnu.tar.xz` |
| `aarch64-unknown-linux-gnu` | `llvm-slim-<ver>-aarch64-unknown-linux-gnu.tar.xz` |
| `aarch64-apple-darwin` | `llvm-slim-<ver>-aarch64-apple-darwin.tar.xz` |
| `x86_64-apple-darwin` | `llvm-slim-<ver>-x86_64-apple-darwin.tar.xz` |
| `x86_64-pc-windows-msvc` | `llvm-slim-<ver>-x86_64-pc-windows-msvc.zip` |
| `aarch64-pc-windows-msvc` | `llvm-slim-<ver>-aarch64-pc-windows-msvc.zip` |

## Uso

Recomendado mediante [`xllvm`](https://github.com/cross-toolchains/xcompiler):

```sh
xllvm install 23.1.6
```

O descárgalo directamente desde [Releases](https://github.com/cross-toolchains/llvm-slim/releases).

## Cómo activar una compilación

Haz push de una etiqueta con el formato `llvm-<version>` (p. ej. `llvm-23.1.6`) o ejecuta manualmente el flujo de trabajo **Build llvm-slim** mediante `workflow_dispatch`.

## Licencia

- Los scripts de compilación y flujos de trabajo de este repositorio tienen licencia dual bajo `MIT OR Apache-2.0`.
- Los binarios de LLVM distribuidos tienen licencia bajo la licencia upstream [Apache-2.0 WITH LLVM-exception](https://llvm.org/LICENSE.txt).
