---
title: "xwindows"
description: "統合されたWindows MSVC CRT + Windows SDKおよびMinGW/UCRT sysrootマネージャー。"
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xwindows/README.md"
---

> **ソース:** [`cross-toolchains/xsysroot/crates/xwindows/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xwindows/README.md)
**どこからでも Windows（MSVC & MinGW/UCRT）へクロスコンパイル。**

最小構成の Windows MSVC CRT + Windows SDK sysroot（[`Jake-Shadle/xwin`](https://github.com/Jake-Shadle/xwin) をベースに適応）**および** アップストリームの [`mstorsjo/llvm-mingw`](https://github.com/mstorsjo/llvm-mingw) から HTTP `Range` 経由で取得する最小構成の MinGW / UCRT sysroot の両方をダウンロードして展開（splat）する純粋な Rust 製 CLI・ライブラリ —
Windows マシン不要、Visual Studio インストーラ不要、Docker 不要、再配布も一切なし。

```console
$ xwindows splat --target x86_64-pc-windows-msvc --accept-license
$ ~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-clang -o hello.exe hello.c
$ file hello.exe
hello.exe: PE32+ executable (console) x86-64, for MS Windows

$ xwindows splat --target aarch64-pc-windows-gnullvm
$ ~/.cache/xwindows/splat/aarch64-pc-windows-gnullvm/bin/aarch64-pc-windows-gnullvm-clang -o hello_arm64.exe hello.c
$ file hello_arm64.exe
hello_arm64.exe: PE32+ executable (console) Aarch64, for MS Windows
```

_1つの自己完結型 Rust ツールで **MSVC**（`*-pc-windows-msvc`）と **MinGW / UCRT**（`*-pc-windows-gnullvm` / `*-pc-windows-gnu`）の両方に対応。_

---

`xwindows` は、両方の Windows クロスコンパイル ABI を同一の `xsysroot` ワークフローに統合します:

| ABI | ターゲット | アップストリーム取得元 | ライセンス確認 |
| :--- | :--- | :--- | :---: |
| **MSVC** | `x86_64`, `aarch64`, `i686` (`*-pc-windows-msvc`) | Microsoft Visual Studio Build Tools マニフェスト（[`xwin`](https://github.com/Jake-Shadle/xwin) をベースに適応） | `--accept-license` |
| **MinGW / UCRT** | `x86_64`, `aarch64`, `i686`, `armv7` (`*-pc-windows-gnullvm` / `-gnu`) | [`mstorsjo/llvm-mingw`](https://github.com/mstorsjo/llvm-mingw)（HTTP `Range` で sysroot のみ取得） | オープンソース |

各マシンが Microsoft の CDN または GitHub Releases から直接ダウンロードするため、`xwindows` がサードパーティの SDK ファイルをホストまたは再配布することはありません。

## 📦 インストール

### バイナリから

```sh
cargo binstall xwindows
```

### tarball から

[Releases](https://github.com/cross-toolchains/xsysroot/releases) からビルド済みアーカイブをダウンロードします:

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xwindows-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### ソースから

```sh
cargo install xwindows --locked
cargo install xwindows
```

生成されたラッパーでコンパイルおよびリンクするには、LLVM `clang` と `lld`（`lld-link` / `ld.lld`）が `PATH` 上にあれば十分です（あるいは [`xllvm`](https://crates.io/crates/xllvm) で管理できます）。

## 🚀 使い方

```sh
# サポートされているすべての Windows ターゲット（MSVC + MinGW/UCRT）を一覧表示
xwindows list

# Windows x86_64 MSVC CRT + Windows SDK を展開（対話式ライセンス確認）
xwindows splat --target x86_64-pc-windows-msvc

# MSVC 向け CI 用ワンライナー（または XWINDOWS_ACCEPT_LICENSE=1 を設定）
xwindows splat --target aarch64-pc-windows-msvc --accept-license

# HTTP Range 経由で最小限の MinGW / UCRT sysroot を展開（ライセンス確認不要）
xwindows splat --target x86_64-pc-windows-gnullvm
xwindows splat --target aarch64-pc-windows-gnullvm

# Layer 2 の管理対象 LLVM (xllvm) と組み合わせる
xwindows splat --target x86_64-pc-windows-msvc --accept-license --clang "$(xllvm path --managed)"

# 展開せずにパッケージを ~/.cache/xwindows に事前ダウンロード
xwindows download --target x86_64-pc-windows-gnullvm
```

### オプション (`xwindows splat`)

| フラグ | 説明 | デフォルト |
| :--- | :--- | :--- |
| `-t, --target <TRIPLE>` | ターゲットトリプル（`x86_64-pc-windows-msvc`, `aarch64-pc-windows-gnullvm`, …） | `x86_64-pc-windows-msvc` |
| `--output <DIR>` | sysroot と `bin/` ラッパーの出力先ディレクトリ | `<cache-dir>/splat/<target>` |
| `--cache-dir <DIR>` | キャッシュのルートディレクトリ | `~/.cache/xwindows` |
| `--clang <PATH>` | 生成されるラッパーが使用する LLVM `clang` バイナリの明示的パス | 自動検出 |
| `--accept-license` | MSVC 向け Microsoft ライセンスに同意（`XWINDOWS_ACCEPT_LICENSE=1` も可） | TTY での対話プロンプト |
| `--sdk-version <VER>` | 特定の Windows SDK バージョン（MSVC） | 利用可能な最新版 |
| `--crt-version <VER>` | 特定の MSVC CRT バージョン（MSVC） | 利用可能な最新版 |
| `--include-atl` | Active Template Library のヘッダーとライブラリを含める（MSVC） | `false` |
| `--use-winsysroot-style` | `clang-cl /winsysroot` レイアウトを使用（MSVC） | `false` |
| `--mingw-release <TAG>` | アップストリームの `mstorsjo/llvm-mingw` リリースタグ（MinGW） | `20261117` |
| `--crt <ucrt\|msvcrt>` | MinGW の C ランタイムバリアント | `ucrt` |
| `-v, --verbose` | 展開後に解決された sysroot とラッパーのパスを表示 | `false` |

### 出力レイアウト

```text
~/.cache/xwindows/
├── msvc/                                               # キャッシュされた Microsoft VS マニフェストとペイロード
├── dl/
│   └── llvm-mingw-<release>-ucrt-<arch>-sysroot.zip    # HTTP Range ミニ zip キャッシュ
└── splat/
    ├── x86_64-pc-windows-msvc/
    │   ├── crt/                                        # MSVC CRT ヘッダー & ライブラリ
    │   ├── sdk/                                        # Windows SDK (ucrt / um / shared)
    │   └── bin/
    │       ├── x86_64-pc-windows-msvc-clang
    │       ├── x86_64-pc-windows-msvc-clang++
    │       ├── x86_64-pc-windows-msvc-clang-cl
    │       └── x86_64-pc-windows-msvc-lld-link
    └── x86_64-pc-windows-gnullvm/
        ├── sysroot/                                    # MinGW-w64 UCRT ヘッダー, ライブラリ, libc++, builtins
        └── bin/
            ├── x86_64-pc-windows-gnullvm-clang
            └── x86_64-pc-windows-gnullvm-clang++
```

## 🛠 クロスコンパイル

### C / C++ (MSVC & MinGW)

```sh
# MSVC
~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-clang -o hello.exe hello.c
~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-clang++ -o app.exe main.cpp

# MinGW / UCRT
~/.cache/xwindows/splat/x86_64-pc-windows-gnullvm/bin/x86_64-pc-windows-gnullvm-clang -o hello.exe hello.c
~/.cache/xwindows/splat/x86_64-pc-windows-gnullvm/bin/x86_64-pc-windows-gnullvm-clang++ -o app.exe main.cpp
```

### Cargo / Rust

```sh
# Windows MSVC
rustup target add x86_64-pc-windows-msvc
export CARGO_TARGET_X86_64_PC_WINDOWS_MSVC_LINKER=~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-lld-link
export CC_x86_64_pc_windows_msvc=~/.cache/xwindows/splat/x86_64-pc-windows-msvc/bin/x86_64-pc-windows-msvc-clang-cl
cargo build --target x86_64-pc-windows-msvc --release

# Windows MinGW / UCRT (gnullvm)
rustup target add x86_64-pc-windows-gnullvm
export CARGO_TARGET_X86_64_PC_WINDOWS_GNULLVM_LINKER=~/.cache/xwindows/splat/x86_64-pc-windows-gnullvm/bin/x86_64-pc-windows-gnullvm-clang
export CC_x86_64_pc_windows_gnullvm=~/.cache/xwindows/splat/x86_64-pc-windows-gnullvm/bin/x86_64-pc-windows-gnullvm-clang
cargo build --target x86_64-pc-windows-gnullvm --release
```

## 🦀 ライブラリ

```sh
cargo add xwindows --no-default-features
```

```toml
[dependencies]
xwindows = { version = "0.1", default-features = false }
```

```rust
use xwindows::splat::{self, SplatOptions};
use xwindows::target::WindowsTarget;

let target = WindowsTarget::parse("x86_64-pc-windows-gnullvm")?;
let opts = SplatOptions::for_target(target);
splat::run_splat(&opts)?;
```

## ⚖️ ライセンスと法的事項

`xwindows` _ツール_ は、[Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-APACHE) または [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-MIT) のいずれかを選択できるデュアルライセンスです。

`src/msvc/` に含まれる MSVC CRT および Windows SDK の取得・展開・配置エンジンは、[**Jake-Shadle/xwin**](https://github.com/Jake-Shadle/xwin)（Apache-2.0 OR MIT のデュアルライセンス）をベースに適応しています。

`*-pc-windows-msvc` ターゲット向けにダウンロードされる Microsoft CRT および Windows SDK ファイルは、Microsoft の [Visual Studio / Windows SDK ライセンス](https://go.microsoft.com/fwlink/?LinkId=2086102)の適用を受けます。MinGW/UCRT sysroot はアップストリームの [`mstorsjo/llvm-mingw`](https://github.com/mstorsjo/llvm-mingw) から、そのオープンソースライセンスの下で直接取得されます。`xwindows` はサードパーティの SDK ファイルをホスト、ミラー、または再配布**しません**。

本プロジェクトは Microsoft Corporation とは提携しておらず、承認も受けていません。
