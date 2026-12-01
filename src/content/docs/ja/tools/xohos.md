---
title: "xohos"
description: "Rust Tier-2ターゲット向けのOpenHarmony NDK sysrootフェッチャーおよびClangラッパー。"
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xohos/README.md"
---

> **ソース:** [`cross-toolchains/xsysroot/crates/xohos/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xohos/README.md)
**どこからでも OpenHarmony / HarmonyOS へクロスコンパイル。**

公式の OpenHarmony 公開 SDK リリースから `native-*.zip` のみをストリーミング取得し、`sysroot/` をプロセス内で展開して LLVM `clang` ラッパーを生成する純粋な Rust 製 CLI —
DevEco Studio 不要、`tar`/`unzip` 不要、再配布も一切なし。

```console
$ xohos splat
  Sysroot [ 0s] █████████████████████████████████  50.33 MiB/ 50.33 MiB  📦    splatted

$ ~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang -o hello hello.c
$ file hello
hello: ELF 64-bit LSB pie executable, ARM aarch64, dynamically linked, interpreter /lib/ld-musl-aarch64.so.1
```

---

**xohos** は、[xwin](https://github.com/Jake-Shadle/xwin) / [xmac](https://crates.io/crates/xmac) / [xdroid](https://crates.io/crates/xdroid) のモデルを OpenHarmony（`*-unknown-linux-ohos`）にもたらします。数 GiB ものフル SDK バンドル（DevEco Studio、ETS、JS、Previewer）を丸ごとダウンロード・展開する代わりに、`xohos` は公式 OpenHarmony `.tar.gz` リリースをストリーミングし、`native-*.zip` のみを抽出（読み取り完了と同時に HTTP ストリームを早期終了）して、`native/sysroot/` をプロセス内で展開し、`aarch64`、`armv7`、`x86_64` 向けのすぐに使える `clang` / `clang++` ラッパーを生成します。

## 📦 インストール

### バイナリから

```sh
cargo binstall xohos
```

### tarball から

[Releases](https://github.com/cross-toolchains/xsysroot/releases) からビルド済みアーカイブをダウンロードします:

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xohos-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### ソースから

```sh
cargo install xohos --locked
cargo install xohos
```

`xohos` は自己完結型のシングルバイナリです（`ureq`、`flate2`、`zip` を用いた純粋な Rust 製であり、`curl`、`tar`、`unzip` は不要です）。生成されたラッパーで実際にクロスコンパイルするには、LLVM `clang` と `lld` が `PATH` 上にあれば十分です。

## 🚀 使い方

```sh
# OpenHarmony 6.1-Release sysroot をダウンロードして ~/.cache/xohos/splat に展開
xohos splat

# 特定の OpenHarmony リリースとカスタム出力ディレクトリを指定
xohos splat --version 6.0-Release --output /opt/ohos-sysroot

# オフライン: ローカルの native-*.zip または ohos-sdk-*.tar.gz から抽出
xohos splat --from /path/to/native-linux-x64-6.1-Release.zip

# native-*.zip のみを ~/.cache/xohos/dl に事前ダウンロード
xohos download

# 既知の OpenHarmony 公開 SDK リリース URL を一覧表示
xohos list
```

### オプション (`xohos splat`)

| フラグ | 説明 | デフォルト |
| :--- | :--- | :--- |
| `--version <TAG>` | OpenHarmony リリースタグ | `6.1-Release` |
| `--from <PATH>` | ローカルの `native-*.zip` または `ohos-sdk-*.tar.gz`（ダウンロードをスキップ） | 公式ミラーからダウンロード |
| `--output <DIR>` | `sysroot/` と `bin/` ラッパーの出力先ディレクトリ | `<cache-dir>/splat` |
| `--cache-dir <DIR>` | キャッシュのルートディレクトリ（キャッシュされた `native-*.zip` は `<cache-dir>/dl` に保存） | `~/.cache/xohos` |
| `--clang <PATH>` | 生成されるラッパーが使用する LLVM `clang` バイナリの明示的パス | 自動検出 |
| `-v, --verbose` | 展開後に解決された `sysroot/` と `bin/` のパスを表示 | `false` |

### 出力レイアウト

```text
~/.cache/xohos/
├── dl/
│   └── ohos-native-6.1-Release.zip              # キャッシュされたネイティブ SDK アーカイブ
└── splat/                                       # デフォルトの --output ディレクトリ
    ├── sysroot/
    │   └── usr/
    │       ├── include/                         # musl C, POSIX, OpenHarmony & C++ ヘッダー
    │       └── lib/
    │           ├── aarch64-linux-ohos/          # .so スタブ, crt*.o, libc++
    │           ├── arm-linux-ohos/
    │           └── x86_64-linux-ohos/
    └── bin/
        ├── aarch64-unknown-linux-ohos-clang     # 3つの ABI すべてに対応する clang/clang++ ラッパー
        ├── aarch64-unknown-linux-ohos-clang++
        ├── armv7-unknown-linux-ohos-clang
        ├── armv7-unknown-linux-ohos-clang++
        ├── x86_64-unknown-linux-ohos-clang
        └── x86_64-unknown-linux-ohos-clang++
```

## 🛠 クロスコンパイル

### C / C++ (シェル、Make、Ninja)

```sh
~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang -o hello hello.c
~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang++ -shared -fPIC -o libfoo.so foo.cpp
```

### Cargo / Rust

```sh
rustup target add aarch64-unknown-linux-ohos

export CARGO_TARGET_AARCH64_UNKNOWN_LINUX_OHOS_LINKER=~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang
export CC_aarch64_unknown_linux_ohos=~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang
export CXX_aarch64_unknown_linux_ohos=~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang++

cargo build --target aarch64-unknown-linux-ohos --release
```

### CMake

```sh
cmake -B build -G Ninja \
  -DCMAKE_SYSTEM_NAME=OHOS \
  -DCMAKE_SYSROOT=~/.cache/xohos/splat/sysroot \
  -DCMAKE_C_COMPILER=~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang \
  -DCMAKE_CXX_COMPILER=~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang++
cmake --build build
```

## ⚙️ 仕組み

```text
repo.huaweicloud.com ──► ohos-sdk-mac-public.tar.gz をストリーミング
                            │  インライン gzip + POSIX tar スキャン
                            ▼  native-*.zip の取得直後にストリームを停止
                         dl/ohos-native-<ver>.zip
                            │  プロセス内で zip 展開 (フィルタ: */sysroot/*)
                            ▼
                         splat/sysroot/ + bin/*-clang
```

`native/sysroot/` にはターゲットアーキテクチャのヘッダーと `.so` スタブのみが含まれるため、ホスト環境に100%依存しません — より小さな macOS 公開 SDK アーカイブをストリーミングし、`native-*.zip` を抽出した時点でダウンロードを中断することで、無関係な JS/ETS/Previewer ツールの数 GB 分のダウンロードを回避しています。

## 📚 sysrootに含まれるもの（および含まれないもの）

展開された `sysroot/` には、`aarch64-unknown-linux-ohos`、`armv7-unknown-linux-ohos`、`x86_64-unknown-linux-ohos` 向けにネイティブ OpenHarmony ELF 実行ファイルおよび N-API `.so` ライブラリをコンパイル・リンクするために必要なものがすべて含まれています:
- musl C/POSIX ヘッダー、Linux UAPI ヘッダー、および OpenHarmony ネイティブ API ヘッダー（`<hilog/log.h>`、`<napi/native_api.h>`、`<rawfile/...>` など）
- システム `.so` リンクスタブ、`crt*.o` スタートアップオブジェクト、`libc++`

含まれないもの: DevEco Studio、ArkTS/ETS コンパイラ、Previewer、`hdc`、または `.hap`/`.har`/`.app` パッケージング・署名ツール。

## 🦀 ライブラリ

```sh
cargo add xohos --no-default-features
```

```toml
[dependencies]
xohos = { version = "0.1", default-features = false }
```

```rust
use xohos::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    version: "5.0.0".to_string(),
    from: None,
    output_dir: splat::default_splat_dir(&cache_dir),
    cache_dir,
    clang_bin: None,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ ライセンスと法的事項

`xohos` _ツール_ は、[Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xohos/LICENSE-APACHE) または [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xohos/LICENSE-MIT) のいずれかを選択できるデュアルライセンスです。

`xohos` は OpenHarmony SDK/NDK ファイルをホスト、ミラー、または再配布**しません**。すべてのマシンがアップストリームから公式の公開リリースを直接ダウンロードします。
