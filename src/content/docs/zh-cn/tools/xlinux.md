---
title: "xlinux"
description: "在任意宿主机上使用固定版本的 glibc 或 musl 交叉编译至 Linux。"
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xlinux/README.md"
---

> **原文来源：** [`cross-toolchains/xsysroot/crates/xlinux/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xlinux/README.md)
**从任意平台交叉编译至 Linux（`glibc` 与 `musl`）。**

纯 Rust CLI 工具，面向 LLVM `clang` + `lld` 下载并部署最小化、版本锁定的 Linux `glibc`（Debian）与 `musl`（Alpine）sysroot——
无需 Docker、无需 Zig、无需庞大的 GCC 交叉工具链，且不重新分发任何文件。

```console
$ xlinux splat --target x86_64-unknown-linux-gnu.2.31
  Index   [ 4s] █████████████████████████████████  10.58 MiB/ 10.58 MiB  📥  downloaded
  Sysroot [ 1s] █████████████████████████████████  61.50 MiB/ 61.50 MiB  📦    splatted

$ ~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang -o hello hello.c
$ file hello
hello: ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, for GNU/Linux 3.2.0
```

_数秒内获得完整可链接的 Linux `glibc 2.31` sysroot——仅需下载 **~11 MiB** 的 `.deb` 软件包（Alpine `musl` 仅 ~9 MiB）。_

---

过去，如果要从 macOS、Windows 或较新版本的 Linux 宿主机面向较旧的 `glibc` 基线（如 `2.28` 或 `2.31`）或 `musl` 进行编译，通常需要 Docker 容器或数百 MiB 的 GCC 交叉工具链。**xlinux** 直接从官方 Debian 与 Alpine 镜像源拉取最小化的 C 头文件、内核 UAPI 头文件、CRT 启动对象、`libgcc`/`libstdc++` 以及带版本的 `.so` 库，完全在进程内解包 `.deb`（`ar` -> `data.tar.{xz,gz}`）和 `.apk`（`tar.gz`），自动将绝对路径的 GNU 链接器脚本与符号链接重写为可移植的相对路径，并生成开箱即用的 `clang` / `clang++` 包装脚本。

| 目标基线 | 上游来源 | 软件包下载体积 | 解包后 sysroot 体积 |
| :--- | :--- | :---: | :---: |
| `x86_64` / `aarch64` `musl` | Alpine `v3.21`（`.apk`） | **~ 9.1 MiB** | **~ 41.5 MiB** |
| `x86_64` / `aarch64` `glibc 2.31` | Debian 11 Bullseye（`.deb`） | **~ 11.0 MiB** | **~ 61.5 MiB** |
| `x86_64` / `aarch64` `glibc 2.36` | Debian 12 Bookworm（`.deb`） | ~ 12 MiB | ~ 65 MiB |
| `x86_64` / `aarch64` `glibc 2.28` | Debian 10 Buster（`.deb`） | ~ 11 MiB | ~ 60 MiB |

## 📦 安装

### 通过二进制安装

```sh
cargo binstall xlinux
```

### 通过压缩包安装

从 [Releases](https://github.com/cross-toolchains/xsysroot/releases) 下载预编译归档：

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xlinux-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### 从源码安装

```sh
cargo install xlinux --locked
cargo install xlinux
```

`xlinux` 是自包含的单个二进制文件（纯 Rust 实现，基于 `ureq`、`flate2` 和 `lzma-rs`——无需 `dpkg`、`ar`、`tar`、`xz` 或 `curl` 等外部命令）。使用生成的包装脚本进行交叉编译时，您只需在 `PATH` 中备有 LLVM `clang` 与 `lld`（`ld.lld`）。

## 🚀 用法

```sh
# 解包部署 x86_64 Linux glibc 2.31 sysroot（默认）
xlinux splat --target x86_64-unknown-linux-gnu.2.31

# 解包部署 aarch64 Linux glibc 2.28 sysroot
xlinux splat --target aarch64-unknown-linux-gnu --glibc 2.28

# 解包部署 aarch64 Alpine musl sysroot
xlinux splat --target aarch64-unknown-linux-musl

# 显式指定 LLVM clang 二进制路径（建议在 macOS 上指定，避免误用不含 lld 的 Apple Clang）
xlinux splat --target x86_64-unknown-linux-gnu.2.31 --clang /opt/homebrew/opt/llvm/bin/clang

# 列出受支持的目标及 glibc/musl 基线
xlinux list
```

### 选项（`xlinux splat`）

| 参数 | 说明 | 默认值 |
| :--- | :--- | :--- |
| `-t, --target <TRIPLE>` | Linux 目标三元组（支持 `.2.XX` 格式的 glibc 后缀） | `x86_64-unknown-linux-gnu` |
| `--glibc <VERSION>` | 适用于 `*-linux-gnu` 的 glibc 版本基线（`2.28`、`2.31`、`2.36`） | `2.31` |
| `--output <DIR>` | `sysroot/` 与 `bin/` 包装脚本的输出目录 | `<cache-dir>/splat/<target>` |
| `--cache-dir <DIR>` | 缓存根目录（下载的软件包存放在 `<cache-dir>/dl`） | `~/.cache/xlinux` |
| `--clang <PATH>` | 显式指定用于生成包装脚本的底层 LLVM `clang` 二进制路径 | 自动发现 |
| `-v, --verbose` | 部署完成后打印解析出的 `sysroot/` 与 `bin/` 路径 | `false` |

### 输出目录结构

```text
~/.cache/xlinux/
├── dl/
│   ├── debian-2.31-amd64/*.deb                  # 缓存的 Debian 软件包
│   └── alpine-aarch64/*.apk                     # 缓存的 Alpine 软件包
└── splat/
    └── x86_64-unknown-linux-gnu.2.31/
        ├── sysroot/                             # 可移植 sysroot（含相对符号链接与链接器脚本）
        │   ├── lib/x86_64-linux-gnu/
        │   └── usr/{include,lib}/
        └── bin/
            ├── x86_64-unknown-linux-gnu-clang
            └── x86_64-unknown-linux-gnu-clang++
```

## 🛠 交叉编译

### C / C++（Shell、Make、Ninja）

```sh
~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang -o hello hello.c
```

### Cargo / Rust

```sh
rustup target add x86_64-unknown-linux-gnu

export CARGO_TARGET_X86_64_UNKNOWN_LINUX_GNU_LINKER=~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang
export CC_x86_64_unknown_linux_gnu=~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang
export CXX_x86_64_unknown_linux_gnu=~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang++

cargo build --target x86_64-unknown-linux-gnu --release
```

或通过 [`xforge`](https://crates.io/crates/xforge) 构建：

```sh
xforge build --target x86_64-unknown-linux-gnu --sysroot ~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/sysroot --release
```

## ⚙️ 工作原理

```text
Debian 镜像源 ──► Packages.gz ──► libc6 / libc6-dev / linux-libc-dev / libgcc / libstdc++ (.deb)
                                       │  ar -> data.tar.{xz,gz}（纯 Rust 解包）
                                       ▼  重写 /lib/* 链接器脚本与绝对符号链接
                                  splat/<target>/sysroot/ + bin/*-clang

Alpine 镜像源 ──► APKINDEX.tar.gz ──► musl / musl-dev / linux-headers / libgcc / libstdc++ (.apk)
                                       │  多成员 gzip -> tar（纯 Rust 解包）
                                       ▼
                                  splat/<target>/sysroot/ + bin/*-clang
```

## 📚 sysroot 中包含什么（以及不包含什么）

提取出的 `sysroot/` 包含 C/POSIX/C++ 头文件、Linux 内核 UAPI 头文件、CRT 启动目标文件（`crt1.o`、`Scrt1.o`、`crti.o`、`crtn.o`、`crtbegin*.o`）以及版本锁定的 `glibc` 或 `musl` + `libstdc++` 库——足以让 LLVM `clang` + `ld.lld` 交叉编译并链接 Linux ELF 可执行文件与 `.so` 共享库。

不包含：宿主机编译器（`gcc`）、系统守护进程、包管理器或第三方桌面库（如 GTK、X11、Wayland、OpenSSL）。

## 🦀 作为库使用

```sh
cargo add xlinux --no-default-features
```

```toml
[dependencies]
xlinux = { version = "0.1", default-features = false }
```

```rust
use xlinux::splat::{self, SplatOptions};
use xlinux::target::LinuxTarget;

let (target, glibc) = LinuxTarget::parse("x86_64-unknown-linux-gnu.2.31")?;
let glibc = glibc.unwrap_or_else(|| "2.31".to_string());
let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    output_dir: splat::default_splat_dir(&cache_dir, &target, &glibc),
    target,
    glibc,
    cache_dir,
    clang_bin: None,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ 许可证与法律声明

`xlinux` **工具本身**按您的选择采用 [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xlinux/LICENSE-APACHE) 或 [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xlinux/LICENSE-MIT) 双重许可。

`xlinux` **不会**托管、镜像或重新分发任何第三方发行版归档。每台机器都会直接从官方 Debian 与 Alpine 上游镜像源下载软件包。
