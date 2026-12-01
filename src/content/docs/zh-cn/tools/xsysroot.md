---
title: "xsysroot"
description: "零 Docker 目标 sysroot 与 SDK 管理器，支持 Linux、macOS、iOS、Android、OpenHarmony 和 Windows。"
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/README.md"
---

> **原文来源：** [`cross-toolchains/xsysroot/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/README.md)
**最小化、密封可复现的交叉编译目标 sysroot——随时随地一键获取。**

纯 Rust 单文件二进制 sysroot 拉取工具集，支持 Android、macOS、iOS、Linux（`glibc` 与 `musl`）、Windows（`msvc` 与 `mingw`）以及 OpenHarmony——
无需 Docker、无需安装庞大 IDE，且不重新分发任何第三方文件。

---

## 🧰 包含的 Crate

| Crate | 目标平台 | 上游来源 | 典型下载体积 |
| :--- | :--- | :--- | :---: |
| [**`xdroid`**](/zh-cn/tools/xdroid/) | Android（`aarch64`/`armv7a`/`i686`/`x86_64`） | Google NDK `.zip`（通过 HTTP Range 仅拉取 `sysroot/`） | **~ 47 MiB** |
| [**`xmac`**](/zh-cn/tools/xmac/) | macOS（`arm64` / `x86_64`） | Apple 公共 CLT CDN（`xar -> pbzx -> cpio`） | **~ 56 MiB** |
| [**`xios`**](/zh-cn/tools/xios/) | iOS / iOS Simulator（`arm64` / `x86_64`） | 用户本地提供的 `Xcode.xip` / `Xcode.app` | 本地 |
| [**`xlinux`**](/zh-cn/tools/xlinux/) | Linux（`glibc 2.28/2.31/2.36` 与 `musl`） | Debian `.deb` / Alpine `.apk` | **~ 9–11 MiB** |
| [**`xohos`**](/zh-cn/tools/xohos/) | OpenHarmony（`aarch64` / `armv7` / `x86_64`） | OpenHarmony 公共 SDK 镜像 | 流式拉取 |
| [**`xwindows`**](/zh-cn/tools/xwindows/) | Windows（`msvc` 与 `gnullvm` / `gnu`） | Microsoft VS Build Tools（`xwin`）与 `llvm-mingw`（HTTP Range） | **~ 27 MiB**（MinGW） |
| [**`xsysroot`**](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xsysroot) | 统一 CLI 与门面库（facade） | 调度上述所有平台工具 | — |

## 📦 安装

安装统一的 `xsysroot` CLI（或按需安装单个 crate：`xdroid`、`xmac`、`xios`、`xlinux`、`xohos`、`xwindows`）。

### 通过二进制安装

```sh
cargo binstall xsysroot
```

### 通过压缩包安装

从 [Releases](https://github.com/cross-toolchains/xsysroot/releases) 下载预编译归档：

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xsysroot-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### 从源码安装

```sh
cargo install xsysroot --locked
# 或者
cargo install xsysroot
```

## 🚀 快速开始

```sh
# 列出所有受支持的平台
xsysroot list

# 解包部署目标平台 sysroot
xsysroot splat android --accept-license
xsysroot splat macos   --accept-license
xsysroot splat linux   --target x86_64-unknown-linux-gnu.2.31
xsysroot splat ohos
xsysroot splat windows --target x86_64-pc-windows-msvc --accept-license
xsysroot splat windows --target x86_64-pc-windows-gnullvm
xsysroot splat ios     --from /path/to/Xcode.xip
```

## 🦀 作为库使用

```sh
cargo add xsysroot --no-default-features
```

```toml
[dependencies]
xsysroot = { version = "0.1", default-features = false }
```

```rust
use xsysroot::xwindows::{splat::{self, SplatOptions}, target::WindowsTarget};

let target = WindowsTarget::parse("x86_64-pc-windows-gnullvm")?;
let opts = SplatOptions::for_target(target);
splat::run_splat(&opts)?;
```

## ⚖️ 许可证与法律声明

本仓库中的所有工具均按您的选择采用 [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-APACHE) 或 [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-MIT) 双重许可。

`xsysroot` **不会**托管、镜像或重新分发任何第三方 SDK 或 NDK 文件。每台机器都会依据相应上游供应商的许可条款直接从上游下载。
