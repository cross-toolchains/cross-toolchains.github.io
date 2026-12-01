---
title: "Matriz Target × Host"
description: "Matriz completa de compatibilidad de xllvm y xgcc en los 6 hosts y 4 modos de despacho."
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/docs/target-matrix.md"
---

> **Fuente:** [`cross-toolchains/xcompiler/docs/target-matrix.md`](https://github.com/cross-toolchains/xcompiler/blob/main/docs/target-matrix.md)
Este documento registra la cobertura exacta de backends de compilación entre `xllvm` y `xgcc` en los 6 hosts compatibles, para que puedas elegir o ajustar la estrategia de despacho en `xcompiler` / `xforge`.

También puedes imprimir la matriz en vivo directamente desde la CLI en cualquier momento:

```sh
xcompiler matrix
```

---

## 1. Política de despacho en 4 modos

Tanto `xllvm` como `xgcc` son **estrictos** por sí mismos — ninguno cambia de backend en silencio.  
El respaldo (fallback) se controla exclusivamente en la capa de despacho de `xcompiler` mediante dos parámetros ortogonales (`backend`, `fallback`), con `fallback` establecido en **`false`** por defecto:

| Modo | Rust (`ResolveOptions`) | CLI | Comportamiento | Caso de uso típico |
| :--- | :--- | :--- | :--- | :--- |
| **Strict LLVM** *(por defecto)* | `backend: Llvm, fallback: false` | `--backend llvm` | Usa `xllvm`; falla si `xllvm` no admite el destino | Compilaciones reproducibles solo con LLVM |
| **Strict GCC** | `backend: Gcc, fallback: false` | `--backend gcc` | Usa `xgcc`; falla si no existe un GCC precompilado para `(host, target)` | ABI estricta de GNU/GCC o compilaciones embebidas |
| **LLVM primero, respaldo GCC** | `backend: Llvm, fallback: true` | `--backend llvm --fallback` | Prefiere `xllvm`; recurre a `xgcc` cuando LLVM carece del backend | Compilación cruzada de todo, incluido `xtensa-esp-elf` (ESP32/S2/S3) |
| **GCC primero, respaldo LLVM** | `backend: Gcc, fallback: true` | `--backend gcc --fallback` | Prefiere `xgcc`; recurre a `xllvm` cuando no existe un GCC precompilado en el host actual | Compilaciones cruzadas de Linux desde Windows (`x86_64-unknown-linux-gnu`), objetivos macOS/iOS/Android |

### Ejemplos de CLI

```sh
# Strict GCC (falla en Windows -> x86_64-unknown-linux-gnu)
xcompiler resolve --target x86_64-unknown-linux-gnu --backend gcc

# GCC primero, respaldo LLVM (usa xgcc en Linux/macOS, recurre a xllvm en Windows)
xcompiler resolve --target x86_64-unknown-linux-gnu --backend gcc --fallback

# LLVM primero, respaldo GCC (enruta xtensa-esp-elf a xgcc y todo lo demás a xllvm)
xcompiler resolve --target xtensa-esp-elf --backend llvm --fallback
```

---

## 2. Matriz de compatibilidad

**Columnas:**
- **`xllvm (all 6 hosts)`**: `xllvm` distribuye `clang` + `lld` portables en los 6 hosts (`linux-x64`, `linux-arm64`, `darwin-arm64`, `darwin-x64`, `win-x64`, `win-arm64`), por lo que es una única columna en lugar de 6 columnas idénticas. Combínalo con el crate de `xsysroot` indicado (p. ej. `xlinux`, `xmac`, `xwindows`) para obtener las cabeceras y bibliotecas del SO.
- **`xgcc (<host>)`**: Los toolchains cruzados precompilados de **GCC** varían según el SO/arquitectura del host, por lo que cada host tiene su propia columna que muestra qué proveedor upstream de `xgcc` se descarga (`xPack`, `gnu-cross`, `musl-cross`, `messense`, `Arm`, `Espressif`).
- **`—`**: No disponible para ese backend en ese host (falla en modo estricto; se enruta al otro backend cuando `--fallback` está habilitado).

> **Windows ARM64 (`win-arm64`)**: `xllvm` distribuye binarios nativos de `win-arm64`; las entradas de `xgcc` marcadas con `*` usan el archivo `win32-x64` / `mingw-w64-x86_64` mediante la emulación x64 de Windows Prism.

### 2.1 Objetivos de SO (LLVM como principal)

Estos objetivos se atienden mediante `xllvm` (`clang` + `lld`) combinado con `xsysroot` (`xmac`, `xios`, `xdroid`, `xohos`, `xwindows`). No existe un `xgcc` precompilado.

| Target | `xllvm (all 6 hosts)` | `xgcc (all 6 hosts)` | Sysroot (`xsysroot`) |
| :--- | :---: | :---: | :--- |
| `aarch64-apple-darwin` / `x86_64-apple-darwin` | ✅ | — | `xmac` |
| `aarch64-apple-ios` / `*-apple-ios-sim` | ✅ | — | `xios` |
| `aarch64-linux-android` / `armv7-linux-androideabi` / `x86_64-linux-android` | ✅ | — | `xdroid` |
| `aarch64-unknown-linux-ohos` / `armv7-unknown-linux-ohos` / `x86_64-unknown-linux-ohos` | ✅ | — | `xohos` |
| `x86_64-pc-windows-msvc` / `aarch64-pc-windows-msvc` / `i686-pc-windows-msvc` | ✅ | — | `xwindows` |
| `x86_64-pc-windows-gnullvm` / `aarch64-pc-windows-gnullvm` | ✅ | — | `xwindows` (MinGW/UCRT) |
| `wasm32-unknown-unknown` / `wasm32-wasip1` / `wasm32-wasip2` | ✅ | — | `wasm-ld` integrado |

### 2.2 Windows MinGW-w64 (`*-pc-windows-gnu`)

| Target | `xllvm (all 6 hosts)` | `xgcc (linux-x64)` | `xgcc (linux-arm64)` | `xgcc (darwin-arm64)` | `xgcc (darwin-x64)` | `xgcc (win-x64)` | `xgcc (win-arm64)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `x86_64-pc-windows-gnu` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `i686-pc-windows-gnu` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `aarch64-pc-windows-gnu` | ✅ | — | — | — | — | — | — |

> *`xPack*` en `win-arm64` usa el archivo `win32-x64` mediante emulación de Windows Prism.  
> La descarga automática de GCC para `aarch64-pc-windows-gnu` está pendiente de `xpack-dev-tools/mingw-w64-gcc-xpack#4` en upstream; mientras tanto, habilita `--fallback` para usar `xllvm` o apunta a `aarch64-pc-windows-gnullvm`.

### 2.3 Linux GNU (`glibc`)

> En `xllvm`, combínalo con **`xlinux`** (admite versiones arbitrarias fijadas de `glibc` como `2.17` / `2.28` / `2.31` en los 6 hosts). Los archivos precompilados de `xgcc` incluyen su propio sysroot de glibc fijo (y también pueden recibir `--sysroot` desde `xlinux`).

| Target | `xllvm (all 6 hosts)` | `xgcc (linux-x64)` | `xgcc (linux-arm64)` | `xgcc (darwin-arm64)` | `xgcc (darwin-x64)` | `xgcc (win-x64)` | `xgcc (win-arm64)` |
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

| Target | `xllvm (all 6 hosts)` | `xgcc (linux-x64)` | `xgcc (linux-arm64)` | `xgcc (darwin-arm64)` | `xgcc (darwin-x64)` | `xgcc (win-x64)` | `xgcc (win-arm64)` |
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

### 2.5 Sistemas embebidos bare-metal

| Target | `xllvm (all 6 hosts)` | `xgcc (linux-x64)` | `xgcc (linux-arm64)` | `xgcc (darwin-arm64)` | `xgcc (darwin-x64)` | `xgcc (win-x64)` | `xgcc (win-arm64)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `arm-none-eabi` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `aarch64-none-elf` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `riscv-none-elf` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `xtensa-esp-elf` | — | Espressif | Espressif | Espressif | Espressif | Espressif | Espressif* |

> El LLVM estándar de upstream (`llvm-slim`) no incluye el backend de Xtensa, por lo que `xtensa-esp-elf` (y las tripletas de Rust `xtensa-esp32*-none-elf`) requieren `xgcc` — ya sea mediante `--backend gcc` o `--backend llvm --fallback`.

---

## 3. Proveedores upstream y versiones fijadas

| Backend | Etiqueta | Repositorio / origen upstream | Versión fijada | Alcance |
| :--- | :--- | :--- | :--- | :--- |
| `xllvm` | `✅` | [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim) / [`kernel.org/pub/tools/llvm`](https://www.kernel.org/pub/tools/llvm/) | `23.1.6` | Los 6 hosts, todos los objetivos estándar de LLVM |
| `xgcc` | `xPack` | [`xpack-dev-tools/mingw-w64-gcc-xpack`](https://github.com/xpack-dev-tools/mingw-w64-gcc-xpack) | `15.2.0-2` | `x86_64`/`i686` Windows MinGW-w64 |
| `xgcc` | `xPack` | [`xpack-dev-tools/arm-none-eabi-gcc-xpack`](https://github.com/xpack-dev-tools/arm-none-eabi-gcc-xpack) | `14.2.1-1.1` | `arm-none-eabi` |
| `xgcc` | `xPack` | [`xpack-dev-tools/aarch64-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/aarch64-none-elf-gcc-xpack) | `14.2.1-1.1` | `aarch64-none-elf` |
| `xgcc` | `xPack` | [`xpack-dev-tools/riscv-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/riscv-none-elf-gcc-xpack) | `14.2.0-3` | `riscv-none-elf` |
| `xgcc` | `gnu-cross` | [`cross-tools/gnu-cross`](https://github.com/cross-tools/gnu-cross) | `20261001` | Host Linux `x86_64` → 10 objetivos Linux `glibc` |
| `xgcc` | `musl-cross` | [`cross-tools/musl-cross`](https://github.com/cross-tools/musl-cross) | `20261001` | Host Linux `x86_64` → 9 objetivos Linux `musl` |
| `xgcc` | `messense` | [`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains) | `v15.2.0` | Hosts macOS `arm64`/`x64` → 11 objetivos Linux `glibc`/`musl` |
| `xgcc` | `Arm` | [Arm GNU Toolchain](https://developer.arm.com/downloads/-/arm-gnu-toolchain-downloads) | `15.2.rel1` | Hosts Windows `x64`/`arm64` y Linux `arm64` → ARM Linux `glibc` |
| `xgcc` | `Espressif` | [`espressif/crosstool-NG`](https://github.com/espressif/crosstool-NG) | `16.2.0_20261109` | Los 6 hosts → `xtensa-esp-elf` |
