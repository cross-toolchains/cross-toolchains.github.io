---
title: "xios"
description: "iOS 真机与模拟器 SDK sysroot 提取工具及 Clang 包装器。"
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xios/README.md"
---

> **原文来源：** [`cross-toolchains/xsysroot/crates/xios/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xios/README.md)
**提取并部署用于交叉编译的最小化 iOS SDK sysroot。**

纯 Rust CLI 工具，可从用户提供的 `Xcode.xip` 归档包或本地 `Xcode.app` 中提取 `iPhoneOS.sdk` 和 `iPhoneSimulator.sdk`——
无需外部 `xar`/`pbzx`/`cpio` 工具，且不重新分发任何文件。

```console
$ xios splat
  iPhoneOS  [ 1s] █████████████████████████████████ 209.09 MiB/209.09 MiB  📦    splatted

$ ~/.cache/xios/splat/bin/aarch64-apple-ios-clang -c hello.c -o hello.o
$ file hello.o
hello.o: Mach-O 64-bit object arm64
```

---

与 `MacOSX.sdk`（Apple 通过 Command Line Tools 免认证提供，供 [`xmac`](https://crates.io/crates/xmac) 直接拉取）不同，`iPhoneOS.sdk` 和 `iPhoneSimulator.sdk` 仅打包在 `Xcode.xip` / `Xcode.app` 中。**xios** 以纯 Rust 解析 `Xcode.xip`（`xar -> pbzx -> cpio`）（或在 macOS 上直接读取本地 `Xcode.app`），仅将可移植的 iOS SDK 提取至 `~/.cache/xios/splat`，并为真机（`aarch64-apple-ios`）和模拟器（`aarch64-apple-ios-sim`、`x86_64-apple-ios`）生成开箱即用的 `clang` / `clang++` 包装脚本。

## 📦 安装

### 通过二进制安装

```sh
cargo binstall xios
```

### 通过压缩包安装

从 [Releases](https://github.com/cross-toolchains/xsysroot/releases) 下载预编译归档：

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xios-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### 从源码安装

```sh
cargo install xios --locked
cargo install xios
```

`xios` 是自包含的单个二进制文件（纯 Rust 实现，基于 `flate2` 和 `lzma-rs`——无需 `xar`、`pbzx`、`cpio` 或 `xz` 等外部命令）。使用生成的包装脚本进行交叉编译时，您只需在 `PATH` 中备有 LLVM `clang` 与 `lld`（`ld64.lld`）。

## 🚀 用法

```sh
# 在 Linux / Windows / macOS 上：直接从已下载的 Xcode.xip 提取
xios splat --from /path/to/Xcode.xip

# 同时提取 iPhoneSimulator.sdk 及模拟器包装脚本
xios splat --from /path/to/Xcode.xip --simulator

# 在 macOS 上：自动探测本地 /Applications/Xcode.app
xios splat --simulator

# 自定义最低 iOS 部署目标版本和输出目录
xios splat --from /path/to/Xcode.xip --min-ios 15.0 --output /opt/ios-sdk

# 打印探测到的本地 Xcode Developer 路径（macOS）
xios detect
```

### 选项（`xios splat`）

| 参数 | 说明 | 默认值 |
| :--- | :--- | :--- |
| `--from <PATH>` | `Xcode.xip` 归档包或 `Xcode.app` 目录的路径 | 自动探测本地 Xcode（macOS） |
| `--output <DIR>` | 提取的 SDK 与 `bin/` 包装脚本的输出目录 | `~/.cache/xios/splat` |
| `--min-ios <VER>` | 生成的包装脚本使用的最低 iOS 部署目标版本 | `13.0` |
| `--simulator` | 同时提取 `iPhoneSimulator.sdk` 与模拟器包装脚本 | `false` |
| `--clang <PATH>` | 显式指定用于生成包装脚本的底层 LLVM `clang` 二进制路径 | 自动发现 |
| `-v, --verbose` | 部署完成后打印解析出的 SDK 与包装脚本路径 | `false` |

### 输出目录结构

```text
~/.cache/xios/splat/
├── iPhoneOS.sdk/                                # 真机 SDK（头文件 + .tbd 桩库）
├── iPhoneSimulator.sdk/                         # 模拟器 SDK（设置 --simulator 时生成）
└── bin/
    ├── aarch64-apple-ios-clang                  # 真机 (arm64) 包装脚本
    ├── aarch64-apple-ios-clang++
    ├── aarch64-apple-ios-sim-clang              # 模拟器 (arm64) 包装脚本
    ├── aarch64-apple-ios-sim-clang++
    ├── x86_64-apple-ios-clang                   # 模拟器 (x86_64) 包装脚本
    └── x86_64-apple-ios-clang++
```

## 🛠 交叉编译

### Cargo / Rust

```sh
rustup target add aarch64-apple-ios

export SDKROOT=~/.cache/xios/splat/iPhoneOS.sdk
export IPHONEOS_DEPLOYMENT_TARGET=13.0
export CARGO_TARGET_AARCH64_APPLE_IOS_LINKER=~/.cache/xios/splat/bin/aarch64-apple-ios-clang
export CC_aarch64_apple_ios=~/.cache/xios/splat/bin/aarch64-apple-ios-clang
export CXX_aarch64_apple_ios=~/.cache/xios/splat/bin/aarch64-apple-ios-clang++

cargo build --target aarch64-apple-ios --release
```

或通过 [`xforge`](https://crates.io/crates/xforge) 构建：

```sh
xforge build --target aarch64-apple-ios --apple-sdk ~/.cache/xios/splat/iPhoneOS.sdk --release
```

## ⚙️ 工作原理

```text
Xcode.xip ──► xar (zlib TOC: Content) ──► pbzx (分块 XZ) ──► cpio (ODC)
                                                                   │
                                 过滤：.../iPhoneOS*.sdk/**         ▼
                                       .../iPhoneSimulator*.sdk/**
                                                                   ▼
                                                      splat/iPhoneOS.sdk + bin/
```

## 📚 SDK 中包含什么（以及不包含什么）

`iPhoneOS.sdk`（以及传入 `--simulator` 时的 `iPhoneSimulator.sdk`）包含所有 iOS 系统库与框架（`UIKit`、`Foundation`、`CoreGraphics`、`Metal`、`Security` 等）的 C/Objective-C/C++ 头文件、module maps 与 `.tbd`（基于文本的桩库）符号表——足以让 LLVM `clang` + `ld64.lld` 编译并链接原生 iOS 静态库（`.a`）、动态框架及可执行文件。

不包含：iOS 模拟器运行时镜像（用于启动模拟器）、`xcodebuild`、`codesign`、`actool`、`ibtool`、Swift 编译器或 `.ipa` 打包/签名工具。如需跨平台代码签名，请参阅 [`xsign`](https://crates.io/crates/xsign) / [`apple-codesign`](https://crates.io/crates/apple-codesign)。

## 🦀 作为库使用

```sh
cargo add xios --no-default-features
```

```toml
[dependencies]
xios = { version = "0.1", default-features = false }
```

```rust
use std::path::PathBuf;
use xios::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    from: Some(PathBuf::from("/path/to/Xcode.xip")),
    output_dir: splat::default_splat_dir(&cache_dir),
    min_ios: "16.0".to_string(),
    include_simulator: true,
    clang_bin: None,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ 许可证与法律声明

`xios` **工具本身**按您的选择采用 [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xios/LICENSE-APACHE) 或 [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xios/LICENSE-MIT) 双重许可。

`xios` **不会**托管、镜像或重新分发任何 Apple 文件。用户需自行提供 Xcode 归档包，并遵守 Apple 的 Xcode 与 Apple SDK 许可协议。

本项目与 Apple Inc. 没有任何关联，亦未获得其认可。
