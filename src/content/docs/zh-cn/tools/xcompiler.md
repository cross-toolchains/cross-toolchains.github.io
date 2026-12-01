---
title: "xcompiler"
description: "统一的便携式编译器管理器（xllvm + xgcc），支持 4 模式回退调度。"
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/README.md"
---

> **原文来源：** [`cross-toolchains/xcompiler/README.md`](https://github.com/cross-toolchains/xcompiler/blob/main/README.md)
**统一的便携式编译器管理器（`xllvm` + `xgcc`），面向零 Docker 交叉编译。**

在 Linux、macOS 与 Windows 上直接与 [`xsysroot`](https://github.com/cross-toolchains/xsysroot) 和 [`xforge`](https://github.com/cross-toolchains/xforge) 配合使用。

---

## 包含的 Crate

| Crate | 引擎 | 目标平台 | 上游来源 |
| :--- | :--- | :--- | :--- |
| [`xllvm`](/zh-cn/tools/xllvm/) | **LLVM**（`clang` + `lld` + binutils） | Linux、Windows MSVC 与 gnullvm、macOS、iOS、Android、OpenHarmony、WebAssembly | [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim)<br>[`kernel.org/pub/tools/llvm`](https://www.kernel.org/pub/tools/llvm/) |
| [`xgcc`](/zh-cn/tools/xgcc/) | **GCC**（交叉编译器） | Linux（`gnu` / `musl`）、Windows MinGW（`*-pc-windows-gnu`）、嵌入式裸机（`arm-none-eabi`、`aarch64-none-elf`、`riscv-none-elf`、`xtensa-esp-elf`） | [`cross-tools/gnu-cross`](https://github.com/cross-tools/gnu-cross)、[`cross-tools/musl-cross`](https://github.com/cross-tools/musl-cross)<br>[`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains)<br>[Arm GNU Toolchain](https://developer.arm.com/downloads/-/arm-gnu-toolchain-downloads)<br>[`xpack-dev-tools/*-gcc-xpack`](https://github.com/xpack-dev-tools)<br>[`espressif/crosstool-NG`](https://github.com/espressif/crosstool-NG) |
| `xcompiler` | 统一 CLI + 库 | 重新导出 `xllvm` 与 `xgcc`，并提供 4 模式回退调度（`ResolveOptions`）和 `xcompiler matrix` | — |
| `xcompiler-core` | 共享库 | 流式 HTTP、纯 Rust `.tar.xz`/`.tar.gz`/`.zip` 解压、进度条、`cli-table` | — |

完整的主机 × 目标支持矩阵与 4 模式调度策略（`strict llvm`、`strict gcc`、`llvm first fallback gcc`、`gcc first fallback llvm`）请参阅 **[`docs/target-matrix.md`](/zh-cn/tools/target-matrix/)**。

## 📦 安装

### 通过二进制安装

```sh
cargo binstall xcompiler
```

### 通过压缩包安装

从 [Releases](https://github.com/cross-toolchains/xcompiler/releases) 下载预编译归档，或直接解压：

```sh
curl -fsSL https://github.com/cross-toolchains/xcompiler/releases/latest/download/xcompiler-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### 从源码安装

```sh
cargo install xcompiler --locked
cargo install xcompiler
```

## 🚀 用法

```sh
# 1) 检查宿主机与托管编译器健康状态（验证 clang + lld）
xcompiler doctor

# 2) 安装便携精简版 LLVM（约 26 MiB）并在当前 Shell 中暴露 clang/lld
xcompiler install llvm 23.1.6
eval "$(xllvm env --managed)"
clang hello.c -o hello

# 3) 与 xsysroot（xlinux / xdroid / xmac / xios / xohos）配合进行交叉编译
xlinux splat --target x86_64-unknown-linux-gnu --clang "$(xllvm path --managed)"
~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang hello.c -o hello_linux

# 4) 或者使用 xgcc 交叉编译 Linux / Windows MinGW / ARM 裸机程序
xcompiler install gcc --target x86_64-pc-windows-gnu
"$(xgcc path --target x86_64-pc-windows-gnu)" hello.c -o hello.exe

# 5) 查看实时 Target x Host 支持矩阵并测试 4 模式回退调度
xcompiler matrix
xcompiler resolve --target x86_64-unknown-linux-gnu --backend gcc --fallback
xcompiler resolve --target xtensa-esp-elf --backend llvm --fallback
```

### 作为 Rust 库使用

```rust
use xcompiler::xllvm::{InstallOptions, resolve_or_install};

let llvm = resolve_or_install(&InstallOptions::default(), false)?;
println!("clang: {}", llvm.clang.display());
println!("lld:   {}", llvm.lld.display());
```

## 🦀 作为库使用

```sh
cargo add xcompiler --no-default-features
```

```toml
[dependencies]
xcompiler = { version = "0.1", default-features = false }
```

```rust
use xcompiler::xllvm::{self, InstallOptions};

let tc = xllvm::install_llvm(&InstallOptions::default())?;
println!("clang: {}", tc.clang.display());
```

## 许可证

采用 `MIT OR Apache-2.0` 双重许可。
