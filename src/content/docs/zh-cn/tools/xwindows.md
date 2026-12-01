---
title: "xwindows"
description: "统一的 Windows MSVC CRT + Windows SDK 与 MinGW/UCRT sysroot 管理器。"
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xwindows/README.md"
---

> **原文来源：** [`cross-toolchains/xsysroot/crates/xwindows/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xwindows/README.md)
**从任意平台交叉编译至 Windows（MSVC 与 MinGW/UCRT）。**

纯 Rust CLI 与库，可下载并部署最小化的 Windows MSVC CRT + Windows SDK sysroot（改编自 [`Jake-Shadle/xwin`](https://github.com/Jake-Shadle/xwin)）**以及**通过 HTTP `Range` 从上游 [`mstorsjo/llvm-mingw`](https://github.com/mstorsjo/llvm-mingw) 获取最小化的 MinGW / UCRT sysroot——
无需 Windows 机器、无需 Visual Studio 安装器、无需 Docker，且不重新分发任何文件。

```console
$ xwindows splat --target x86_64-pc-windows-msvc --accept-license
$ ~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-clang -o hello.exe hello.c
$ file hello.exe
hello.exe: PE32+ executable (console) x86-64, for MS Windows

$ xwindows splat --target aarch64-pc-windows-gnullvm
$ ~/.cache/xwindows/splat/aarch64-pc-windows-gnullvm/bin/aarch64-pc-windows-gnullvm-clang -o hello_arm64.exe hello.c
$ file hello_arm64.exe
hello_arm64.exe: PE32+ executable (console) Aarch64, for MS Windows
```

_在一个自包含的 Rust 工具中同时支持 **MSVC**（`*-pc-windows-msvc`）与 **MinGW / UCRT**（`*-pc-windows-gnullvm` / `*-pc-windows-gnu`）。_

---

`xwindows` 在统一的 `xsysroot` 工作流下整合了两种 Windows 交叉编译 ABI：

| ABI | 目标平台 | 上游来源 | 许可确认 |
| :--- | :--- | :--- | :---: |
| **MSVC** | `x86_64`、`aarch64`、`i686`（`*-pc-windows-msvc`） | Microsoft Visual Studio Build Tools 清单（改编自 [`xwin`](https://github.com/Jake-Shadle/xwin)） | `--accept-license` |
| **MinGW / UCRT** | `x86_64`、`aarch64`、`i686`、`armv7`（`*-pc-windows-gnullvm` / `-gnu`） | [`mstorsjo/llvm-mingw`](https://github.com/mstorsjo/llvm-mingw)（HTTP `Range` 仅拉取 sysroot） | 开源许可 |

由于每台机器都是直接从 Microsoft CDN 或 GitHub Releases 下载，`xwindows` 从不托管或重新分发任何第三方 SDK 文件。

## 📦 安装

### 通过二进制安装

```sh
cargo binstall xwindows
```

### 通过压缩包安装

从 [Releases](https://github.com/cross-toolchains/xsysroot/releases) 下载预编译归档：

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xwindows-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### 从源码安装

```sh
cargo install xwindows --locked
cargo install xwindows
```

使用生成的包装脚本进行编译与链接时，您只需在 `PATH` 中备有 LLVM `clang` 与 `lld`（`lld-link` / `ld.lld`）（或通过 [`xllvm`](https://crates.io/crates/xllvm) 托管管理）。

## 🚀 用法

```sh
# 列出所有受支持的 Windows 目标（MSVC + MinGW/UCRT）
xwindows list

# 部署 Windows x86_64 MSVC CRT + Windows SDK（交互式许可确认提示）
xwindows splat --target x86_64-pc-windows-msvc

# 用于 MSVC 的 CI 单行命令（也可设置 XWINDOWS_ACCEPT_LICENSE=1）
xwindows splat --target aarch64-pc-windows-msvc --accept-license

# 通过 HTTP Range 部署最小化 MinGW / UCRT sysroot（无需许可确认提示）
xwindows splat --target x86_64-pc-windows-gnullvm
xwindows splat --target aarch64-pc-windows-gnullvm

# 与第 2 层托管的 LLVM（xllvm）配合使用
xwindows splat --target x86_64-pc-windows-msvc --accept-license --clang "$(xllvm path --managed)"

# 预先下载软件包至 ~/.cache/xwindows，暂不解包部署
xwindows download --target x86_64-pc-windows-gnullvm
```

### 选项（`xwindows splat`）

| 参数 | 说明 | 默认值 |
| :--- | :--- | :--- |
| `-t, --target <TRIPLE>` | 目标三元组（`x86_64-pc-windows-msvc`、`aarch64-pc-windows-gnullvm` 等） | `x86_64-pc-windows-msvc` |
| `--output <DIR>` | sysroot 与 `bin/` 包装脚本的输出目录 | `<cache-dir>/splat/<target>` |
| `--cache-dir <DIR>` | 缓存根目录 | `~/.cache/xwindows` |
| `--clang <PATH>` | 显式指定用于生成包装脚本的底层 LLVM `clang` 二进制路径 | 自动发现 |
| `--accept-license` | 确认接受 Microsoft MSVC 许可协议（`XWINDOWS_ACCEPT_LICENSE=1`） | TTY 中交互式提示 |
| `--sdk-version <VER>` | 指定 Windows SDK 版本（MSVC） | 最新可用版本 |
| `--crt-version <VER>` | 指定 MSVC CRT 版本（MSVC） | 最新可用版本 |
| `--include-atl` | 包含 Active Template Library 头文件与库（MSVC） | `false` |
| `--use-winsysroot-style` | 使用 `clang-cl /winsysroot` 目录布局（MSVC） | `false` |
| `--mingw-release <TAG>` | 上游 `mstorsjo/llvm-mingw` 发布标签（MinGW） | `20261117` |
| `--crt <ucrt\|msvcrt>` | MinGW C 运行时变体 | `ucrt` |
| `-v, --verbose` | 部署完成后打印解析出的 sysroot 与包装脚本路径 | `false` |

### 输出目录结构

```text
~/.cache/xwindows/
├── msvc/                                               # 缓存的 Microsoft VS 清单与安装包载荷
├── dl/
│   └── llvm-mingw-<release>-ucrt-<arch>-sysroot.zip    # HTTP Range 精简 zip 缓存
└── splat/
    ├── x86_64-pc-windows-msvc/
    │   ├── crt/                                        # MSVC CRT 头文件与库
    │   ├── sdk/                                        # Windows SDK (ucrt / um / shared)
    │   └── bin/
    │       ├── x86_64-pc-windows-msvc-clang
    │       ├── x86_64-pc-windows-msvc-clang++
    │       ├── x86_64-pc-windows-msvc-clang-cl
    │       └── x86_64-pc-windows-msvc-lld-link
    └── x86_64-pc-windows-gnullvm/
        ├── sysroot/                                    # MinGW-w64 UCRT 头文件、库、libc++、builtins
        └── bin/
            ├── x86_64-pc-windows-gnullvm-clang
            └── x86_64-pc-windows-gnullvm-clang++
```

## 🛠 交叉编译

### C / C++（MSVC 与 MinGW）

```sh
# MSVC
~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-clang -o hello.exe hello.c
~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-clang++ -o app.exe main.cpp

# MinGW / UCRT
~/.cache/xwindows/splat/x86_64-pc-windows-gnullvm/bin/x86_64-pc-windows-gnullvm-clang -o hello.exe hello.c
~/.cache/xwindows/splat/x86_64-pc-windows-gnullvm/bin/x86_64-pc-windows-gnullvm-clang++ -o app.exe main.cpp
```

### Cargo / Rust

```sh
# Windows MSVC
rustup target add x86_64-pc-windows-msvc
export CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_LINKER=~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-lld-link
export CC_x86_64_pc_windows_msvc=~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-clang-cl
cargo build --target x86_64-pc-windows-msvc --release

# Windows MinGW / UCRT (gnullvm)
rustup target add x86_64-pc-windows-gnullvm
export CARGO_TARGET_X86_64_PC_WINDOWS_GNULLVM_LINKER=~/.cache/xwindows/splat/x86_64-pc-windows-gnullvm/bin/x86_64-pc-windows-gnullvm-clang
export CC_x86_64_pc_windows_gnullvm=~/.cache/xwindows/splat/x86_64-pc-windows-gnullvm/bin/x86_64-pc-windows-gnullvm-clang
cargo build --target x86_64-pc-windows-gnullvm --release
```

## 🦀 作为库使用

```sh
cargo add xwindows --no-default-features
```

```toml
[dependencies]
xwindows = { version = "0.1", default-features = false }
```

```rust
use xwindows::splat::{self, SplatOptions};
use xwindows::target::WindowsTarget;

let target = WindowsTarget::parse("x86_64-pc-windows-gnullvm")?;
let opts = SplatOptions::for_target(target);
splat::run_splat(&opts)?;
```

## ⚖️ 许可证与法律声明

`xwindows` **工具本身**按您的选择采用 [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-APACHE) 或 [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-MIT) 双重许可。

`src/msvc/` 中的 MSVC CRT 与 Windows SDK 拉取、解包和部署引擎改编自 [**Jake-Shadle/xwin**](https://github.com/Jake-Shadle/xwin)（采用 Apache-2.0 OR MIT 双重许可）。

为 `*-pc-windows-msvc` 目标下载的 Microsoft CRT 与 Windows SDK 文件受 Microsoft [Visual Studio / Windows SDK 许可协议](https://go.microsoft.com/fwlink/?LinkId=2086102) 约束。MinGW/UCRT sysroot 直接从上游 [`mstorsjo/llvm-mingw`](https://github.com/mstorsjo/llvm-mingw) 依据其开源许可证获取。`xwindows` **不会**托管、镜像或重新分发任何第三方 SDK 文件。

本项目与 Microsoft Corporation 没有任何关联，亦未获得其认可。
