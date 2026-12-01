---
title: "xllvm"
description: "ポータブルなマルチターゲットLLVM（clang + lld + binutils）ツールチェーンマネージャー。"
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/crates/xllvm/README.md"
---

> **ソース:** [`cross-toolchains/xcompiler/crates/xllvm/README.md`](https://github.com/cross-toolchains/xcompiler/blob/main/crates/xllvm/README.md)
**Docker 不要のクロスコンパイル向けポータブル slim LLVM（`clang` + `lld` + binutils）マネージャー。**

ホスト上の健全な LLVM を自動検出し（`lld` のない Apple Clang はスキップ）、必要に応じて [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim) からバージョン固定された最小構成の LLVM ビルドをダウンロードします。

---

## 📦 インストール

### バイナリから

```sh
cargo binstall xllvm
```

### tarball から

[Releases](https://github.com/cross-toolchains/xcompiler/releases) からビルド済みアーカイブをダウンロードするか、直接展開します:

```sh
curl -fsSL https://github.com/cross-toolchains/xcompiler/releases/latest/download/xllvm-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### ソースから

```sh
cargo install xllvm --locked
cargo install xllvm
```

## 🚀 使い方

```sh
# ホストおよび管理対象 LLVM のステータスを確認
xllvm doctor

# ポータブルな slim LLVM をインストールし、clang/lld を PATH に追加
xllvm install 23.1.6
eval "$(xllvm env --managed)"

# C プログラムを直接コンパイル
clang hello.c -o hello

# xsysroot (例: xlinux / xdroid / xmac) と組み合わせて Docker 不要でクロスコンパイル
xlinux splat --target x86_64-unknown-linux-gnu --clang "$(xllvm path --managed)"
~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang hello.c -o hello_linux
```

## アップストリーム取得元

| 取得元 (`--source`) | ホスト | アップストリーム |
| :--- | :--- | :--- |
| `slim` (デフォルト) | Linux / macOS / Windows (`x86_64` & `aarch64`) | [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim/releases) |
| `kernel-org` | Linux (`x86_64` & `aarch64`) | [`kernel.org/pub/tools/llvm`](https://www.kernel.org/pub/tools/llvm/) |

## 🦀 ライブラリ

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

## ライセンス

`MIT OR Apache-2.0` のデュアルライセンスです。
