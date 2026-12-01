---
title: "xsysroot"
description: "Linux、macOS、iOS、Android、OpenHarmony、Windows向けのDocker不要ターゲットsysroot＆SDKマネージャー。"
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/README.md"
---

> **ソース:** [`cross-toolchains/xsysroot/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/README.md)
**どこからでもクロスコンパイルできる、最小構成で自己完結したターゲット sysroot。**

Android、macOS、iOS、Linux（`glibc`・`musl`）、Windows（`msvc`・`mingw`）、OpenHarmony 向けのシングルバイナリ sysroot フェッチャーを集めた純粋な Rust 製モノレポです —
Docker 不要、巨大な IDE 不要、サードパーティファイルの再配布も一切行いません。

---

## 🧰 クレート

| クレート | ターゲット | アップストリーム取得元 | 標準ダウンロードサイズ |
| :--- | :--- | :--- | :---: |
| [**`xdroid`**](/ja/tools/xdroid/) | Android (`aarch64`/`armv7a`/`i686`/`x86_64`) | Google NDK `.zip`（HTTP Range で `sysroot/` のみ取得） | **~ 47 MiB** |
| [**`xmac`**](/ja/tools/xmac/) | macOS (`arm64` / `x86_64`) | Apple 公式 CLT CDN (`xar -> pbzx -> cpio`) | **~ 56 MiB** |
| [**`xios`**](/ja/tools/xios/) | iOS / iOS Simulator (`arm64` / `x86_64`) | ユーザー指定の `Xcode.xip` / `Xcode.app` | ローカル |
| [**`xlinux`**](/ja/tools/xlinux/) | Linux (`glibc 2.28/2.31/2.36` & `musl`) | Debian `.deb` / Alpine `.apk` | **~ 9–11 MiB** |
| [**`xohos`**](/ja/tools/xohos/) | OpenHarmony (`aarch64` / `armv7` / `x86_64`) | OpenHarmony 公式 SDK ミラー | ストリーミング |
| [**`xwindows`**](/ja/tools/xwindows/) | Windows (`msvc` & `gnullvm` / `gnu`) | Microsoft VS Build Tools (`xwin`) & `llvm-mingw` (HTTP Range) | **~ 27 MiB** (MinGW) |
| [**`xsysroot`**](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xsysroot) | 統合 CLI & ファサードライブラリ | 上記すべてのプラットフォームへディスパッチ | — |

## 📦 インストール

統合 CLI の `xsysroot`（または個別のクレート `xdroid`、`xmac`、`xios`、`xlinux`、`xohos`、`xwindows`）をインストールします。

### バイナリから

```sh
cargo binstall xsysroot
```

### tarball から

[Releases](https://github.com/cross-toolchains/xsysroot/releases) からビルド済みアーカイブをダウンロードします:

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xsysroot-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### ソースから

```sh
cargo install xsysroot --locked
# または
cargo install xsysroot
```

## 🚀 クイックスタート

```sh
# サポートされているすべてのプラットフォームを一覧表示
xsysroot list

# ターゲット sysroot を展開（splat）
xsysroot splat android --accept-license
xsysroot splat macos   --accept-license
xsysroot splat linux   --target x86_64-unknown-linux-gnu.2.31
xsysroot splat ohos
xsysroot splat windows --target x86_64-pc-windows-msvc --accept-license
xsysroot splat windows --target x86_64-pc-windows-gnullvm
xsysroot splat ios     --from /path/to/Xcode.xip
```

## 🦀 ライブラリ

```sh
cargo add xsysroot --no-default-features
```

```toml
[dependencies]
xsysroot = { version = "0.1", default-features = false }
```

```rust
use xsysroot::xwindows::{splat::{self, SplatOptions}, target::WindowsTarget};

let target = WindowsTarget::parse("x86_64-pc-windows-gnullvm")?;
let opts = SplatOptions::for_target(target);
splat::run_splat(&opts)?;
```

## ⚖️ ライセンスと法的事項

このリポジトリ内のすべてのツールは、[Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-APACHE) または [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-MIT) のいずれかを選択できるデュアルライセンスです。

`xsysroot` は、サードパーティの SDK や NDK ファイルを**一切**ホスト、ミラー、または再配布しません。各マシンがアップストリームベンダーからそれぞれのライセンス条項に従って直接ダウンロードします。
