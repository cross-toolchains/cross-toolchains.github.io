---
title: "Target × Host-Matrix"
description: "Vollständige xllvm- und xgcc-Unterstützungsmatrix über alle 6 Hosts und 4 Dispatch-Modi hinweg."
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/docs/target-matrix.md"
---

> **Quelle:** [`cross-toolchains/xcompiler/docs/target-matrix.md`](https://github.com/cross-toolchains/xcompiler/blob/main/docs/target-matrix.md)
Dieses Dokument erfasst die exakte Abdeckung der Compiler-Backends über `xllvm` und `xgcc` hinweg auf allen 6 unterstützten Hosts, sodass Sie die Dispatch-Strategie in `xcompiler` / `xforge` gezielt wählen oder anpassen können.

Sie können die aktuelle Matrix auch jederzeit direkt über die CLI ausgeben:

```sh
xcompiler matrix
```

---

## 1. 4-Modi-Dispatch-Richtlinie

Sowohl `xllvm` als auch `xgcc` verhalten sich für sich genommen **strikt** — keines von beiden wechselt stillschweigend das Backend.  
Der Fallback wird ausschließlich in der `xcompiler`-Dispatch-Schicht über zwei orthogonale Parameter (`backend`, `fallback`) gesteuert, wobei `fallback` standardmäßig auf **`false`** steht:

| Modus | Rust (`ResolveOptions`) | CLI | Verhalten | Typischer Anwendungsfall |
| :--- | :--- | :--- | :--- | :--- |
| **Strict LLVM** *(Standard)* | `backend: Llvm, fallback: false` | `--backend llvm` | Verwendet `xllvm`; schlägt fehl, falls `xllvm` das Target nicht unterstützt | Reproduzierbare reine LLVM-Builds |
| **Strict GCC** | `backend: Gcc, fallback: false` | `--backend gcc` | Verwendet `xgcc`; schlägt fehl, falls kein vorgefertigtes GCC für `(host, target)` existiert | Strikte GNU/GCC-ABI- oder Embedded-Builds |
| **LLVM zuerst, Fallback GCC** | `backend: Llvm, fallback: true` | `--backend llvm --fallback` | Bevorzugt `xllvm`; weicht auf `xgcc` aus, wenn LLVM das Backend fehlt | Cross-Builds für alles inklusive `xtensa-esp-elf` (ESP32/S2/S3) |
| **GCC zuerst, Fallback LLVM** | `backend: Gcc, fallback: true` | `--backend gcc --fallback` | Bevorzugt `xgcc`; weicht auf `xllvm` aus, wenn auf dem aktuellen Host kein vorgefertigtes GCC existiert | Linux-Cross-Builds unter Windows (`x86_64-unknown-linux-gnu`), macOS-/iOS-/Android-Targets |

### CLI-Beispiele

```sh
# Strict GCC (schlägt unter Windows -> x86_64-unknown-linux-gnu fehl)
xcompiler resolve --target x86_64-unknown-linux-gnu --backend gcc

# GCC zuerst, Fallback LLVM (nutzt xgcc unter Linux/macOS, weicht unter Windows auf xllvm aus)
xcompiler resolve --target x86_64-unknown-linux-gnu --backend gcc --fallback

# LLVM zuerst, Fallback GCC (leitet xtensa-esp-elf an xgcc weiter, alles andere an xllvm)
xcompiler resolve --target xtensa-esp-elf --backend llvm --fallback
```

---

## 2. Unterstützungsmatrix

**Spalten:**
- **`xllvm (all 6 hosts)`**: `xllvm` liefert portables `clang` + `lld` auf allen 6 Hosts (`linux-x64`, `linux-arm64`, `darwin-arm64`, `darwin-x64`, `win-x64`, `win-arm64`), daher gibt es eine einzige Spalte statt 6 identischer Spalten. Kombinieren Sie es mit dem aufgeführten `xsysroot`-Crate (z. B. `xlinux`, `xmac`, `xwindows`) für OS-Header und -Bibliotheken.
- **`xgcc (<host>)`**: Vorgefertigte Cross-**GCC**-Toolchains variieren je nach Host-OS/Architektur, daher hat jeder Host eine eigene Spalte, die zeigt, welcher `xgcc`-Upstream-Anbieter heruntergeladen wird (`xPack`, `gnu-cross`, `musl-cross`, `messense`, `Arm`, `Espressif`).
- **`—`**: Für dieses Backend auf diesem Host nicht verfügbar (schlägt im strikten Modus fehl; leitet an das andere Backend weiter, wenn `--fallback` aktiviert ist).

> **Windows ARM64 (`win-arm64`)**: `xllvm` liefert native `win-arm64`-Binaries; mit `*` markierte `xgcc`-Einträge verwenden das `win32-x64`- / `mingw-w64-x86_64`-Archiv über die Windows-Prism-x64-Emulation.

### 2.1 OS-Targets (LLVM-primär)

Diese Targets werden von `xllvm` (`clang` + `lld`) in Kombination mit `xsysroot` (`xmac`, `xios`, `xdroid`, `xohos`, `xwindows`) bedient. Es existiert kein vorgefertigtes `xgcc`.

| Target | `xllvm (all 6 hosts)` | `xgcc (all 6 hosts)` | Sysroot (`xsysroot`) |
| :--- | :---: | :---: | :--- |
| `aarch64-apple-darwin` / `x86_64-apple-darwin` | ✅ | — | `xmac` |
| `aarch64-apple-ios` / `*-apple-ios-sim` | ✅ | — | `xios` |
| `aarch64-linux-android` / `armv7-linux-androideabi` / `x86_64-linux-android` | ✅ | — | `xdroid` |
| `aarch64-unknown-linux-ohos` / `armv7-unknown-linux-ohos` / `x86_64-unknown-linux-ohos` | ✅ | — | `xohos` |
| `x86_64-pc-windows-msvc` / `aarch64-pc-windows-msvc` / `i686-pc-windows-msvc` | ✅ | — | `xwindows` |
| `x86_64-pc-windows-gnullvm` / `aarch64-pc-windows-gnullvm` | ✅ | — | `xwindows` (MinGW/UCRT) |
| `wasm32-unknown-unknown` / `wasm32-wasip1` / `wasm32-wasip2` | ✅ | — | Eingebautes `wasm-ld` |

### 2.2 Windows MinGW-w64 (`*-pc-windows-gnu`)

| Target | `xllvm (all 6 hosts)` | `xgcc (linux-x64)` | `xgcc (linux-arm64)` | `xgcc (darwin-arm64)` | `xgcc (darwin-x64)` | `xgcc (win-x64)` | `xgcc (win-arm64)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `x86_64-pc-windows-gnu` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `i686-pc-windows-gnu` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `aarch64-pc-windows-gnu` | ✅ | — | — | — | — | — | — |

> *`xPack*` auf `win-arm64` verwendet das `win32-x64`-Archiv über die Windows-Prism-Emulation.  
> Der automatisierte GCC-Download für `aarch64-pc-windows-gnu` wartet auf Upstream `xpack-dev-tools/mingw-w64-gcc-xpack#4`; aktivieren Sie in der Zwischenzeit `--fallback`, um `xllvm` zu nutzen, oder verwenden Sie das Target `aarch64-pc-windows-gnullvm`.

### 2.3 Linux GNU (`glibc`)

> Kombinieren Sie unter `xllvm` mit **`xlinux`** (unterstützt beliebige fixierte `glibc`-Versionen wie `2.17` / `2.28` / `2.31` auf allen 6 Hosts). Vorgefertigte `xgcc`-Archive bündeln ihr eigenes festes glibc-Sysroot (und können ebenfalls `--sysroot` von `xlinux` entgegennehmen).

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

### 2.5 Embedded Bare-Metal

| Target | `xllvm (all 6 hosts)` | `xgcc (linux-x64)` | `xgcc (linux-arm64)` | `xgcc (darwin-arm64)` | `xgcc (darwin-x64)` | `xgcc (win-x64)` | `xgcc (win-arm64)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `arm-none-eabi` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `aarch64-none-elf` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `riscv-none-elf` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `xtensa-esp-elf` | — | Espressif | Espressif | Espressif | Espressif | Espressif | Espressif* |

> Standard-Upstream-LLVM (`llvm-slim`) liefert kein Xtensa-Backend aus, weshalb `xtensa-esp-elf` (und Rust-Triples `xtensa-esp32*-none-elf`) `xgcc` erfordern — entweder über `--backend gcc` oder `--backend llvm --fallback`.

---

## 3. Upstream-Anbieter & Fixierte Versionen

| Backend | Kennung | Upstream-Repository / Quelle | Fixierte Version | Bereich |
| :--- | :--- | :--- | :--- | :--- |
| `xllvm` | `✅` | [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim) / [`kernel.org/pub/tools/llvm`](https://www.kernel.org/pub/tools/llvm/) | `23.1.6` | Alle 6 Hosts, alle Standard-LLVM-Targets |
| `xgcc` | `xPack` | [`xpack-dev-tools/mingw-w64-gcc-xpack`](https://github.com/xpack-dev-tools/mingw-w64-gcc-xpack) | `15.2.0-2` | `x86_64`/`i686` Windows MinGW-w64 |
| `xgcc` | `xPack` | [`xpack-dev-tools/arm-none-eabi-gcc-xpack`](https://github.com/xpack-dev-tools/arm-none-eabi-gcc-xpack) | `14.2.1-1.1` | `arm-none-eabi` |
| `xgcc` | `xPack` | [`xpack-dev-tools/aarch64-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/aarch64-none-elf-gcc-xpack) | `14.2.1-1.1` | `aarch64-none-elf` |
| `xgcc` | `xPack` | [`xpack-dev-tools/riscv-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/riscv-none-elf-gcc-xpack) | `14.2.0-3` | `riscv-none-elf` |
| `xgcc` | `gnu-cross` | [`cross-tools/gnu-cross`](https://github.com/cross-tools/gnu-cross) | `20261001` | Linux `x86_64`-Host → 10 Linux-`glibc`-Targets |
| `xgcc` | `musl-cross` | [`cross-tools/musl-cross`](https://github.com/cross-tools/musl-cross) | `20261001` | Linux `x86_64`-Host → 9 Linux-`musl`-Targets |
| `xgcc` | `messense` | [`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains) | `v15.2.0` | macOS `arm64`/`x64`-Hosts → 11 Linux-`glibc`/`musl`-Targets |
| `xgcc` | `Arm` | [Arm GNU Toolchain](https://developer.arm.com/downloads/-/arm-gnu-toolchain-downloads) | `15.2.rel1` | Windows `x64`/`arm64`- & Linux `arm64`-Hosts → ARM Linux `glibc` |
| `xgcc` | `Espressif` | [`espressif/crosstool-NG`](https://github.com/espressif/crosstool-NG) | `16.2.0_20261109` | Alle 6 Hosts → `xtensa-esp-elf` |
