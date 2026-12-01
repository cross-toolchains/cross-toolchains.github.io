---
title: "xmac"
description: "纯 Rust 实现的 macOS SDK sysroot 获取工具与 Clang 包装器，直连 Apple 公共 CDN。"
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xmac/README.md"
---

> **原文来源：** [`cross-toolchains/xsysroot/crates/xmac/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xmac/README.md)
**从任意平台交叉编译至 macOS。**

纯 Rust CLI 工具，直接从 Apple 公共软件更新 CDN 下载并解包最小化的 `MacOSX.sdk` sysroot——
无需 Apple ID、无需 Mac 设备、无需 Xcode、无需外部 `xar`/`pbzx`/`cpio` 工具，且不重新分发任何文件。

```console
$ xmac splat
Do you accept the license at https://www.apple.com/legal/sla/ (yes | no)?
yes
license accepted!
  Catalog [ 3s] █████████████████████████████████   6.72 MiB/  6.72 MiB  📥  downloaded
  SDK     [ 6s] █████████████████████████████████ 626.58 MiB/626.58 MiB  📦    splatted

$ ~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang -o hello hello.c
$ file hello
hello: Mach-O 64-bit executable arm64
```

_数秒内获得完整可链接的 `MacOSX.sdk`——仅需下载 **~56 MiB**，无需动辄数 GiB 的 Xcode 归档包。_

---

[xwin](https://github.com/Jake-Shadle/xwin) 让从 Linux/macOS CI 编译 Windows 目标成为可能，而 [Jarred-Sumner/xmac](https://github.com/Jarred-Sumner/xmac) 开创了从 Apple 公共 CDN 拉取 `MacOSX.sdk` 的先河。**本 `xmac` 是一个自包含的单文件二进制 Rust 实现**：它获取 Apple 的公共软件更新目录（`swscan.apple.com`），在**无需认证**的情况下仅下载独立的 **~56 MiB** `CLTools_macOS*_SDK.pkg` 子包，完全在进程内解包 Apple 的 `xar -> pbzx -> cpio` 三层结构，并为 `arm64` 和 `x86_64` 生成开箱即用的 `clang` / `clang++` 包装脚本。

| | 下载体积 | 是否需要 Apple ID | 是否需要 Mac |
| :--- | :--- | :---: | :---: |
| Xcode `.xip` | 3 – 8 GiB | ✅ 需要 | ✅ 需要 |
| Command Line Tools `.dmg` | ~ 1 GiB | ✅ 需要 | ✅ 需要 |
| **xmac**（CLT SDK 子包） | **~ 56 MiB** | **❌ 不需要** | **❌ 不需要** |

由于每台机器都是直接从 Apple 公共 CDN 下载 SDK 包，`xmac` 从不托管或重新分发任何 Apple 文件。用户在下载前需确认同意 Apple 软件许可协议（`--accept-license`）。

## 📦 安装

### 通过二进制安装

```sh
cargo binstall xmac
```

### 通过压缩包安装

从 [Releases](https://github.com/cross-toolchains/xsysroot/releases) 下载预编译归档：

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xmac-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### 从源码安装

```sh
cargo install xmac --locked
cargo install xmac
```

`xmac` 是自包含的单个二进制文件（纯 Rust 实现，基于 `ureq`、`flate2` 和 `lzma-rs`——无需 Bun、`xz`、`xar`、`pbzx` 或 `cpio` 等外部命令）。实际使用生成的包装脚本进行交叉编译时，您只需在 `PATH` 中备有 LLVM `clang` 与 `lld`（`ld64.lld`）。

## 🚀 用法

```sh
# 交互模式：提示确认 Apple 许可协议，并解包部署至 ~/.cache/xmac/splat
xmac splat

# CI 单行命令（也可设置 XMAC_ACCEPT_LICENSE=1）
xmac splat --accept-license

# 指定特定的 Apple 目录产品 ID 与自定义输出目录
xmac splat --accept-license --product 052-59890 --output /opt/mac-sdk

# 仅预先下载约 56 MiB 的 SDK .pkg 至 ~/.cache/xmac/dl
xmac download --accept-license

# 列出 Apple 公共目录中可用的 CLTools macOS SDK 软件包
xmac list
```

### 选项（`xmac splat`）

| 参数 | 说明 | 默认值 |
| :--- | :--- | :--- |
| `--accept-license` | 确认接受 Apple 软件许可协议（也可设置 `XMAC_ACCEPT_LICENSE=1`） | TTY 中交互式提示 |
| `--product <ID>` | 指定 Apple 软件更新目录产品 ID | 最新可用版本 |
| `--output <DIR>` | `MacOSX.sdk` 与 `bin/` 包装脚本的输出目录 | `<cache-dir>/splat` |
| `--cache-dir <DIR>` | 缓存根目录（`.pkg` 归档存放在 `<cache-dir>/dl`） | `~/.cache/xmac` |
| `--clang <PATH>` | 显式指定用于生成包装脚本的底层 LLVM `clang` 二进制路径 | 自动发现 |
| `-v, --verbose` | 部署完成后打印解析出的 `MacOSX.sdk` 与 `bin/` 路径 | `false` |

### 输出目录结构

```text
~/.cache/xmac/
├── dl/
│   └── CLTools_<product>_macOSNMOS_SDK.pkg      # 缓存的约 56 MiB Apple SDK 软件包
└── splat/                                       # 默认 --output 目录
    ├── MacOSX.sdk/
    │   ├── SDKSettings.json
    │   ├── usr/include/                         # C、POSIX、Darwin 与 libc++ 头文件
    │   ├── usr/lib/                             # libSystem.tbd 与系统桩库
    │   └── System/Library/Frameworks/           # Cocoa、CoreFoundation、Metal 等框架 (.tbd)
    └── bin/
        ├── aarch64-apple-darwin-clang           # 适用于 arm64 与 x86_64 的 clang/clang++ 包装脚本
        ├── aarch64-apple-darwin-clang++
        ├── x86_64-apple-darwin-clang
        └── x86_64-apple-darwin-clang++
```

## 🛠 交叉编译

### C / C++ / Objective-C（Shell、Make、Ninja）

```sh
~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang -framework CoreFoundation -o hello hello.c
~/.cache/xmac/splat/bin/x86_64-apple-darwin-clang++ -o app main.cpp
```

### Cargo / Rust

```sh
rustup target add aarch64-apple-darwin

export SDKROOT=~/.cache/xmac/splat/MacOSX.sdk
export CARGO_TARGET_AARCH64_APPLE_DARWIN_LINKER=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang
export CC_aarch64_apple_darwin=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang
export CXX_aarch64_apple_darwin=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang++

cargo build --target aarch64-apple-darwin --release
```

或通过 [`xforge`](https://crates.io/crates/xforge) 零配置构建：

```sh
xforge build --target aarch64-apple-darwin --accept-apple-license --release
```

### CMake

```sh
cmake -B build -G Ninja \
  -DCMAKE_SYSTEM_NAME=Darwin \
  -DCMAKE_OSX_SYSROOT=~/.cache/xmac/splat/MacOSX.sdk \
  -DCMAKE_C_COMPILER=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang \
  -DCMAKE_CXX_COMPILER=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang++
cmake --build build
```

### Go (CGO)

```sh
CGO_ENABLED=1 GOOS=darwin GOARCH=arm64 \
  CC=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang \
  go build -o hello .
```

## ⚙️ 工作原理

```text
swscan.apple.com ──► 公共软件更新目录 (.sucatalog XML plist)
                        │  定位最新的 CLTools_macOS*_SDK.pkg
                        ▼
swcdn.apple.com  ──► CLTools_macOS*_SDK.pkg           (~56 MiB，无需认证)
                        │
                        ▼
                     xar (zlib TOC) ──► pbzx (分块 XZ) ──► cpio (ODC)
                                                                 │
                                                                 ▼
                                                      splat/MacOSX.sdk/ + bin/
```

`xmac` 以纯 Rust 解析全部三层 Apple 容器格式（`xar`、`pbzx` 和 `cpio`），将解压出的 `MacOSX*.sdk/` 目录树直接流式写入磁盘，同时完整保留符号链接与文件权限。

## 📚 SDK 中包含什么（以及不包含什么）

`MacOSX.sdk` 包含所有 macOS 系统库与框架的头文件、module maps 以及 `.tbd`（基于文本的桩库）符号表——足以让 LLVM `clang` + `ld64.lld` 为 `aarch64-apple-darwin` 和 `x86_64-apple-darwin` 编译并链接完整的 Mach-O 可执行文件与 `.dylib` 动态库。

不包含（未包含在 SDK 子包中的仅限 macOS 工具）：`codesign`、`xcodebuild`、`actool`、`ibtool` 以及 Swift 编译器。如需从 Linux/Windows 进行代码签名与公证，请参阅 [`xsign`](https://crates.io/crates/xsign) / [`apple-codesign`](https://crates.io/crates/apple-codesign)。

## 🦀 作为库使用

```sh
cargo add xmac --no-default-features
```

```toml
[dependencies]
xmac = { version = "0.1", default-features = false }
```

```rust
use xmac::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    product_id: None,
    output_dir: splat::default_splat_dir(&cache_dir),
    cache_dir,
    clang_bin: None,
    accept_license: true,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ 许可证与法律声明

`xmac` **工具本身**按您的选择采用 [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xmac/LICENSE-APACHE) 或 [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xmac/LICENSE-MIT) 双重许可。

其下载的 SDK 归 Apple 所有，受 Apple [软件许可协议](https://www.apple.com/legal/sla/) 约束。`xmac` **不会**托管、镜像或重新分发任何 Apple 文件——请直接在本地环境或 CI 任务中运行 `xmac`，切勿提交或再分发提取出的 SDK。`xmac` 仅与 `swscan.apple.com` 和 `swcdn.apple.com` 通信。

本项目与 Apple Inc. 没有任何关联，亦未获得其认可。
