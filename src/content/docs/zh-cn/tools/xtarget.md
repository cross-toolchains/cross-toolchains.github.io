---
title: "xtarget"
description: "跨工具链目标三元组（target triple）规范化与元数据映射库及 CLI。"
editUrl: "https://github.com/cross-toolchains/xtarget/edit/main/README.md"
---

> **原文来源：** [`cross-toolchains/xtarget/README.md`](https://github.com/cross-toolchains/xtarget/blob/main/README.md)
**一个目标三元组，适配所有工具链的命名约定。**

将 Rust、LLVM/Clang、GNU/GCC 与 Zig 的目标三元组（及版本限定符）规范化为统一的 `Target`——
并将其清晰映射为编译器参数、Rust `cfg` 值、操作系统/SDK 标识符以及多语言平台标签。

[![docs.rs](https://docs.rs/xtarget/badge.svg)](https://docs.rs/xtarget)

---

`xtarget` 可将 Rust、LLVM/Clang、GNU/GCC 与 Zig 的目标三元组（含 `.2.31`、`android24`、`ios16.0` 等版本限定符）解析为单个 `Target` 值，并按需派生下游所需的各类映射信息——已针对全部 331 个 Rust 内置目标通过 `rustc --print cfg` 验证。

## 📦 安装

### 二进制安装

```sh
cargo binstall xtarget
```

### 从压缩包安装

从 [Releases](https://github.com/cross-toolchains/xtarget/releases) 下载预编译归档，或直接解压：

```sh
curl -fsSL https://github.com/cross-toolchains/xtarget/releases/latest/download/xtarget-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### 从源码安装

```sh
cargo install xtarget --locked
# 或不带 --locked
cargo install xtarget
```

## 🚀 用法

```console
# 打印规范化后的宿主机三元组
$ xtarget host
aarch64-apple-darwin

# 查询单个字段（未设置时返回非零退出码；传入 --allow-empty 可覆盖该行为）
$ xtarget get llvm-triple riscv64-linux-gnu
riscv64-unknown-linux-gnu

$ xtarget get clang-args riscv64-linux-gnu
-march=rv64gc -mabi=lp64d

$ xtarget get debian-arch armv7-unknown-linux-gnueabihf
armhf

$ xtarget get ohos-abi ohos --loose
arm64-v8a

$ xtarget get rust-cfg.env aarch64-unknown-linux-ohos
ohos

# 查看所有元数据（人类可读表格或 --json；默认查询宿主机）
$ xtarget info x86_64-linux-gnu.2.31 --json
{
  "triple": "x86_64-unknown-linux-gnu",
  "os": "linux",
  "libc": "glibc",
  "debian_arch": "amd64",
  "python_platform_tag": "manylinux_2_31_x86_64",
  ...
}

# 导出适用于 Shell 或 CI 的变量（sh、powershell、github-env、github-output、json）
$ xtarget env --format github-output aarch64-apple-darwin
triple=aarch64-apple-darwin
os=macos
apple_sdk=MacOSX
apple_arch=arm64
oci_platform=darwin/arm64
...
```

## 🦀 作为库使用

```sh
cargo add xtarget --no-default-features
# 启用可选的 `serde` 支持
cargo add xtarget --no-default-features --features serde
```

```toml
[dependencies]
xtarget = { version = "0.1", default-features = false }
# 可选 `serde` 支持：
# xtarget = { version = "0.1", default-features = false, features = ["serde"] }
```

```rust
use std::process::Command;
use xtarget::{Libc, Target, TargetOs};

let target = Target::parse("riscv64-linux-gnu")?;

// Route sysroots by orthogonal (os, libc) instead of string matching
match (target.os(), target.libc()) {
    (TargetOs::Linux, Libc::Glibc) => println!("Debian arch: {:?}", target.debian_arch()),
    (TargetOs::Linux, Libc::Musl) => println!("Alpine arch: {:?}", target.alpine_arch()),
    (TargetOs::Windows, Libc::Msvc) => println!("MSVC arch: {:?}", target.msvc_arch()),
    _ => {}
}

// Drive Clang / LLD directly
Command::new("clang")
    .arg("--target").arg(target.llvm_triple().as_ref())
    .args(target.clang_extra_args());

// Inspect Rust #[cfg(target_* = "...")] on demand
let cfg = target.rust_cfg();
println!("arch={} os={} env={} endian={:?}", cfg.arch, cfg.os, cfg.env, cfg.endian);
```

- 使用 `Target::parse()` 进行严格、可预测的三元组解析（会原样保留 `arm-none-eabi`、`riscv-none-elf` 等通用 GCC multilib 三元组，而不会擅自猜测 MCU 型号）。
- 在需要接受人类友好的 CLI 简写（如 `linux`、`musl`、`msvc`、`mingw`、`macos`、`ios-sim`、`android`、`ohos`、`wasi`）时，使用 `Target::parse_loose()`。

### API

| 分组 | `Target` 上的方法 |
| :--- | :--- |
| **核心方法** | `parse`, `parse_loose`, `from_triple`, `host`, `as_str`, `lexicon`, `qualifier` |
| **平台与 ABI** | `os`, `libc`, `endian`, `pointer_width`, `windows_abi`, `wasm_abi`, `apple_sdk`, `is_*`, `exe_suffix`, `dylib_suffix`, `staticlib_suffix` |
| **工具链** | `rust_triple`, `rust_cfg`, `llvm_triple`, `clang_extra_args`, `gnu_triple`, `ziglang_triple`, `lld_flavor`, `cargo_env_suffix`, `cc_rs_env_suffix`, `cmake_system_name`, `cmake_system_processor` |
| **发行版与 SDK** | `debian_arch`, `alpine_arch`, `msvc_arch`, `apple_arch`, `android_abi`, `ohos_abi` |
| **语言生态** | `node_platform`/`arch`, `python_platform_tag`, `golang_os`/`arch`, `jvm_os`/`arch`/`classifier`, `dotnet_rid`, `kotlin_native_target`, `dart_os`/`arch`, `ruby_platform`, `luajit_os`/`arch`, `oci_platform` |

## ⚖️ 许可证

本项目按您的选择采用 [Apache-2.0](https://github.com/cross-toolchains/xtarget/blob/main/LICENSE-APACHE) 或 [MIT](https://github.com/cross-toolchains/xtarget/blob/main/LICENSE-MIT) 双重许可。
