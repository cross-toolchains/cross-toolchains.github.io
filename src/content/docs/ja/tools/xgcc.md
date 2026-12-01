---
title: "xgcc"
description: "Linux、Windows MinGW-w64、および組み込みベアメタル向けのポータブルなビルド済みクロスGCCマネージャー。"
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/crates/xgcc/README.md"
---

> **ソース:** [`cross-toolchains/xcompiler/crates/xgcc/README.md`](https://github.com/cross-toolchains/xcompiler/blob/main/crates/xgcc/README.md)
**Linux（`gnu`/`musl`）、Windows MinGW-w64、および組み込みベアメタルターゲット向けのポータブルなビルド済みクロス GCC ツールチェーンマネージャー。**

GCC をソースからビルドすることなく、Linux、macOS、Windows ホスト全体に公式/xPack/コミュニティのビルド済みツールチェーンをダウンロードします。ホスト × ターゲットの完全な対応表については **[`docs/target-matrix.md`](/ja/tools/target-matrix/)** を参照してください。

---

## 📦 インストール

### バイナリから

```sh
cargo binstall xgcc
```

### tarball から

[Releases](https://github.com/cross-toolchains/xcompiler/releases) からビルド済みアーカイブをダウンロードするか、直接展開します:

```sh
curl -fsSL https://github.com/cross-toolchains/xcompiler/releases/latest/download/xgcc-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### ソースから

```sh
cargo install xgcc --locked
cargo install xgcc
```

## 🚀 使い方

```sh
# サポートされているクロス GCC ターゲットを一覧表示
xgcc list

# Linux / macOS / Windows から Windows x86_64 バイナリをクロスコンパイル
xgcc install --target x86_64-pc-windows-gnu
"$(xgcc path --target x86_64-pc-windows-gnu)" hello.c -o hello.exe

# ARM Cortex-M ベアメタルオブジェクトをコンパイル
xgcc install --target arm-none-eabi
"$(xgcc path --target arm-none-eabi)" -mcpu=cortex-m4 -mthumb -c main.c -o main.o
```

## アップストリームプロバイダ

| ターゲット | アップストリーム |
| :--- | :--- |
| `*-unknown-linux-gnu` | [`cross-tools/gnu-cross`](https://github.com/cross-tools/gnu-cross) (Linux x64)、[`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains) (macOS)、[Arm GNU Toolchain](https://developer.arm.com/downloads/-/arm-gnu-toolchain-downloads) (Windows & Linux ARM64 → ARM Linux) |
| `*-unknown-linux-musl` | [`cross-tools/musl-cross`](https://github.com/cross-tools/musl-cross) (Linux x64)、[`messense/homebrew-macos-cross-toolchains`](https://github.com/messense/homebrew-macos-cross-toolchains) (macOS) |
| `x86_64-pc-windows-gnu` | [`xpack-dev-tools/mingw-w64-gcc-xpack`](https://github.com/xpack-dev-tools/mingw-w64-gcc-xpack) |
| `i686-pc-windows-gnu` | [`xpack-dev-tools/mingw-w64-gcc-xpack`](https://github.com/xpack-dev-tools/mingw-w64-gcc-xpack) |
| `aarch64-pc-windows-gnu` | [`arm/gnu-toolchain-for-windows-on-arm64`](https://github.com/arm/gnu-toolchain-for-windows-on-arm64) |
| `arm-none-eabi` | [`xpack-dev-tools/arm-none-eabi-gcc-xpack`](https://github.com/xpack-dev-tools/arm-none-eabi-gcc-xpack) |
| `aarch64-none-elf` | [`xpack-dev-tools/aarch64-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/aarch64-none-elf-gcc-xpack) |
| `riscv-none-elf` | [`xpack-dev-tools/riscv-none-elf-gcc-xpack`](https://github.com/xpack-dev-tools/riscv-none-elf-gcc-xpack) |
| `xtensa-esp-elf` | [`espressif/crosstool-NG`](https://github.com/espressif/crosstool-NG) |

:::note
**Windows ARM64 (`aarch64-pc-windows-msvc`) ホスト:** メインラインの GCC は Windows-on-Arm ホストを完全にはサポートしていないため、アップストリームの xPack リリースではネイティブな `win32-arm64` ホストバイナリが公開されていません。`xgcc` は自動的に `win32-x64` アーカイブへフォールバックし、Windows 11 ARM64 上の Prism x64 エミュレーション経由で透過的に動作します。ネイティブな Windows ARM64 ホストバイナリが必要な場合は [`xllvm`](/ja/tools/xllvm/) を使用してください。

**ターゲットトリプルの正規化:** [`xtarget`](https://crates.io/crates/xtarget) により、Rust のベアメタルおよび MinGW トリプル（`thumbv7em-none-eabi`、`riscv32imac-unknown-none-elf`、`aarch64-unknown-none`、`x86_64-w64-mingw32` など）は対応する GCC multilib ツールチェーンへ自動的にルーティングされます。
:::

## 🦀 ライブラリ

```sh
cargo add xgcc --no-default-features
```

```toml
[dependencies]
xgcc = { version = "0.1", default-features = false }
```

```rust
let cache_dir = xgcc::default_cache_dir();
let tc = xgcc::install_gcc("arm-none-eabi", &cache_dir)?;
println!("gcc: {}", tc.gcc.display());
```

## ライセンス

`MIT OR Apache-2.0` のデュアルライセンスです。
