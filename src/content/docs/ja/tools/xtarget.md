---
title: "xtarget"
description: "クロスツールチェーン向けターゲットトリプル正規化・メタデータマッピングライブラリおよびCLI。"
editUrl: "https://github.com/cross-toolchains/xtarget/edit/main/README.md"
---

> **ソース:** [`cross-toolchains/xtarget/README.md`](https://github.com/cross-toolchains/xtarget/blob/main/README.md)
**1つのターゲットトリプルで、あらゆるツールチェーンの規約に対応。**

Rust、LLVM/Clang、GNU/GCC、Zig のターゲットトリプル（およびバージョン修飾子）を単一の `Target` に正規化し、
コンパイラフラグ、Rust の `cfg` 値、OS/SDK 識別子、多言語向けプラットフォームタグへ的確にマッピングします。

[![docs.rs](https://docs.rs/xtarget/badge.svg)](https://docs.rs/xtarget)

---

`xtarget` は、Rust、LLVM/Clang、GNU/GCC、Zig のターゲットトリプル（`.2.31`、`android24`、`ios16.0` などのバージョン修飾子を含む）を単一の `Target` 値にパースし、下流の各種プロジェクションをオンデマンドで導出します。すべての組み込み Rust ターゲット 331 種類について `rustc --print cfg` と照合し検証済みです。

## 📦 インストール

### バイナリからインストール

```sh
cargo binstall xtarget
```

### tar アーカイブからインストール

[Releases](https://github.com/cross-toolchains/xtarget/releases) からビルド済みアーカイブをダウンロードするか、直接展開します：

```sh
curl -fsSL https://github.com/cross-toolchains/xtarget/releases/latest/download/xtarget-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### ソースからインストール

```sh
cargo install xtarget --locked
# または --locked なし
cargo install xtarget
```

## 🚀 使い方

```console
# 正規化されたホストトリプルを表示
$ xtarget host
aarch64-apple-darwin

# 単一フィールドを取得（未設定の場合は非ゼロで終了。上書きするには --allow-empty を指定）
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

# すべてのメタデータを確認（人間が読みやすいテーブル形式または --json。デフォルトはホスト）
$ xtarget info x86_64-linux-gnu.2.31 --json
{
  "triple": "x86_64-unknown-linux-gnu",
  "os": "linux",
  "libc": "glibc",
  "debian_arch": "amd64",
  "python_platform_tag": "manylinux_2_31_x86_64",
  ...
}

# シェルやCI向けに環境変数を出力（sh, powershell, github-env, github-output, json）
$ xtarget env --format github-output aarch64-apple-darwin
triple=aarch64-apple-darwin
os=macos
apple_sdk=MacOSX
apple_arch=arm64
oci_platform=darwin/arm64
...
```

## 🦀 ライブラリ

```sh
cargo add xtarget --no-default-features
# オプションの `serde` サポートを有効にする場合
cargo add xtarget --no-default-features --features serde
```

```toml
[dependencies]
xtarget = { version = "0.1", default-features = false }
# オプションの `serde` サポート:
# xtarget = { version = "0.1", default-features = false, features = ["serde"] }
```

```rust
use std::process::Command;
use xtarget::{Libc, Target, TargetOs};

let target = Target::parse("riscv64-linux-gnu")?;

// 文字列マッチングではなく直交する (os, libc) で sysroot を振り分ける
match (target.os(), target.libc()) {
    (TargetOs::Linux, Libc::Glibc) => println!("Debian arch: {:?}", target.debian_arch()),
    (TargetOs::Linux, Libc::Musl) => println!("Alpine arch: {:?}", target.alpine_arch()),
    (TargetOs::Windows, Libc::Msvc) => println!("MSVC arch: {:?}", target.msvc_arch()),
    _ => {}
}

// Clang / LLD を直接呼び出す
Command::new("clang")
    .arg("--target").arg(target.llvm_triple().as_ref())
    .args(target.clang_extra_args());

// 必要に応じて Rust の #[cfg(target_* = "...")] を参照
let cfg = target.rust_cfg();
println!("arch={} os={} env={} endian={:?}", cfg.arch, cfg.os, cfg.env, cfg.endian);
```

- 厳密かつ予測可能なトリプルパースには `Target::parse()` を使用してください（`arm-none-eabi` や `riscv-none-elf` などの汎用 GCC multilib トリプルは、特定の MCU を推測せずそのまま保持します）。
- CLI での人間向けの短縮表記（`linux`、`musl`、`msvc`、`mingw`、`macos`、`ios-sim`、`android`、`ohos`、`wasi`）を受け付ける場合は `Target::parse_loose()` を使用してください。

### API

| グループ | `Target` のメソッド |
| :--- | :--- |
| **Core** | `parse`, `parse_loose`, `from_triple`, `host`, `as_str`, `lexicon`, `qualifier` |
| **Platform & ABI** | `os`, `libc`, `endian`, `pointer_width`, `windows_abi`, `wasm_abi`, `apple_sdk`, `is_*`, `exe_suffix`, `dylib_suffix`, `staticlib_suffix` |
| **Toolchains** | `rust_triple`, `rust_cfg`, `llvm_triple`, `clang_extra_args`, `gnu_triple`, `ziglang_triple`, `lld_flavor`, `cargo_env_suffix`, `cc_rs_env_suffix`, `cmake_system_name`, `cmake_system_processor` |
| **Distros & SDKs** | `debian_arch`, `alpine_arch`, `msvc_arch`, `apple_arch`, `android_abi`, `ohos_abi` |
| **Ecosystems** | `node_platform`/`arch`, `python_platform_tag`, `golang_os`/`arch`, `jvm_os`/`arch`/`classifier`, `dotnet_rid`, `kotlin_native_target`, `dart_os`/`arch`, `ruby_platform`, `luajit_os`/`arch`, `oci_platform` |

## ⚖️ ライセンス

[Apache-2.0](https://github.com/cross-toolchains/xtarget/blob/main/LICENSE-APACHE) または [MIT](https://github.com/cross-toolchains/xtarget/blob/main/LICENSE-MIT) のいずれかを選択できるデュアルライセンスです。
