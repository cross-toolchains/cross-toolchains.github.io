---
title: "xios"
description: "iOS実機およびシミュレータSDKのsysroot抽出ツールとClangラッパー。"
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xios/README.md"
---

> **ソース:** [`cross-toolchains/xsysroot/crates/xios/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xios/README.md)
**クロスコンパイル向けに最小構成の iOS SDK sysroot を抽出・展開。**

ユーザーが用意した `Xcode.xip` アーカイブまたはローカルの `Xcode.app` から `iPhoneOS.sdk` と `iPhoneSimulator.sdk` を抽出する純粋な Rust 製 CLI —
外部の `xar`/`pbzx`/`cpio` ツール不要、再配布も一切なし。

```console
$ xios splat
  iPhoneOS  [ 1s] █████████████████████████████████ 209.09 MiB/209.09 MiB  📦    splatted

$ ~/.cache/xios/splat/bin/aarch64-apple-ios-clang -c hello.c -o hello.o
$ file hello.o
hello.o: Mach-O 64-bit object arm64
```

---

[`xmac`](https://crates.io/crates/xmac) 向けに Apple が Command Line Tools 経由で認証なしに提供している `MacOSX.sdk` とは異なり、`iPhoneOS.sdk` と `iPhoneSimulator.sdk` は `Xcode.xip` / `Xcode.app` 内にのみ同梱されています。**xios** は `Xcode.xip`（`xar -> pbzx -> cpio`）を純粋な Rust でパース（または macOS 上のローカル `Xcode.app` を読み取り）し、ポータブルな iOS SDK のみを `~/.cache/xios/splat` に抽出して、実機（`aarch64-apple-ios`）およびシミュレータ（`aarch64-apple-ios-sim`、`x86_64-apple-ios`）向けのすぐに使える `clang` / `clang++` ラッパーを生成します。

## 📦 インストール

### バイナリから

```sh
cargo binstall xios
```

### tarball から

[Releases](https://github.com/cross-toolchains/xsysroot/releases) からビルド済みアーカイブをダウンロードします:

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xios-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### ソースから

```sh
cargo install xios --locked
cargo install xios
```

`xios` は自己完結型のシングルバイナリです（`flate2` と `lzma-rs` を用いた純粋な Rust 製であり、`xar`、`pbzx`、`cpio`、`xz` バイナリは不要です）。生成されたラッパーで実際にクロスコンパイルするには、LLVM `clang` と `lld`（`ld64.lld`）が `PATH` 上にあれば十分です。

## 🚀 使い方

```sh
# Linux / Windows / macOS 上でダウンロード済みの Xcode.xip から直接抽出
xios splat --from /path/to/Xcode.xip

# iPhoneSimulator.sdk とシミュレータ用ラッパーもあわせて抽出
xios splat --from /path/to/Xcode.xip --simulator

# macOS 上でローカルの /Applications/Xcode.app を自動検出
xios splat --simulator

# 最小 iOS デプロイターゲットと出力ディレクトリをカスタマイズ
xios splat --from /path/to/Xcode.xip --min-ios 15.0 --output /opt/ios-sdk

# 検出されたローカル Xcode の Developer パスを表示（macOS）
xios detect
```

### オプション (`xios splat`)

| フラグ | 説明 | デフォルト |
| :--- | :--- | :--- |
| `--from <PATH>` | `Xcode.xip` アーカイブまたは `Xcode.app` ディレクトリのパス | ローカルの Xcode を自動検出 (macOS) |
| `--output <DIR>` | 抽出した SDK と `bin/` ラッパーの出力先ディレクトリ | `~/.cache/xios/splat` |
| `--min-ios <VER>` | 生成されるラッパーの最小 iOS デプロイターゲット | `13.0` |
| `--simulator` | `iPhoneSimulator.sdk` とシミュレータ用ラッパーも抽出 | `false` |
| `--clang <PATH>` | 生成されるラッパーが使用する LLVM `clang` バイナリの明示的パス | 自動検出 |
| `-v, --verbose` | 展開後に解決された SDK とラッパーのパスを表示 | `false` |

### 出力レイアウト

```text
~/.cache/xios/splat/
├── iPhoneOS.sdk/                                # 実機向け SDK（ヘッダー + .tbd スタブ）
├── iPhoneSimulator.sdk/                         # シミュレータ向け SDK（--simulator 指定時）
└── bin/
    ├── aarch64-apple-ios-clang                  # 実機 (arm64) 向けラッパー
    ├── aarch64-apple-ios-clang++
    ├── aarch64-apple-ios-sim-clang              # シミュレータ (arm64) 向けラッパー
    ├── aarch64-apple-ios-sim-clang++
    ├── x86_64-apple-ios-clang                   # シミュレータ (x86_64) 向けラッパー
    └── x86_64-apple-ios-clang++
```

## 🛠 クロスコンパイル

### Cargo / Rust

```sh
rustup target add aarch64-apple-ios

export SDKROOT=~/.cache/xios/splat/iPhoneOS.sdk
export IPHONEOS_DEPLOYMENT_TARGET=13.0
export CARGO_TARGET_AARCH64_APPLE_IOS_LINKER=~/.cache/xios/splat/bin/aarch64-apple-ios-clang
export CC_aarch64_apple_ios=~/.cache/xios/splat/bin/aarch64-apple-ios-clang
export CXX_aarch64_apple_ios=~/.cache/xios/splat/bin/aarch64-apple-ios-clang++

cargo build --target aarch64-apple-ios --release
```

または [`xforge`](https://crates.io/crates/xforge) 経由で実行できます:

```sh
xforge build --target aarch64-apple-ios --apple-sdk ~/.cache/xios/splat/iPhoneOS.sdk --release
```

## ⚙️ 仕組み

```text
Xcode.xip ──► xar (zlib TOC: Content) ──► pbzx (チャンク化 XZ) ──► cpio (ODC)
                                                                   │
                                 フィルタ: .../iPhoneOS*.sdk/**    ▼
                                           .../iPhoneSimulator*.sdk/**
                                                                   ▼
                                                      splat/iPhoneOS.sdk + bin/
```

## 📚 SDKに含まれるもの（および含まれないもの）

`iPhoneOS.sdk`（および `--simulator` 指定時の `iPhoneSimulator.sdk`）には、すべての iOS システムライブラリおよびフレームワーク（`UIKit`、`Foundation`、`CoreGraphics`、`Metal`、`Security` など）の C/Objective-C/C++ ヘッダー、モジュールマップ、`.tbd`（Text-Based Stub）シンボルテーブルが含まれており、LLVM `clang` + `ld64.lld` でネイティブ iOS 静的ライブラリ（`.a`）、動的フレームワーク、および実行ファイルをコンパイル・リンクするために必要なものがすべて揃っています。

含まれないもの: iOS Simulator Runtime イメージ（シミュレータ起動用）、`xcodebuild`、`codesign`、`actool`、`ibtool`、Swift コンパイラ、および `.ipa` パッケージング/署名ツール。クロスプラットフォームのコード署名については、[`xsign`](https://crates.io/crates/xsign) / [`apple-codesign`](https://crates.io/crates/apple-codesign) を参照してください。

## 🦀 ライブラリ

```sh
cargo add xios --no-default-features
```

```toml
[dependencies]
xios = { version = "0.1", default-features = false }
```

```rust
use std::path::PathBuf;
use xios::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    from: Some(PathBuf::from("/path/to/Xcode.xip")),
    output_dir: splat::default_splat_dir(&cache_dir),
    min_ios: "16.0".to_string(),
    include_simulator: true,
    clang_bin: None,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ ライセンスと法的事項

`xios` _ツール_ は、[Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xios/LICENSE-APACHE) または [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xios/LICENSE-MIT) のいずれかを選択できるデュアルライセンスです。

`xios` は Apple のファイルをホスト、ミラー、または再配布**しません**。ユーザーは Apple の Xcode and Apple SDKs License Agreement に従い、自身の Xcode アーカイブを用意して使用します。

本プロジェクトは Apple Inc. とは提携しておらず、承認も受けていません。
