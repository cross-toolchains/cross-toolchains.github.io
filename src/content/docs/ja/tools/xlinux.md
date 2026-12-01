---
title: "xlinux"
description: "どこからでもバージョン固定のglibcでLinux（glibc & musl）へクロスコンパイル。"
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xlinux/README.md"
---

> **ソース:** [`cross-toolchains/xsysroot/crates/xlinux/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xlinux/README.md)
**どこからでも Linux（`glibc`・`musl`）へクロスコンパイル。**

LLVM `clang` + `lld` 向けに、最小構成かつバージョン固定の Linux `glibc`（Debian）および `musl`（Alpine）sysroot をダウンロードして展開（splat）する純粋な Rust 製 CLI —
Docker 不要、Zig 不要、巨大な GCC クロスツールチェーン不要、再配布も一切なし。

```console
$ xlinux splat --target x86_64-unknown-linux-gnu.2.31
  Index   [ 4s] █████████████████████████████████  10.58 MiB/ 10.58 MiB  📥  downloaded
  Sysroot [ 1s] █████████████████████████████████  61.50 MiB/ 61.50 MiB  📦    splatted

$ ~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang -o hello hello.c
$ file hello
hello: ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, for GNU/Linux 3.2.0
```

_わずか **約11 MiB** の `.deb` パッケージ（Alpine `musl` なら約9 MiB）をダウンロードするだけで、リンク可能な完全な Linux `glibc 2.31` sysroot が数秒で揃います。_

---

macOS、Windows、あるいはより新しい Linux ホストから古い `glibc` ベースライン（`2.28` や `2.31` など）や `musl` をターゲットにするには、従来 Docker コンテナや数百 MiB もの GCC クロスツールチェーンが必要でした。**xlinux** は、最小限の C ヘッダー、カーネル UAPI ヘッダー、CRT オブジェクト、`libgcc`/`libstdc++`、およびバージョン付き `.so` ライブラリのみを公式の Debian / Alpine ミラーから直接ダウンロードし、`.deb`（`ar` -> `data.tar.{xz,gz}`）と `.apk`（`tar.gz`）を完全にプロセス内で展開します。さらに、絶対パス指定の GNU リンカスクリプトやシンボリックリンクをポータブルな相対パスへ自動書き換えし、すぐに使える `clang` / `clang++` ラッパーを生成します。

| ターゲットベースライン | アップストリーム取得元 | パッケージダウンロード | 展開後 sysroot |
| :--- | :--- | :---: | :---: |
| `x86_64` / `aarch64` `musl` | Alpine `v3.21` (`.apk`) | **~ 9.1 MiB** | **~ 41.5 MiB** |
| `x86_64` / `aarch64` `glibc 2.31` | Debian 11 Bullseye (`.deb`) | **~ 11.0 MiB** | **~ 61.5 MiB** |
| `x86_64` / `aarch64` `glibc 2.36` | Debian 12 Bookworm (`.deb`) | ~ 12 MiB | ~ 65 MiB |
| `x86_64` / `aarch64` `glibc 2.28` | Debian 10 Buster (`.deb`) | ~ 11 MiB | ~ 60 MiB |

## 📦 インストール

### バイナリから

```sh
cargo binstall xlinux
```

### tarball から

[Releases](https://github.com/cross-toolchains/xsysroot/releases) からビルド済みアーカイブをダウンロードします:

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xlinux-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### ソースから

```sh
cargo install xlinux --locked
cargo install xlinux
```

`xlinux` は自己完結型のシングルバイナリです（`ureq`、`flate2`、`lzma-rs` を用いた純粋な Rust 製であり、`dpkg`、`ar`、`tar`、`xz`、`curl` といった外部バイナリは不要です）。生成されたラッパーで実際にクロスコンパイルするには、LLVM `clang` と `lld`（`ld.lld`）が `PATH` 上にあれば十分です。

## 🚀 使い方

```sh
# x86_64 Linux glibc 2.31 sysroot を展開（デフォルト）
xlinux splat --target x86_64-unknown-linux-gnu.2.31

# aarch64 Linux glibc 2.28 sysroot を展開
xlinux splat --target aarch64-unknown-linux-gnu --glibc 2.28

# aarch64 Alpine musl sysroot を展開
xlinux splat --target aarch64-unknown-linux-musl

# LLVM clang バイナリを明示的に指定（lld のない Apple Clang を避けるため macOS で推奨）
xlinux splat --target x86_64-unknown-linux-gnu.2.31 --clang /opt/homebrew/opt/llvm/bin/clang

# サポートされているターゲットと glibc/musl ベースラインを一覧表示
xlinux list
```

### オプション (`xlinux splat`)

| フラグ | 説明 | デフォルト |
| :--- | :--- | :--- |
| `-t, --target <TRIPLE>` | Linux ターゲットトリプル（`.2.XX` の glibc サフィックスに対応） | `x86_64-unknown-linux-gnu` |
| `--glibc <VERSION>` | `*-linux-gnu` 向けの glibc バージョンベースライン (`2.28`, `2.31`, `2.36`) | `2.31` |
| `--output <DIR>` | `sysroot/` と `bin/` ラッパーの出力先ディレクトリ | `<cache-dir>/splat/<target>` |
| `--cache-dir <DIR>` | キャッシュのルートディレクトリ（ダウンロードされたパッケージは `<cache-dir>/dl` に保存） | `~/.cache/xlinux` |
| `--clang <PATH>` | 生成されるラッパーが使用する LLVM `clang` バイナリの明示的パス | 自動検出 |
| `-v, --verbose` | 展開後に解決された `sysroot/` と `bin/` のパスを表示 | `false` |

### 出力レイアウト

```text
~/.cache/xlinux/
├── dl/
│   ├── debian-2.31-amd64/*.deb                  # キャッシュされた Debian パッケージ
│   └── alpine-aarch64/*.apk                     # キャッシュされた Alpine パッケージ
└── splat/
    └── x86_64-unknown-linux-gnu.2.31/
        ├── sysroot/                             # ポータブルな sysroot（相対シンボリックリンク & リンカスクリプト）
        │   ├── lib/x86_64-linux-gnu/
        │   └── usr/{include,lib}/
        └── bin/
            ├── x86_64-unknown-linux-gnu-clang
            └── x86_64-unknown-linux-gnu-clang++
```

## 🛠 クロスコンパイル

### C / C++ (シェル、Make、Ninja)

```sh
~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang -o hello hello.c
```

### Cargo / Rust

```sh
rustup target add x86_64-unknown-linux-gnu

export CARGO_TARGET_X86_64_UNKNOWN_LINUX_GNU_LINKER=~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang
export CC_x86_64_unknown_linux_gnu=~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang
export CXX_x86_64_unknown_linux_gnu=~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang++

cargo build --target x86_64-unknown-linux-gnu --release
```

または [`xforge`](https://crates.io/crates/xforge) 経由で実行できます:

```sh
xforge build --target x86_64-unknown-linux-gnu --sysroot ~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/sysroot --release
```

## ⚙️ 仕組み

```text
Debian mirror ──► Packages.gz ──► libc6 / libc6-dev / linux-libc-dev / libgcc / libstdc++ (.deb)
                                       │  ar -> data.tar.{xz,gz} (純粋な Rust)
                                       ▼  /lib/* リンカスクリプトと絶対シンボリックリンクを書き換え
                                  splat/<target>/sysroot/ + bin/*-clang

Alpine mirror ──► APKINDEX.tar.gz ──► musl / musl-dev / linux-headers / libgcc / libstdc++ (.apk)
                                       │  マルチメンバー gzip -> tar (純粋な Rust)
                                       ▼
                                  splat/<target>/sysroot/ + bin/*-clang
```

## 📚 sysrootに含まれるもの（および含まれないもの）

展開された `sysroot/` には、C/POSIX/C++ ヘッダー、Linux カーネル UAPI ヘッダー、CRT スタートアップオブジェクト（`crt1.o`、`Scrt1.o`、`crti.o`、`crtn.o`、`crtbegin*.o`）、およびバージョン固定された `glibc` または `musl` + `libstdc++` ライブラリが含まれており、LLVM `clang` + `ld.lld` で Linux ELF バイナリおよび `.so` 共有ライブラリをクロスコンパイル・リンクするために必要なものがすべて揃っています。

含まれないもの: ホストコンパイラ（`gcc`）、システムデーモン、パッケージマネージャー、サードパーティのデスクトップライブラリ（GTK、X11、Wayland、OpenSSL）。

## 🦀 ライブラリ

```sh
cargo add xlinux --no-default-features
```

```toml
[dependencies]
xlinux = { version = "0.1", default-features = false }
```

```rust
use xlinux::splat::{self, SplatOptions};
use xlinux::target::LinuxTarget;

let (target, glibc) = LinuxTarget::parse("x86_64-unknown-linux-gnu.2.31")?;
let glibc = glibc.unwrap_or_else(|| "2.31".to_string());
let cache_dir = splat::default_cache_dir();
let opts = SplatOptions {
    output_dir: splat::default_splat_dir(&cache_dir, &target, &glibc),
    target,
    glibc,
    cache_dir,
    clang_bin: None,
    verbose: false,
};
splat::run_splat(&opts)?;
```

## ⚖️ ライセンスと法的事項

`xlinux` _ツール_ は、[Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xlinux/LICENSE-APACHE) または [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xlinux/LICENSE-MIT) のいずれかを選択できるデュアルライセンスです。

`xlinux` はサードパーティのディストリビューションアーカイブをホスト、ミラー、または再配布**しません**。すべてのマシンがアップストリームの公式 Debian および Alpine ミラーから直接パッケージをダウンロードします。
