---
title: "xgcc"
description: "便携式预编译交叉 GCC 管理器，支持 Linux、Windows MinGW-w64 与嵌入式裸机目标。"
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/crates/xgcc/README.md"
---

> **原文来源：** [`cross-toolchains/xcompiler/crates/xgcc/README.md`](https://github.com/cross-toolchains/xcompiler/blob/main/crates/xgcc/README.md)
**便携式预编译交叉 GCC 工具链管理器，支持 Linux（`gnu`/`musl`）、Windows MinGW-w64 与嵌入式裸机目标。**

跨 Linux、macOS 和 Windows 宿主机直接下载官方、xPack 与社区预编译工具链，无需从源码编译 GCC。完整的主机 × 目标覆盖范围请参阅 **[`docs/target-matrix.md`](/zh-cn/tools/target-matrix/)**。

---

## 📦 安装

### 通过二进制安装

```sh
cargo binstall xgcc
```

### 通过压缩包安装

从 [Releases](https://github.com/cross-toolchains/xcompiler/releases) 下载预编译归档，或直接解压：

```sh
curl -fsSL https://github.com/cross-toolchains/xcompiler/releases/latest/download/xgcc-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### 从源码安装

```sh
cargo install xgcc --locked
cargo install xgcc
```

## 🚀 用法

```sh
# 列出受支持的交叉 GCC 目标
xgcc list

# 从 Linux / macOS / Windows 交叉编译 Windows x86_64 二进制文件
xgcc install --target x86_64-pc-windows-gnu
"$(xgcc path --target x86_64-pc-windows-gnu)" hello.c -o hello.exe

# 编译 ARM Cortex-M 裸机目标文件
xgcc install --target arm-none-eabi
"$(xgcc path --target arm-none-eabi)" -mcpu=cortex-m4 -mthumb -c main.c -o main.o
```

## 上游提供方

| 目标平台 | 上游来源 |
| :--- | :--- |
| `*-unknown-linux-gnu` | [`cross-tools/gnu-cross`](https://github.com/cross-tools/gnu-cross)（Linux x64）、[`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains)（macOS）、[Arm GNU Toolchain](https://developer.arm.com/downloads/-/arm-gnu-toolchain-downloads)（Windows 与 Linux ARM64 → ARM Linux） |
| `*-unknown-linux-musl` | [`cross-tools/musl-cross`](https://github.com/cross-tools/musl-cross)（Linux x64）、[`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains)（macOS） |
| `x86_64-pc-windows-gnu` | [`xpack-dev-tools/mingw-w64-gcc-xpack`](https://github.com/xpack-dev-tools/mingw-w64-gcc-xpack) |
| `i686-pc-windows-gnu` | [`xpack-dev-tools/mingw-w64-gcc-xpack`](https://github.com/xpack-dev-tools/mingw-w64-gcc-xpack) |
| `aarch64-pc-windows-gnu` | [`arm/gnu-toolchain-for-windows-on-arm64`](https://github.com/arm/gnu-toolchain-for-windows-on-arm64) |
| `arm-none-eabi` | [`xpack-dev-tools/arm-none-eabi-gcc-xpack`](https://github.com/xpack-dev-tools/arm-none-eabi-gcc-xpack) |
| `aarch64-none-elf` | [`xpack-dev-tools/aarch64-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/aarch64-none-elf-gcc-xpack) |
| `riscv-none-elf` | [`xpack-dev-tools/riscv-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/riscv-none-elf-gcc-xpack) |
| `xtensa-esp-elf` | [`espressif/crosstool-NG`](https://github.com/espressif/crosstool-NG) |

:::note
**Windows ARM64（`aarch64-pc-windows-msvc`）宿主机：** 由于主线 GCC 尚缺乏完整的 Windows-on-Arm 宿主机支持，上游 xPack 版本未发布原生 `win32-arm64` 宿主机二进制。`xgcc` 会自动回退到 `win32-x64` 归档，可在 Windows 11 ARM64 上通过 Prism x64 转译透明运行。如需原生 Windows ARM64 宿主机二进制，请使用 [`xllvm`](/zh-cn/tools/xllvm/)。

**目标三元组规范化：** 由 [`xtarget`](https://crates.io/crates/xtarget) 驱动，Rust 裸机与 MinGW 三元组（例如 `thumbv7em-none-eabi`、`riscv32imac-unknown-none-elf`、`aarch64-unknown-none`、`x86_64-w64-mingw32`）会自动路由到各自对应的 GCC multilib 工具链。
:::

## 🦀 作为库使用

```sh
cargo add xgcc --no-default-features
```

```toml
[dependencies]
xgcc = { version = "0.1", default-features = false }
```

```rust
let cache_dir = xgcc::default_cache_dir();
let tc = xgcc::install_gcc("arm-none-eabi", &cache_dir)?;
println!("gcc: {}", tc.gcc.display());
```

## 许可证

采用 `MIT OR Apache-2.0` 双重许可。
