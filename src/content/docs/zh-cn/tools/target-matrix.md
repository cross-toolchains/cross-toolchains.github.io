---
title: "Target × Host 支持矩阵"
description: "xllvm 与 xgcc 在全部 6 种宿主机及 4 种调度模式下的完整支持矩阵。"
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/docs/target-matrix.md"
---

> **原文来源：** [`cross-toolchains/xcompiler/docs/target-matrix.md`](https://github.com/cross-toolchains/xcompiler/blob/main/docs/target-matrix.md)
本文档记录了 `xllvm` 与 `xgcc` 在全部 6 种受支持宿主机上的精确编译器后端覆盖情况，方便您在 `xcompiler` / `xforge` 中选择或调整调度策略。

您也可以随时直接通过 CLI 打印实时矩阵：

```sh
xcompiler matrix
```

---

## 1. 4 模式调度策略

`xllvm` 与 `xgcc` 本身均采用**严格模式**——两者都不会静默切换后端。  
回退行为仅在 `xcompiler` 调度层通过两个正交参数（`backend`、`fallback`）控制，其中 `fallback` 默认为 **`false`**：

| 模式 | Rust（`ResolveOptions`） | CLI | 行为 | 典型使用场景 |
| :--- | :--- | :--- | :--- | :--- |
| **Strict LLVM** *(默认)* | `backend: Llvm, fallback: false` | `--backend llvm` | 使用 `xllvm`；若 `xllvm` 不支持该目标则失败 | 可复现的纯 LLVM 构建 |
| **Strict GCC** | `backend: Gcc, fallback: false` | `--backend gcc` | 使用 `xgcc`；若当前 `(host, target)` 无预编译 GCC 则失败 | 严格的 GNU/GCC ABI 或嵌入式构建 |
| **LLVM 优先，回退 GCC** | `backend: Llvm, fallback: true` | `--backend llvm --fallback` | 优先使用 `xllvm`；当 LLVM 缺少对应后端时回退至 `xgcc` | 跨平台构建包括 `xtensa-esp-elf`（ESP32/S2/S3）在内的全量目标 |
| **GCC 优先，回退 LLVM** | `backend: Gcc, fallback: true` | `--backend gcc --fallback` | 优先使用 `xgcc`；当当前宿主机无预编译 GCC 时回退至 `xllvm` | 从 Windows 交叉构建 Linux（`x86_64-unknown-linux-gnu`）、macOS/iOS/Android 目标 |

### CLI 示例

```sh
# 严格 GCC 模式（在 Windows -> x86_64-unknown-linux-gnu 上会失败）
xcompiler resolve --target x86_64-unknown-linux-gnu --backend gcc

# GCC 优先，回退 LLVM（在 Linux/macOS 上使用 xgcc，在 Windows 上回退至 xllvm）
xcompiler resolve --target x86_64-unknown-linux-gnu --backend gcc --fallback

# LLVM 优先，回退 GCC（将 xtensa-esp-elf 路由至 xgcc，其余全部路由至 xllvm）
xcompiler resolve --target xtensa-esp-elf --backend llvm --fallback
```

---

## 2. 支持矩阵

**列说明：**
- **`xllvm (all 6 hosts)`**：`xllvm` 在全部 6 种宿主机（`linux-x64`、`linux-arm64`、`darwin-arm64`、`darwin-x64`、`win-x64`、`win-arm64`）上均提供便携式 `clang` + `lld`，因此合并为单列展示而非 6 个相同的列。配合表中列出的 `xsysroot` crate（如 `xlinux`、`xmac`、`xwindows`）即可获得操作系统头文件与库。
- **`xgcc (<host>)`**：预编译交叉 **GCC** 工具链因宿主机 OS/架构而异，因此每种宿主机各占一列，显示所下载的 `xgcc` 上游提供方（`xPack`、`gnu-cross`、`musl-cross`、`messense`、`Arm`、`Espressif`）。
- **`—`**：该后端在此宿主机上不可用（在严格模式下会失败；启用 `--fallback` 时将路由至另一个后端）。

> **Windows ARM64（`win-arm64`）**：`xllvm` 提供原生 `win-arm64` 二进制；标有 `*` 的 `xgcc` 条目会通过 Windows Prism x64 转译使用 `win32-x64` / `mingw-w64-x86_64` 归档。

### 2.1 操作系统目标（LLVM 主导）

这些目标由 `xllvm`（`clang` + `lld`）配合 `xsysroot`（`xmac`、`xios`、`xdroid`、`xohos`、`xwindows`）提供支持，没有对应的预编译 `xgcc`。

| Target | `xllvm (all 6 hosts)` | `xgcc (all 6 hosts)` | Sysroot（`xsysroot`） |
| :--- | :---: | :---: | :--- |
| `aarch64-apple-darwin` / `x86_64-apple-darwin` | ✅ | — | `xmac` |
| `aarch64-apple-ios` / `*-apple-ios-sim` | ✅ | — | `xios` |
| `aarch64-linux-android` / `armv7-linux-androideabi` / `x86_64-linux-android` | ✅ | — | `xdroid` |
| `aarch64-unknown-linux-ohos` / `armv7-unknown-linux-ohos` / `x86_64-unknown-linux-ohos` | ✅ | — | `xohos` |
| `x86_64-pc-windows-msvc` / `aarch64-pc-windows-msvc` / `i686-pc-windows-msvc` | ✅ | — | `xwindows` |
| `x86_64-pc-windows-gnullvm` / `aarch64-pc-windows-gnullvm` | ✅ | — | `xwindows`（MinGW/UCRT） |
| `wasm32-unknown-unknown` / `wasm32-wasip1` / `wasm32-wasip2` | ✅ | — | 内置 `wasm-ld` |

### 2.2 Windows MinGW-w64（`*-pc-windows-gnu`）

| Target | `xllvm (all 6 hosts)` | `xgcc (linux-x64)` | `xgcc (linux-arm64)` | `xgcc (darwin-arm64)` | `xgcc (darwin-x64)` | `xgcc (win-x64)` | `xgcc (win-arm64)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `x86_64-pc-windows-gnu` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `i686-pc-windows-gnu` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `aarch64-pc-windows-gnu` | ✅ | — | — | — | — | — | — |

> *`win-arm64` 上的 `xPack*` 通过 Windows Prism 转译使用 `win32-x64` 归档。  
> `aarch64-pc-windows-gnu` 的自动化 GCC 下载目前正等待上游 `xpack-dev-tools/mingw-w64-gcc-xpack#4`；在此期间可启用 `--fallback` 以使用 `xllvm`，或改用目标 `aarch64-pc-windows-gnullvm`。

### 2.3 Linux GNU（`glibc`）

> 在 `xllvm` 上需配合 **`xlinux`** 使用（在全部 6 种宿主机上均支持任意固定版本，如 `glibc 2.17` / `2.28` / `2.31`）。预编译的 `xgcc` 归档自带固定版本的 glibc sysroot（也可通过 `--sysroot` 传入 `xlinux` 的 sysroot）。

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

### 2.5 嵌入式裸机

| Target | `xllvm (all 6 hosts)` | `xgcc (linux-x64)` | `xgcc (linux-arm64)` | `xgcc (darwin-arm64)` | `xgcc (darwin-x64)` | `xgcc (win-x64)` | `xgcc (win-arm64)` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `arm-none-eabi` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `aarch64-none-elf` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `riscv-none-elf` | ✅ | xPack | xPack | xPack | xPack | xPack | xPack* |
| `xtensa-esp-elf` | — | Espressif | Espressif | Espressif | Espressif | Espressif | Espressif* |

> 标准上游 LLVM（`llvm-slim`）不包含 Xtensa 后端，因此 `xtensa-esp-elf`（以及 Rust `xtensa-esp32*-none-elf` 三元组）需要通过 `xgcc` 编译——可使用 `--backend gcc` 或 `--backend llvm --fallback`。

---

## 3. 上游提供方与锁定版本

| 后端 | 标识 | 上游仓库 / 来源 | 锁定版本 | 覆盖范围 |
| :--- | :--- | :--- | :--- | :--- |
| `xllvm` | `✅` | [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim) / [`kernel.org/pub/tools/llvm`](https://www.kernel.org/pub/tools/llvm/) | `23.1.6` | 全部 6 种宿主机、全部标准 LLVM 目标 |
| `xgcc` | `xPack` | [`xpack-dev-tools/mingw-w64-gcc-xpack`](https://github.com/xpack-dev-tools/mingw-w64-gcc-xpack) | `15.2.0-2` | `x86_64`/`i686` Windows MinGW-w64 |
| `xgcc` | `xPack` | [`xpack-dev-tools/arm-none-eabi-gcc-xpack`](https://github.com/xpack-dev-tools/arm-none-eabi-gcc-xpack) | `14.2.1-1.1` | `arm-none-eabi` |
| `xgcc` | `xPack` | [`xpack-dev-tools/aarch64-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/aarch64-none-elf-gcc-xpack) | `14.2.1-1.1` | `aarch64-none-elf` |
| `xgcc` | `xPack` | [`xpack-dev-tools/riscv-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/riscv-none-elf-gcc-xpack) | `14.2.0-3` | `riscv-none-elf` |
| `xgcc` | `gnu-cross` | [`cross-tools/gnu-cross`](https://github.com/cross-tools/gnu-cross) | `20261001` | Linux `x86_64` 宿主机 → 10 个 Linux `glibc` 目标 |
| `xgcc` | `musl-cross` | [`cross-tools/musl-cross`](https://github.com/cross-tools/musl-cross) | `20261001` | Linux `x86_64` 宿主机 → 9 个 Linux `musl` 目标 |
| `xgcc` | `messense` | [`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains) | `v15.2.0` | macOS `arm64`/`x64` 宿主机 → 11 个 Linux `glibc`/`musl` 目标 |
| `xgcc` | `Arm` | [Arm GNU Toolchain](https://developer.arm.com/downloads/-/arm-gnu-toolchain-downloads) | `15.2.rel1` | Windows `x64`/`arm64` 与 Linux `arm64` 宿主机 → ARM Linux `glibc` |
| `xgcc` | `Espressif` | [`espressif/crosstool-NG`](https://github.com/espressif/crosstool-NG) | `16.2.0_20261109` | 全部 6 种宿主机 → `xtensa-esp-elf` |
