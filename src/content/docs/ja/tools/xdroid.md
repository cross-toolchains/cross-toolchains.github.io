---
title: "xdroid"
description: "ABIごとのLLVMランタイムライブラリとClangラッパーを備えたAndroid NDK sysrootフェッチャー。"
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xdroid/README.md"
---

> **ソース:** [`cross-toolchains/xsysroot/crates/xdroid/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xdroid/README.md)
**どこからでも Android へクロスコンパイル。**

Google の公開リポジトリから最小構成の Android NDK sysroot を直接ダウンロードして展開（splat）します —
Android Studio 不要、`sdkmanager` 不要、Java 不要、再配布も一切なし。

```console
$ xdroid splat
Do you accept the license at https://developer.android.com/studio/terms (yes | no)?
yes
license accepted!
  Index   [ 1s] █████████████████████████████████   1.41 MiB/  1.41 MiB  📥  downloaded
  Sysroot [ 9s] █████████████████████████████████ 133.32 MiB/133.32 MiB  📦    splatted

$ ~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang -o hello hello.c
$ file hello
hello: ELF 64-bit LSB pie executable, ARM aarch64, dynamically linked, interpreter /system/bin/linker64
```

_約800 MiB の代わりにわずか **約47 MiB** をダウンロードするだけで、リンク可能な完全な Android NDK sysroot が約10秒で手に入ります。_

---

[xwin](https://github.com/Jake-Shadle/xwin) が Linux/macOS CI から Windows をターゲットにすることを可能にし、[xmac](https://github.com/cross-toolchains/xmac) が同じモデルを macOS にもたらしました。**xdroid は同じ発想を Android 向けに実現します**。Google は `dl.google.com` からスタンドアロンの Android NDK `.zip` アーカイブを**認証不要**かつ完全な HTTP `Range` サポート付きで配信しています。`xdroid` はリモート ZIP の Central Directory（約1.4 MiB）のみを読み取り、**約45 MiB の `sysroot/` バイト範囲だけ**をダウンロードして（`lldb`、`clang`、Python、ホストツールをスキップし、**帯域幅を94%削減**）、ポータブルな `sysroot/` をプロセス内で展開し、4つの Android ABI すべてに対応するすぐに使える `clang` / `clang++` ラッパーを生成します。

| | ダウンロードサイズ | Android Studio が必要 | `sdkmanager` / JDK が必要 |
| :--- | :--- | :---: | :---: |
| Android Studio + SDK Manager | ~2 GiB + JDK | ✅ はい | ✅ はい |
| フル Android NDK `.zip` | ~800 MiB | ❌ いいえ | ❌ いいえ |
| **xdroid** (HTTP Range で `sysroot/` のみ) | **~ 47 MiB** | **❌ いいえ** | **❌ いいえ** |

各マシンが `dl.google.com` から公式 NDK アーカイブを直接ダウンロードするため、`xdroid` が Google のファイルをホストまたは再配布することはありません。ユーザーはダウンロード前に Google の Android SDK 使用許諾契約（`--accept-license`）に同意します。

## 📦 インストール

### バイナリから

```sh
cargo binstall xdroid
```

### tarball から

[Releases](https://github.com/cross-toolchains/xsysroot/releases) からビルド済みアーカイブをダウンロードします:

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xdroid-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### ソースから

```sh
cargo install xdroid --locked
cargo install xdroid
```

`xdroid` は自己完結型のシングルバイナリです（`ureq` + `zip` を用いた純粋な Rust 製であり、`curl` や `unzip` は不要です）。生成されたラッパーで実際にクロスコンパイルするには、LLVM `clang` と `lld` が `PATH` 上にあれば十分です。

## 🚀 使い方

```sh
# 対話モード: Android SDK ライセンスへの同意を求め、~/.cache/xdroid/splat に展開
xdroid splat

# CI 用ワンライナー（または XDROID_ACCEPT_LICENSE=1 を設定）
xdroid splat --accept-license

# NDK バージョン、Android API レベル、カスタム出力ディレクトリを指定
xdroid splat --accept-license --ndk r27c --api 24 --output /opt/android-sysroot

# 約47 MiB の sysroot アーカイブのみを ~/.cache/xdroid/dl に事前ダウンロード（Docker レイヤーキャッシュ向けなど）
xdroid download --accept-license

# 既知の NDK リリースと Google 公式ダウンロード URL を一覧表示
xdroid list
```

### オプション (`xdroid splat`)

| フラグ | 説明 | デフォルト |
| :--- | :--- | :--- |
| `--accept-license` | Android SDK 使用許諾契約に同意（`XDROID_ACCEPT_LICENSE=1` も可） | TTY での対話プロンプト |
| `--ndk <VERSION>` | 公式 Android NDK リリースタグ | `r27c` |
| `--api <LEVEL>` | 生成されるコンパイラシム（shim）の最小 Android API レベル | `24` |
| `--output <DIR>` | `sysroot/` と `bin/` ラッパーの出力先ディレクトリ | `<cache-dir>/splat` |
| `--cache-dir <DIR>` | キャッシュのルートディレクトリ（ミニアーカイブは `<cache-dir>/dl` に保存） | `~/.cache/xdroid` |
| `--clang <PATH>` | 生成されるラッパーが使用する LLVM `clang` バイナリの明示的パス | 自動検出 |
| `-v, --verbose` | 展開後に解決された `sysroot/` と `bin/` のパスを表示 | `false` |

### 出力レイアウト

```text
~/.cache/xdroid/
├── dl/
│   └── android-ndk-r27c-<host>-sysroot.zip      # 約47 MiB のキャッシュされた sysroot スライス
└── splat/                                       # デフォルトの --output ディレクトリ
    ├── sysroot/
    │   └── usr/
    │       ├── include/                         # Bionic C, POSIX, Android & C++ ヘッダー
    │       └── lib/
    │           ├── aarch64-linux-android/       # API 21–35 .so スタブ, crt*.o, libc++
    │           ├── arm-linux-androideabi/
    │           ├── i686-linux-android/
    │           └── x86_64-linux-android/
    └── bin/
        ├── aarch64-linux-android24-clang        # 4つの ABI すべてに対応する clang/clang++ ラッパー
        ├── aarch64-linux-android24-clang++
        ├── armv7a-linux-androideabi24-clang
        ├── armv7a-linux-androideabi24-clang++
        ├── i686-linux-android24-clang
        ├── i686-linux-android24-clang++
        ├── x86_64-linux-android24-clang
        └── x86_64-linux-android24-clang++
```

## 🛠 クロスコンパイル

### C / C++ (シェル、Make、Ninja)

```sh
~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang -o hello hello.c
~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang++ -shared -fPIC -o libfoo.so foo.cpp
```

### Cargo / Rust

```sh
rustup target add aarch64-linux-android

export CARGO_TARGET_AARCH64_LINUX_ANDROID_LINKER=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang
export CC_aarch64_linux_android=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang
export CXX_aarch64_linux_android=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang++

cargo build --target aarch64-linux-android --release
```

または [`xforge`](https://crates.io/crates/xforge) を使えば設定不要でビルドできます:

```sh
xforge build --target aarch64-linux-android --accept-android-license --release
```

### CMake

```sh
cmake -B build -G Ninja \
  -DCMAKE_SYSTEM_NAME=Android \
  -DCMAKE_SYSTEM_VERSION=24 \
  -DCMAKE_ANDROID_ARCH_ABI=arm64-v8a \
  -DCMAKE_SYSROOT=~/.cache/xdroid/splat/sysroot \
  -DCMAKE_C_COMPILER=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang \
  -DCMAKE_CXX_COMPILER=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang++
cmake --build build
```

### Go (CGO)

```sh
CGO_ENABLED=1 GOOS=android GOARCH=arm64 \
  CC=~/.cache/xdroid/splat/bin/aarch64-linux-android24-clang \
  go build -o hello .
```

## ⚙️ 仕組み

```text
dl.google.com ──► HEAD android-ndk-r27c-<host>.zip        (content-length: 約797 MiB)
                        │
                        ▼
                  Range: 末尾 64 KiB + Central Directory  (約1.4 MiB)
                        │  フィルタ: */toolchains/llvm/prebuilt/*/sysroot/*
                        ▼
                  Range: 結合された sysroot バイトスパン  (約45.2 MiB、1リクエスト)
                        │
                        ▼
                  dl/ 内に有効なミニ .zip を再構築 ──► プロセス内で zip 展開 ──► splat/sysroot/
```

約800 MiB の NDK アーカイブ全体（大半はバンドルされたホスト用 LLVM/LLDB/Python ツールチェーン）をダウンロードする代わりに、`xdroid` は HTTP `Range` 経由でリモート ZIP の End of Central Directory と Central Directory をパースし、一致するすべての `sysroot/` エントリのスパンを単一の HTTP `Range` リクエストに結合して、スタンドアロンのミニ `.zip` を `<cache-dir>/dl/` に書き出し、`zip` クレートを使ってプロセス内で直接展開します。

## 📚 sysrootに含まれるもの（および含まれないもの）

展開された `sysroot/` には、`aarch64`、`armv7a`、`i686`、`x86_64` 向けにネイティブ Android ELF 実行ファイルおよび JNI `.so` ライブラリをコンパイル・リンクするために必要なものがすべて含まれています:
- Bionic C/POSIX ヘッダー、Linux カーネル UAPI ヘッダー、および Android NDK ヘッダー（`<android/log.h>`、`<vulkan/vulkan.h>`、OpenGL ES など）
- API レベルごとの `.so` リンクスタブ（`libc.so`、`libm.so`、`libdl.so`、`liblog.so`、`libz.so`、`libandroid.so` など）
- `crtbegin_*.o` / `crtend_*.o` スタートアップオブジェクトと `libc++`（`libc++_shared.so`、`libc++_static.a`）

含まれないもの（ネイティブクロスコンパイルの対象外）: Android Studio、`sdkmanager`、`adb`、`d8`、Gradle、Java/JDK、または `.apk`/`.aab` パッケージングツール。

## 🦀 ライブラリ

```sh
cargo add xdroid --no-default-features
```

```toml
[dependencies]
xdroid = { version = "0.1", default-features = false }
```

```rust
use xdroid::splat::{self, SplatOptions};

let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    ndk_version: "r27c".to_string(),
    api_level: 24,
    output_dir: splat::default_splat_dir(&cache_dir),
    cache_dir,
    clang_bin: None,
    accept_license: true,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ ライセンスと法的事項

`xdroid` _ツール_ は、[Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xdroid/LICENSE-APACHE) または [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xdroid/LICENSE-MIT) のいずれかを選択できるデュアルライセンスです。

ダウンロードされる NDK sysroot は Google のものであり、Google の [Android Software Development Kit License Agreement](https://developer.android.com/studio/terms) の適用を受けます。`xdroid` は Google または Android のファイルをホスト、ミラー、または再配布**しません** — 展開した sysroot をコミットしたり再配布したりせず、ローカル環境や CI ジョブ内で `xdroid` を直接実行してください。`xdroid` は `dl.google.com` とのみ通信します。

本プロジェクトは Google LLC とは提携しておらず、承認も受けていません。
