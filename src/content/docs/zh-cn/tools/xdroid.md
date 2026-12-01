---
title: "xdroid"
description: "Android NDK sysroot 获取工具，内含各 ABI 的 LLVM 运行时库与 Clang 包装器。"
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xdroid/README.md"
---

> **原文来源：** [`cross-toolchains/xsysroot/crates/xdroid/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xdroid/README.md)
**从任意平台交叉编译至 Android。**

直接从 Google 公共仓库下载并部署最小化的 Android NDK sysroot——
无需 Android Studio、无需 `sdkmanager`、无需 Java，且不重新分发任何文件。

```console
$ xdroid splat
Do you accept the license at https://developer.android.com/studio/terms (yes | no)?
yes
license accepted!
  Index   [ 1s] █████████████████████████████████   1.41 MiB/  1.41 MiB  📥  downloaded
  Sysroot [ 9s] █████████████████████████████████ 133.32 MiB/133.32 MiB  📦    splatted

$ ~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang -o hello hello.c
$ file hello
hello: ELF 64-bit LSB pie executable, ARM aarch64, dynamically linked, interpreter /system/bin/linker64
```

_约十秒即可获得完整可链接的 Android NDK sysroot——仅需下载 **~47 MiB**，而非 ~800 MiB。_

---

[xwin](https://github.com/Jake-Shadle/xwin) 让从 Linux/macOS CI 编译 Windows 目标成为可能，[xmac](https://github.com/cross-toolchains/xmac) 则将同一模式带到了 macOS。**xdroid 将这一思路引入 Android**：Google 在 `dl.google.com` 上以**免认证**且完整支持 HTTP `Range` 的方式提供独立的 Android NDK `.zip` 归档。`xdroid` 仅读取远程 ZIP 的中央目录（Central Directory，约 1.4 MiB），随后**只下载约 45 MiB 的 `sysroot/` 字节区间**（跳过 `lldb`、`clang`、Python 及宿主机工具——**节省 94% 流量**），在进程内提取可移植的 `sysroot/`，并为全部四种 Android ABI 生成开箱即用的 `clang` / `clang++` 包装脚本。

| | 下载体积 | 是否需要 Android Studio | 是否需要 `sdkmanager` / JDK |
| :--- | :--- | :---: | :---: |
| Android Studio + SDK Manager | ~2 GiB + JDK | ✅ 需要 | ✅ 需要 |
| 完整 Android NDK `.zip` | ~800 MiB | ❌ 不需要 | ❌ 不需要 |
| **xdroid**（HTTP Range 仅拉取 `sysroot/`） | **~ 47 MiB** | **❌ 不需要** | **❌ 不需要** |

由于每台机器都是直接从 `dl.google.com` 下载官方 NDK 归档，`xdroid` 从不托管或重新分发任何 Google 文件。用户在下载前需确认同意 Google 的 Android SDK 许可协议（`--accept-license`）。

## 📦 安装

### 通过二进制安装

```sh
cargo binstall xdroid
```

### 通过压缩包安装

从 [Releases](https://github.com/cross-toolchains/xsysroot/releases) 下载预编译归档：

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xdroid-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### 从源码安装

```sh
cargo install xdroid --locked
cargo install xdroid
```

`xdroid` 是自包含的单个二进制文件（纯 Rust 实现，基于 `ureq` + `zip`——无需 `curl` 或 `unzip` 等外部命令）。实际使用生成的包装脚本进行交叉编译时，您只需在 `PATH` 中备有 LLVM `clang` 与 `lld`。

## 🚀 用法

```sh
# 交互模式：提示确认 Android SDK 许可协议，并解包部署至 ~/.cache/xdroid/splat
xdroid splat

# CI 单行命令（也可设置 XDROID_ACCEPT_LICENSE=1）
xdroid splat --accept-license

# 指定 NDK 版本、Android API 级别与自定义输出目录
xdroid splat --accept-license --ndk r27c --api 24 --output /opt/android-sysroot

# 仅预先下载约 47 MiB 的 sysroot 归档至 ~/.cache/xdroid/dl（例如用于 Docker 层缓存）
xdroid download --accept-license

# 列出已知的 NDK 版本及 Google 官方下载地址
xdroid list
```

### 选项（`xdroid splat`）

| 参数 | 说明 | 默认值 |
| :--- | :--- | :--- |
| `--accept-license` | 确认接受 Android SDK 许可协议（也可设置 `XDROID_ACCEPT_LICENSE=1`） | TTY 中交互式提示 |
| `--ndk <VERSION>` | 官方 Android NDK 发布版本标签 | `r27c` |
| `--api <LEVEL>` | 为生成的编译器包装脚本设置的最低 Android API 级别 | `24` |
| `--output <DIR>` | `sysroot/` 与 `bin/` 包装脚本的输出目录 | `<cache-dir>/splat` |
| `--cache-dir <DIR>` | 缓存根目录（下载的精简归档存放在 `<cache-dir>/dl`） | `~/.cache/xdroid` |
| `--clang <PATH>` | 显式指定用于生成包装脚本的底层 LLVM `clang` 二进制路径 | 自动发现 |
| `-v, --verbose` | 部署完成后打印解析出的 `sysroot/` 与 `bin/` 路径 | `false` |

### 输出目录结构

```text
~/.cache/xdroid/
├── dl/
│   └── android-ndk-r27c-<host>-sysroot.zip      # 缓存的约 47 MiB sysroot 切片归档
└── splat/                                       # 默认 --output 目录
    ├── sysroot/
    │   └── usr/
    │       ├── include/                         # Bionic C、POSIX、Android 与 C++ 头文件
    │       └── lib/
    │           ├── aarch64-linux-android/       # API 21–35 .so 桩库、crt*.o、libc++
    │           ├── arm-linux-androideabi/
    │           ├── i686-linux-android/
    │           └── x86_64-linux-android/
    └── bin/
        ├── aarch64-linux-android24-clang        # 全部 4 种 ABI 的 clang/clang++ 包装脚本
        ├── aarch64-linux-android24-clang++
        ├── armv7a-linux-androideabi24-clang
        ├── armv7a-linux-androideabi24-clang++
        ├── i686-linux-android24-clang
        ├── i686-linux-android24-clang++
        ├── x86_64-linux-android24-clang
        └── x86_64-linux-android24-clang++
```

## 🛠 交叉编译

### C / C++（Shell、Make、Ninja）

```sh
~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang -o hello hello.c
~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang++ -shared -fPIC -o libfoo.so foo.cpp
```

### Cargo / Rust

```sh
rustup target add aarch64-linux-android

export CARGO_TARGET_AARCH64_LINUX_ANDROID_LINKER=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang
export CC_aarch64_linux_android=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang
export CXX_aarch64_linux_android=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang++

cargo build --target aarch64-linux-android --release
```

或通过 [`xforge`](https://crates.io/crates/xforge) 零配置构建：

```sh
xforge build --target aarch64-linux-android --accept-android-license --release
```

### CMake

```sh
cmake -B build -G Ninja \
  -DCMAKE_SYSTEM_NAME=Android \
  -DCMAKE_SYSTEM_VERSION=24 \
  -DCMAKE_ANDROID_ARCH_ABI=arm64-v8a \
  -DCMAKE_SYSROOT=~/.cache/xdroid/splat/sysroot \
  -DCMAKE_C_COMPILER=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang \
  -DCMAKE_CXX_COMPILER=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang++
cmake --build build
```

### Go (CGO)

```sh
CGO_ENABLED=1 GOOS=android GOARCH=arm64 \
  CC=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang \
  go build -o hello .
```

## ⚙️ 工作原理

```text
dl.google.com ──► HEAD android-ndk-r27c-<host>.zip        (content-length: ~797 MiB)
                        │
                        ▼
                  Range: 末尾 64 KiB + 中央目录           (~1.4 MiB)
                        │  过滤：*/toolchains/llvm/prebuilt/*/sysroot/*
                        ▼
                  Range: 合并后的 sysroot 字节区间        (~45.2 MiB，仅 1 次请求)
                        │
                        ▼
                  在 dl/ 重组有效精简 .zip  ──►  进程内 zip 解压 ──► splat/sysroot/
```

`xdroid` 无需下载整个 ~800 MiB 的 NDK 归档包（其中绝大部分是捆绑的宿主机 LLVM/LLDB/Python 工具链），而是通过 HTTP `Range` 解析远程 ZIP 的中央目录结束记录与中央目录，将所有匹配的 `sysroot/` 条目区间合并为单次 HTTP `Range` 请求，在 `<cache-dir>/dl/` 中重写为独立的精简 `.zip`，并直接使用 `zip` crate 在进程内解压。

## 📚 sysroot 中包含什么（以及不包含什么）

提取出的 `sysroot/` 包含为 `aarch64`、`armv7a`、`i686` 和 `x86_64` 编译并链接原生 Android ELF 可执行文件及 JNI `.so` 库所需的一切：
- Bionic C/POSIX 头文件、Linux 内核 UAPI 头文件及 Android NDK 头文件（`<android/log.h>`、`<vulkan/vulkan.h>`、OpenGL ES 等）
- 按 API 级别区分的 `.so` 链接桩库（`libc.so`、`libm.so`、`libdl.so`、`liblog.so`、`libz.so`、`libandroid.so` 等）
- `crtbegin_*.o` / `crtend_*.o` 启动目标文件及 `libc++`（`libc++_shared.so`、`libc++_static.a`）

不包含（不属于原生交叉编译范畴）：Android Studio、`sdkmanager`、`adb`、`d8`、Gradle、Java/JDK 或 `.apk`/`.aab` 打包工具。

## 🦀 作为库使用

```sh
cargo add xdroid --no-default-features
```

```toml
[dependencies]
xdroid = { version = "0.1", default-features = false }
```

```rust
use xdroid::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    ndk_version: "r27c".to_string(),
    api_level: 24,
    output_dir: splat::default_splat_dir(&cache_dir),
    cache_dir,
    clang_bin: None,
    accept_license: true,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ 许可证与法律声明

`xdroid` **工具本身**按您的选择采用 [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xdroid/LICENSE-APACHE) 或 [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xdroid/LICENSE-MIT) 双重许可。

其下载的 NDK sysroot 归 Google 所有，受 Google 的 [Android 软件开发工具包许可协议](https://developer.android.com/studio/terms) 约束。`xdroid` **不会**托管、镜像或重新分发任何 Google 或 Android 文件——请直接在本地环境或 CI 任务中运行 `xdroid`，切勿提交或再分发提取出的 sysroot。`xdroid` 仅与 `dl.google.com` 通信。

本项目与 Google LLC 没有任何关联，亦未获得其认可。
