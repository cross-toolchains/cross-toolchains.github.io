---
title: "llvm-slim"
description: "面向全部 6 大主流宿主机平台的最小化约 26 MiB 便携式多目标 LLVM 构建。"
editUrl: "https://github.com/cross-toolchains/llvm-slim/edit/main/README.md"
---

> **原文来源：** [`cross-toolchains/llvm-slim/README.md`](https://github.com/cross-toolchains/llvm-slim/blob/main/README.md)
**最小化、可移植、多目标的 LLVM（`clang` + `lld` + binutils）预编译二进制，支持 Linux、macOS 与 Windows。**

使用官方 LLVM CMake 分发编译标志直接基于上游 [llvm/llvm-project](https://github.com/llvm/llvm-project) 构建——不包含 `lldb`、`clangd` 或静态 LLVM 开发库。

---

## 包含内容

每个 `llvm-slim-<version>-<target>` 归档仅包含用于将 C、C++、Rust 和 Go 交叉编译至 Linux、Windows MSVC、macOS、iOS、Android、OpenHarmony 和 WebAssembly 所需的精简（stripped）运行时工具：

- **编译器**：`clang`、`clang++`、`clang-cl`
- **链接器**：`lld`、`ld.lld`（ELF）、`ld64.lld`（Mach-O）、`lld-link`（PE/COFF）、`wasm-ld`（Wasm）
- **Binutils 工具**：`llvm-ar`、`llvm-ranlib`、`llvm-objcopy`、`llvm-strip`、`llvm-nm`、`llvm-lib`、`llvm-dlltool`、`llvm-rc`
- **头文件**：`lib/clang/<major>/include`（`clang-resource-headers`）
- **已启用的目标架构**：`X86`、`AArch64`、`ARM`、`RISCV`、`WebAssembly`

## 支持的宿主机

| 宿主机三元组 | 归档格式 |
| :--- | :--- |
| `x86_64-unknown-linux-gnu` | `llvm-slim-<ver>-x86_64-unknown-linux-gnu.tar.xz` |
| `aarch64-unknown-linux-gnu` | `llvm-slim-<ver>-aarch64-unknown-linux-gnu.tar.xz` |
| `aarch64-apple-darwin` | `llvm-slim-<ver>-aarch64-apple-darwin.tar.xz` |
| `x86_64-apple-darwin` | `llvm-slim-<ver>-x86_64-apple-darwin.tar.xz` |
| `x86_64-pc-windows-msvc` | `llvm-slim-<ver>-x86_64-pc-windows-msvc.zip` |
| `aarch64-pc-windows-msvc` | `llvm-slim-<ver>-aarch64-pc-windows-msvc.zip` |

## 用法

推荐通过 [`xllvm`](https://github.com/cross-toolchains/xcompiler) 安装使用：

```sh
xllvm install 23.1.6
```

也可以直接从 [Releases](https://github.com/cross-toolchains/llvm-slim/releases) 下载。

## 触发构建

推送匹配 `llvm-<version>` 格式的标签（例如 `llvm-23.1.6`），或通过 `workflow_dispatch` 手动触发 **Build llvm-slim** 工作流。

## 许可证

- 本仓库中的构建脚本与工作流采用 `MIT OR Apache-2.0` 双重许可。
- 分发的 LLVM 二进制文件遵循上游的 [Apache-2.0 WITH LLVM-exception](https://llvm.org/LICENSE.txt) 许可证。
