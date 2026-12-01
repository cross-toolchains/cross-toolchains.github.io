---
title: "xmac"
description: "Apple公式CDNから取得する純Rust製のmacOS SDK sysrootフェッチャーおよびClangラッパー。"
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xmac/README.md"
---

> **ソース:** [`cross-toolchains/xsysroot/crates/xmac/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xmac/README.md)
**どこからでも macOS へクロスコンパイル。**

Apple の公開ソフトウェアアップデート CDN から最小構成の `MacOSX.sdk` sysroot を直接ダウンロードして展開（splat）する純粋な Rust 製 CLI —
Apple ID 不要、Mac 不要、Xcode 不要、外部の `xar`/`pbzx`/`cpio` ツール不要、再配布も一切なし。

```console
$ xmac splat
Do you accept the license at https://www.apple.com/legal/sla/ (yes | no)?
yes
license accepted!
  Catalog [ 3s] █████████████████████████████████   6.72 MiB/  6.72 MiB  📥  downloaded
  SDK     [ 6s] █████████████████████████████████ 626.58 MiB/626.58 MiB  📦    splatted

$ ~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang -o hello hello.c
$ file hello
hello: Mach-O 64-bit executable arm64
```

_数 GiB の Xcode アーカイブの代わりに、わずか **約56 MiB** をダウンロードするだけでリンク可能な完全な `MacOSX.sdk` が数秒で手に入ります。_

---

[xwin](https://github.com/Jake-Shadle/xwin) が Linux/macOS CI から Windows をターゲットにすることを可能にし、[Jarred-Sumner/xmac](https://github.com/Jarred-Sumner/xmac) が Apple の公開 CDN から `MacOSX.sdk` を取得する手法を開拓しました。**この `xmac` は自己完結型のシングルバイナリ Rust 実装**です。Apple の公開ソフトウェアアップデートカタログ（`swscan.apple.com`）を取得し、**認証不要**でスタンドアロンの **約56 MiB** の `CLTools_macOS*_SDK.pkg` サブパッケージのみをダウンロードし、Apple の `xar -> pbzx -> cpio` レイヤーを完全にプロセス内で展開して、`arm64` と `x86_64` 向けのすぐに使える `clang` / `clang++` ラッパーを生成します。

| | ダウンロードサイズ | Apple ID が必要 | Mac が必要 |
| :--- | :--- | :---: | :---: |
| Xcode `.xip` | 3 – 8 GiB | ✅ はい | ✅ はい |
| Command Line Tools `.dmg` | ~ 1 GiB | ✅ はい | ✅ はい |
| **xmac** (CLT SDK サブパッケージ) | **~ 56 MiB** | **❌ いいえ** | **❌ いいえ** |

各マシンが Apple の公開 CDN から SDK パッケージを直接ダウンロードするため、`xmac` が Apple のファイルをホストまたは再配布することはありません。ユーザーはダウンロード前に Apple のソフトウェア使用許諾契約（`--accept-license`）に同意します。

## 📦 インストール

### バイナリから

```sh
cargo binstall xmac
```

### tarball から

[Releases](https://github.com/cross-toolchains/xsysroot/releases) からビルド済みアーカイブをダウンロードします:

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xmac-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### ソースから

```sh
cargo install xmac --locked
cargo install xmac
```

`xmac` は自己完結型のシングルバイナリです（`ureq`、`flate2`、`lzma-rs` を用いた純粋な Rust 製であり、Bun、`xz`、`xar`、`pbzx`、`cpio` などのバイナリは不要です）。生成されたラッパーで実際にクロスコンパイルするには、LLVM `clang` と `lld`（`ld64.lld`）が `PATH` 上にあれば十分です。

## 🚀 使い方

```sh
# 対話モード: Apple のライセンスへの同意を求め、~/.cache/xmac/splat に展開
xmac splat

# CI 用ワンライナー（または XMAC_ACCEPT_LICENSE=1 を設定）
xmac splat --accept-license

# 特定の Apple カタログプロダクト ID とカスタム出力ディレクトリを指定
xmac splat --accept-license --product 052-59890 --output /opt/mac-sdk

# 約56 MiB の SDK .pkg のみを ~/.cache/xmac/dl に事前ダウンロード
xmac download --accept-license

# Apple の公開カタログから利用可能な CLTools macOS SDK パッケージを一覧表示
xmac list
```

### オプション (`xmac splat`)

| フラグ | 説明 | デフォルト |
| :--- | :--- | :--- |
| `--accept-license` | Apple のソフトウェア使用許諾契約に同意（`XMAC_ACCEPT_LICENSE=1` も可） | TTY での対話プロンプト |
| `--product <ID>` | 特定の Apple ソフトウェアアップデートカタログのプロダクト ID | 利用可能な最新版 |
| `--output <DIR>` | `MacOSX.sdk` と `bin/` ラッパーの出力先ディレクトリ | `<cache-dir>/splat` |
| `--cache-dir <DIR>` | キャッシュのルートディレクトリ（`.pkg` アーカイブは `<cache-dir>/dl` に保存） | `~/.cache/xmac` |
| `--clang <PATH>` | 生成されるラッパーが使用する LLVM `clang` バイナリの明示的パス | 自動検出 |
| `-v, --verbose` | 展開後に解決された `MacOSX.sdk` と `bin/` のパスを表示 | `false` |

### 出力レイアウト

```text
~/.cache/xmac/
├── dl/
│   └── CLTools_<product>_macOSNMOS_SDK.pkg      # 約56 MiB のキャッシュされた Apple SDK パッケージ
└── splat/                                       # デフォルトの --output ディレクトリ
    ├── MacOSX.sdk/
    │   ├── SDKSettings.json
    │   ├── usr/include/                         # C, POSIX, Darwin & libc++ ヘッダー
    │   ├── usr/lib/                             # libSystem.tbd & システムスタブライブラリ
    │   └── System/Library/Frameworks/           # Cocoa, CoreFoundation, Metal などのフレームワーク (.tbd)
    └── bin/
        ├── aarch64-apple-darwin-clang           # arm64 & x86_64 向け clang/clang++ ラッパー
        ├── aarch64-apple-darwin-clang++
        ├── x86_64-apple-darwin-clang
        └── x86_64-apple-darwin-clang++
```

## 🛠 クロスコンパイル

### C / C++ / Objective-C (シェル、Make、Ninja)

```sh
~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang -framework CoreFoundation -o hello hello.c
~/.cache/xmac/splat/bin/x86_64-apple-darwin-clang++ -o app main.cpp
```

### Cargo / Rust

```sh
rustup target add aarch64-apple-darwin

export SDKROOT=~/.cache/xmac/splat/MacOSX.sdk
export CARGO_TARGET_AARCH64_APPLE_DARWIN_LINKER=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang
export CC_aarch64_apple_darwin=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang
export CXX_aarch64_apple_darwin=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang++

cargo build --target aarch64-apple-darwin --release
```

または [`xforge`](https://crates.io/crates/xforge) を使えば設定不要でビルドできます:

```sh
xforge build --target aarch64-apple-darwin --accept-apple-license --release
```

### CMake

```sh
cmake -B build -G Ninja \
  -DCMAKE_SYSTEM_NAME=Darwin \
  -DCMAKE_OSX_SYSROOT=~/.cache/xmac/splat/MacOSX.sdk \
  -DCMAKE_C_COMPILER=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang \
  -DCMAKE_CXX_COMPILER=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang++
cmake --build build
```

### Go (CGO)

```sh
CGO_ENABLED=1 GOOS=darwin GOARCH=arm64 \
  CC=~/.cache/xmac/splat/bin/aarch64-apple-darwin-clang \
  go build -o hello .
```

## ⚙️ 仕組み

```text
swscan.apple.com ──► 公開ソフトウェアアップデートカタログ (.sucatalog XML plist)
                        │  最新の CLTools_macOS*_SDK.pkg を特定
                        ▼
swcdn.apple.com  ──► CLTools_macOS*_SDK.pkg           (約56 MiB、認証不要)
                        │
                        ▼
                     xar (zlib TOC) ──► pbzx (チャンク化 XZ) ──► cpio (ODC)
                                                                 │
                                                                 ▼
                                                      splat/MacOSX.sdk/ + bin/
```

`xmac` は Apple の 3 つのコンテナ層（`xar`、`pbzx`、`cpio`）をすべて純粋な Rust でパースし、シンボリックリンクとパーミッションを保持したまま、解凍された `MacOSX*.sdk/` ツリーをディスクへ直接ストリーミング出力します。

## 📚 SDKに含まれるもの（および含まれないもの）

`MacOSX.sdk` には、すべての macOS システムライブラリおよびフレームワークのヘッダー、モジュールマップ、`.tbd`（Text-Based Stub）シンボルテーブルが含まれており、LLVM `clang` + `ld64.lld` で `aarch64-apple-darwin` および `x86_64-apple-darwin` 向けの完全な Mach-O 実行ファイルと `.dylib` ライブラリをコンパイル・リンクするために必要なものがすべて揃っています。

含まれないもの（SDK サブパッケージに同梱されない macOS 専用ツール）: `codesign`、`xcodebuild`、`actool`、`ibtool`、および Swift コンパイラ。Linux/Windows からのコード署名と公証（notarization）については、[`xsign`](https://crates.io/crates/xsign) / [`apple-codesign`](https://crates.io/crates/apple-codesign) を参照してください。

## 🦀 ライブラリ

```sh
cargo add xmac --no-default-features
```

```toml
[dependencies]
xmac = { version = "0.1", default-features = false }
```

```rust
use xmac::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    product_id: None,
    output_dir: splat::default_splat_dir(&cache_dir),
    cache_dir,
    clang_bin: None,
    accept_license: true,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ ライセンスと法的事項

`xmac` _ツール_ は、[Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xmac/LICENSE-APACHE) または [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xmac/LICENSE-MIT) のいずれかを選択できるデュアルライセンスです。

ダウンロードされる SDK は Apple のものであり、Apple の[ソフトウェア使用許諾契約](https://www.apple.com/legal/sla/)の適用を受けます。`xmac` は Apple のファイルをホスト、ミラー、または再配布**しません** — 展開した SDK をコミットしたり再配布したりせず、ローカル環境や CI ジョブ内で `xmac` を直接実行してください。`xmac` は `swscan.apple.com` および `swcdn.apple.com` とのみ通信します。

本プロジェクトは Apple Inc. とは提携しておらず、承認も受けていません。
