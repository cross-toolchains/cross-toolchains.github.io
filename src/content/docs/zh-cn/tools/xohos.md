---
title: "xohos"
description: "面向 Rust Tier-2 目标的 OpenHarmony NDK sysroot 获取工具与 Clang 包装器。"
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xohos/README.md"
---

> **原文来源：** [`cross-toolchains/xsysroot/crates/xohos/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xohos/README.md)
**从任意平台交叉编译至 OpenHarmony / 鸿蒙（HarmonyOS）。**

纯 Rust CLI 工具，直接从 OpenHarmony 官方公共 SDK 发布流中仅拉取 `native-*.zip`，在进程内提取 `sysroot/` 并生成 LLVM `clang` 包装脚本——
无需 DevEco Studio、无需外部 `tar`/`unzip` 命令，且不重新分发任何文件。

```console
$ xohos splat
  Sysroot [ 0s] █████████████████████████████████  50.33 MiB/ 50.33 MiB  📦    splatted

$ ~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang -o hello hello.c
$ file hello
hello: ELF 64-bit LSB pie executable, ARM aarch64, dynamically linked, interpreter /lib/ld-musl-aarch64.so.1
```

---

**xohos** 将 [xwin](https://github.com/Jake-Shadle/xwin) / [xmac](https://crates.io/crates/xmac) / [xdroid](https://crates.io/crates/xdroid) 的轻量获取模式带到了 OpenHarmony（`*-unknown-linux-ohos`）。`xohos` 无需下载并解压动辄数 GiB 的完整 SDK 套件（DevEco Studio、ETS、JS、Previewer），而是流式读取官方 OpenHarmony `.tar.gz` 发布包，仅提取其中的 `native-*.zip`（一旦读取完成立即提前终止 HTTP 流），在进程内解包 `native/sysroot/`，并为 `aarch64`、`armv7` 和 `x86_64` 生成开箱即用的 `clang` / `clang++` 包装脚本。

## 📦 安装

### 通过二进制安装

```sh
cargo binstall xohos
```

### 通过压缩包安装

从 [Releases](https://github.com/cross-toolchains/xsysroot/releases) 下载预编译归档：

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xohos-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### 从源码安装

```sh
cargo install xohos --locked
cargo install xohos
```

`xohos` 是自包含的单个二进制文件（纯 Rust 实现，基于 `ureq`、`flate2` 和 `zip`——无需 `curl`、`tar` 或 `unzip` 等外部命令）。使用生成的包装脚本进行交叉编译时，您只需在 `PATH` 中备有 LLVM `clang` 与 `lld`。

## 🚀 用法

```sh
# 下载并部署 OpenHarmony 6.1-Release sysroot 至 ~/.cache/xohos/splat
xohos splat

# 指定特定的 OpenHarmony 版本与自定义输出目录
xohos splat --version 6.0-Release --output /opt/ohos-sysroot

# 离线模式：从本地 native-*.zip 或 ohos-sdk-*.tar.gz 提取
xohos splat --from /path/to/native-linux-x64-6.1-Release.zip

# 仅预先下载 native-*.zip 至 ~/.cache/xohos/dl
xohos download

# 列出已知的 OpenHarmony 公共 SDK 发布地址
xohos list
```

### 选项（`xohos splat`）

| 参数 | 说明 | 默认值 |
| :--- | :--- | :--- |
| `--version <TAG>` | OpenHarmony 发布版本标签 | `6.1-Release` |
| `--from <PATH>` | 本地 `native-*.zip` 或 `ohos-sdk-*.tar.gz` 路径（跳过下载） | 从官方镜像源下载 |
| `--output <DIR>` | `sysroot/` 与 `bin/` 包装脚本的输出目录 | `<cache-dir>/splat` |
| `--cache-dir <DIR>` | 缓存根目录（缓存的 `native-*.zip` 存放在 `<cache-dir>/dl`） | `~/.cache/xohos` |
| `--clang <PATH>` | 显式指定用于生成包装脚本的底层 LLVM `clang` 二进制路径 | 自动发现 |
| `-v, --verbose` | 部署完成后打印解析出的 `sysroot/` 与 `bin/` 路径 | `false` |

### 输出目录结构

```text
~/.cache/xohos/
├── dl/
│   └── ohos-native-6.1-Release.zip              # 缓存的 native SDK 归档
└── splat/                                       # 默认 --output 目录
    ├── sysroot/
    │   └── usr/
    │       ├── include/                         # musl C、POSIX、OpenHarmony 与 C++ 头文件
    │       └── lib/
    │           ├── aarch64-linux-ohos/          # .so 桩库、crt*.o、libc++
    │           ├── arm-linux-ohos/
    │           └── x86_64-linux-ohos/
    └── bin/
        ├── aarch64-unknown-linux-ohos-clang     # 全部 3 种 ABI 的 clang/clang++ 包装脚本
        ├── aarch64-unknown-linux-ohos-clang++
        ├── armv7-unknown-linux-ohos-clang
        ├── armv7-unknown-linux-ohos-clang++
        ├── x86_64-unknown-linux-ohos-clang
        └── x86_64-unknown-linux-ohos-clang++
```

## 🛠 交叉编译

### C / C++（Shell、Make、Ninja）

```sh
~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang -o hello hello.c
~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang++ -shared -fPIC -o libfoo.so foo.cpp
```

### Cargo / Rust

```sh
rustup target add aarch64-unknown-linux-ohos

export CARGO_TARGET_AARCH64_UNKNOWN_LINUX_OHOS_LINKER=~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang
export CC_aarch64_unknown_linux_ohos=~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang
export CXX_aarch64_unknown_linux_ohos=~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang++

cargo build --target aarch64-unknown-linux-ohos --release
```

### CMake

```sh
cmake -B build -G Ninja \
  -DCMAKE_SYSTEM_NAME=OHOS \
  -DCMAKE_SYSROOT=~/.cache/xohos/splat/sysroot \
  -DCMAKE_C_COMPILER=~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang \
  -DCMAKE_CXX_COMPILER=~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang++
cmake --build build
```

## ⚙️ 工作原理

```text
repo.huaweicloud.com ──► 流式读取 ohos-sdk-mac-public.tar.gz
                            │  进程内 gzip + POSIX tar 扫描
                            ▼  读取完 native-*.zip 后立即中止下载流
                         dl/ohos-native-<ver>.zip
                            │  进程内 zip 解压（过滤：*/sysroot/*）
                            ▼
                         splat/sysroot/ + bin/*-clang
```

由于 `native/sysroot/` 仅包含目标架构的头文件与 `.so` 桩库，它是 100% 与宿主机无关的——流式读取体积更小的 macOS 公共 SDK 归档并在提取出 `native-*.zip` 后立即中止下载，可避免下载数 GB 无关的 JS/ETS/Previewer 工具。

## 📚 sysroot 中包含什么（以及不包含什么）

提取出的 `sysroot/` 包含为 `aarch64-unknown-linux-ohos`、`armv7-unknown-linux-ohos` 和 `x86_64-unknown-linux-ohos` 编译并链接原生 OpenHarmony ELF 可执行文件及 N-API `.so` 库所需的一切：
- musl C/POSIX 头文件、Linux UAPI 头文件与 OpenHarmony 原生 API 头文件（`<hilog/log.h>`、`<napi/native_api.h>`、`<rawfile/...>` 等）
- 系统 `.so` 链接桩库、`crt*.o` 启动目标文件与 `libc++`

不包含：DevEco Studio、ArkTS/ETS 编译器、Previewer、`hdc` 或 `.hap`/`.har`/`.app` 打包与签名工具。

## 🦀 作为库使用

```sh
cargo add xohos --no-default-features
```

```toml
[dependencies]
xohos = { version = "0.1", default-features = false }
```

```rust
use xohos::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    version: "5.0.0".to_string(),
    from: None,
    output_dir: splat::default_splat_dir(&cache_dir),
    cache_dir,
    clang_bin: None,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ 许可证与法律声明

`xohos` **工具本身**按您的选择采用 [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xohos/LICENSE-APACHE) 或 [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xohos/LICENSE-MIT) 双重许可。

`xohos` **不会**托管、镜像或重新分发任何 OpenHarmony SDK/NDK 文件。每台机器都会直接从上游下载官方公开发布版。
