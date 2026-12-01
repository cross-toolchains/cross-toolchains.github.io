---
title: "xllvm"
description: "便携式多目标 LLVM（clang + lld + binutils）工具链管理器。"
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/crates/xllvm/README.md"
---

> **原文来源：** [`cross-toolchains/xcompiler/crates/xllvm/README.md`](https://github.com/cross-toolchains/xcompiler/blob/main/crates/xllvm/README.md)
**便携精简版 LLVM（`clang` + `lld` + binutils）管理器，面向零 Docker 交叉编译。**

自动探测健康的宿主机 LLVM（自动跳过不含 `lld` 的 Apple Clang），或从 [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim) 下载版本锁定的最小化 LLVM 构建。

---

## 📦 安装

### 通过二进制安装

```sh
cargo binstall xllvm
```

### 通过压缩包安装

从 [Releases](https://github.com/cross-toolchains/xcompiler/releases) 下载预编译归档，或直接解压：

```sh
curl -fsSL https://github.com/cross-toolchains/xcompiler/releases/latest/download/xllvm-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### 从源码安装

```sh
cargo install xllvm --locked
cargo install xllvm
```

## 🚀 用法

```sh
# 检查宿主机与托管 LLVM 状态
xllvm doctor

# 安装便携精简版 LLVM 并将 clang/lld 加入 PATH
xllvm install 23.1.6
eval "$(xllvm env --managed)"

# 直接编译 C 程序
clang hello.c -o hello

# 与 xsysroot（如 xlinux / xdroid / xmac）配合进行零 Docker 交叉编译
xlinux splat --target x86_64-unknown-linux-gnu --clang "$(xllvm path --managed)"
~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang hello.c -o hello_linux
```

## 上游来源

| 来源（`--source`） | 宿主机平台 | 上游地址 |
| :--- | :--- | :--- |
| `slim`（默认） | Linux / macOS / Windows（`x86_64` 与 `aarch64`） | [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim/releases) |
| `kernel-org` | Linux（`x86_64` 与 `aarch64`） | [`kernel.org/pub/tools/llvm`](https://www.kernel.org/pub/tools/llvm/) |

## 🦀 作为库使用

```sh
cargo add xllvm --no-default-features
```

```toml
[dependencies]
xllvm = { version = "0.1", default-features = false }
```

```rust
use xllvm::InstallOptions;

let tc = xllvm::install_llvm(&InstallOptions::default())?;
println!("clang: {}", tc.clang.display());
```

## 许可证

采用 `MIT OR Apache-2.0` 双重许可。
