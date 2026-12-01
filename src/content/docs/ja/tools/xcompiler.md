---
title: "xcompiler"
description: "4モードのフォールバックディスパッチを備えた統合ポータブルコンパイラマネージャー（xllvm + xgcc）。"
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/README.md"
---

> **ソース:** [`cross-toolchains/xcompiler/README.md`](https://github.com/cross-toolchains/xcompiler/blob/main/README.md)
**Docker 不要のクロスコンパイルを実現する統合ポータブルコンパイラマネージャー（`xllvm` + `xgcc`）。**

Linux、macOS、Windows 全体で [`xsysroot`](https://github.com/cross-toolchains/xsysroot) および [`xforge`](https://github.com/cross-toolchains/xforge) と直接連携します。

---

## クレート

| クレート | エンジン | ターゲット | アップストリーム |
| :--- | :--- | :--- | :--- |
| [`xllvm`](/ja/tools/xllvm/) | **LLVM** (`clang` + `lld` + binutils) | Linux, Windows MSVC & gnullvm, macOS, iOS, Android, OpenHarmony, WebAssembly | [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim)<br>[`kernel.org/pub/tools/llvm`](https://www.kernel.org/pub/tools/llvm/) |
| [`xgcc`](/ja/tools/xgcc/) | **GCC** (cross) | Linux (`gnu` / `musl`), Windows MinGW (`*-pc-windows-gnu`), 組み込みベアメタル (`arm-none-eabi`, `aarch64-none-elf`, `riscv-none-elf`, `xtensa-esp-elf`) | [`cross-tools/gnu-cross`](https://github.com/cross-tools/gnu-cross), [`cross-tools/musl-cross`](https://github.com/cross-tools/musl-cross)<br>[`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains)<br>[Arm GNU Toolchain](https://developer.arm.com/downloads/-/arm-gnu-toolchain-downloads)<br>[`xpack-dev-tools/*-gcc-xpack`](https://github.com/xpack-dev-tools)<br>[`espressif/crosstool-NG`](https://github.com/espressif/crosstool-NG) |
| `xcompiler` | 統合 CLI + ライブラリ | 4モードのフォールバックディスパッチ（`ResolveOptions`）および `xcompiler matrix` とともに `xllvm`・`xgcc` を再エクスポート | — |
| `xcompiler-core` | 共有ライブラリ | ストリーミング HTTP、純 Rust `.tar.xz`/`.tar.gz`/`.zip`、プログレスバー、`cli-table` | — |

Target × Host サポートマトリクス全体と4モードディスパッチポリシー（`strict llvm`、`strict gcc`、`llvm first fallback gcc`、`gcc first fallback llvm`）については、**[`docs/target-matrix.md`](/ja/tools/target-matrix/)** を参照してください。

## 📦 インストール

### バイナリから

```sh
cargo binstall xcompiler
```

### tarball から

[Releases](https://github.com/cross-toolchains/xcompiler/releases) からビルド済みアーカイブをダウンロードするか、直接展開します:

```sh
curl -fsSL https://github.com/cross-toolchains/xcompiler/releases/latest/download/xcompiler-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### ソースから

```sh
cargo install xcompiler --locked
cargo install xcompiler
```

## 🚀 使い方

```sh
# 1) ホストおよび管理対象コンパイラの健全性を確認（clang + lld を検証）
xcompiler doctor

# 2) ポータブルな slim LLVM (約26 MiB) をインストールし、シェルで clang/lld を利用可能にする
xcompiler install llvm 23.1.6
eval "$(xllvm env --managed)"
clang hello.c -o hello

# 3) xsysroot (xlinux / xdroid / xmac / xios / xohos) と組み合わせてクロスコンパイル
xlinux splat --target x86_64-unknown-linux-gnu --clang "$(xllvm path --managed)"
~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang hello.c -o hello_linux

# 4) または xgcc を使用して Linux / Windows MinGW / ARM ベアメタルをクロスコンパイル
xcompiler install gcc --target x86_64-pc-windows-gnu
"$(xgcc path --target x86_64-pc-windows-gnu)" hello.c -o hello.exe

# 5) ライブの Target x Host サポートマトリクスを確認し、4モードのフォールバックディスパッチをテスト
xcompiler matrix
xcompiler resolve --target x86_64-unknown-linux-gnu --backend gcc --fallback
xcompiler resolve --target xtensa-esp-elf --backend llvm --fallback
```

### Rust ライブラリとして使う

```rust
use xcompiler::xllvm::{InstallOptions, resolve_or_install};

let llvm = resolve_or_install(&InstallOptions::default(), false)?;
println!("clang: {}", llvm.clang.display());
println!("lld:   {}", llvm.lld.display());
```

## 🦀 ライブラリ

```sh
cargo add xcompiler --no-default-features
```

```toml
[dependencies]
xcompiler = { version = "0.1", default-features = false }
```

```rust
use xcompiler::xllvm::{self, InstallOptions};

let tc = xllvm::install_llvm(&InstallOptions::default())?;
println!("clang: {}", tc.clang.display());
```

## ライセンス

`MIT OR Apache-2.0` のデュアルライセンスです。
