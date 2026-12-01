---
title: "xwindows"
description: "Einheitlicher Manager für Windows MSVC CRT + Windows SDK sowie MinGW/UCRT-Sysroots."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xwindows/README.md"
---

> **Quelle:** [`cross-toolchains/xsysroot/crates/xwindows/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xwindows/README.md)
**Cross-Kompilierung für Windows (MSVC & MinGW/UCRT) von überall aus.**

Reine Rust-CLI und -Bibliothek, die minimale Windows-MSVC-CRT- + Windows-SDK-Sysroots (adaptiert von [`Jake-Shadle/xwin`](https://github.com/Jake-Shadle/xwin)) **und** minimale MinGW-/UCRT-Sysroots direkt von Upstream [`mstorsjo/llvm-mingw`](https://github.com/mstorsjo/llvm-mingw) per HTTP-`Range` herunterlädt und entpackt (`splat`) —
ohne Windows-Rechner, ohne Visual Studio Installer, ohne Docker und ohne Weiterverbreitung fremder Dateien.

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

_Sowohl **MSVC** (`*-pc-windows-msvc`) als auch **MinGW / UCRT** (`*-pc-windows-gnullvm` / `*-pc-windows-gnu`) in einem einzigen eigenständigen Rust-Tool._

---

`xwindows` vereint beide Windows-Cross-Kompilierungs-ABIs unter demselben `xsysroot`-Workflow:

| ABI | Targets | Upstream-Quelle | Lizenzabfrage |
| :--- | :--- | :--- | :---: |
| **MSVC** | `x86_64`, `aarch64`, `i686` (`*-pc-windows-msvc`) | Microsoft Visual Studio Build Tools Manifest (adaptiert von [`xwin`](https://github.com/Jake-Shadle/xwin)) | `--accept-license` |
| **MinGW / UCRT** | `x86_64`, `aarch64`, `i686`, `armv7` (`*-pc-windows-gnullvm` / `-gnu`) | [`mstorsjo/llvm-mingw`](https://github.com/mstorsjo/llvm-mingw) (nur HTTP-`Range`-Sysroot) | Open Source |

Da jeder Rechner direkt aus Microsofts CDN oder von GitHub Releases herunterlädt, hostet oder verbreitet `xwindows` niemals SDK-Dateien von Drittanbietern weiter.

## 📦 Installation

### Aus dem Binary

```sh
cargo binstall xwindows
```

### Aus dem Tarball

Laden Sie ein vorgefertigtes Archiv von [Releases](https://github.com/cross-toolchains/xsysroot/releases) herunter:

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xwindows-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Aus dem Quellcode

```sh
cargo install xwindows --locked
cargo install xwindows
```

Zum Kompilieren und Linken mit den generierten Wrappern benötigen Sie lediglich LLVM `clang` und `lld` (`lld-link` / `ld.lld`) in Ihrem `PATH` (oder verwaltet über [`xllvm`](https://crates.io/crates/xllvm)).

## 🚀 Verwendung

```sh
# Alle unterstützten Windows-Targets auflisten (MSVC + MinGW/UCRT)
xwindows list

# Windows x86_64 MSVC CRT + Windows SDK entpacken (interaktive Lizenzabfrage)
xwindows splat --target x86_64-pc-windows-msvc

# CI-Einzeiler für MSVC (oder XWINDOWS_ACCEPT_LICENSE=1 setzen)
xwindows splat --target aarch64-pc-windows-msvc --accept-license

# Minimales MinGW / UCRT Sysroot per HTTP Range entpacken (keine Lizenzabfrage nötig)
xwindows splat --target x86_64-pc-windows-gnullvm
xwindows splat --target aarch64-pc-windows-gnullvm

# Mit verwaltetem LLVM aus Layer 2 (xllvm) kombinieren
xwindows splat --target x86_64-pc-windows-msvc --accept-license --clang "$(xllvm path --managed)"

# Pakete nach ~/.cache/xwindows vorab herunterladen, ohne zu entpacken
xwindows download --target x86_64-pc-windows-gnullvm
```

### Optionen (`xwindows splat`)

| Flag | Beschreibung | Standard |
| :--- | :--- | :--- |
| `-t, --target <TRIPLE>` | Target-Triple (`x86_64-pc-windows-msvc`, `aarch64-pc-windows-gnullvm`, …) | `x86_64-pc-windows-msvc` |
| `--output <DIR>` | Zielverzeichnis für Sysroot und `bin/`-Wrapper | `<cache-dir>/splat/<target>` |
| `--cache-dir <DIR>` | Cache-Stammverzeichnis | `~/.cache/xwindows` |
| `--clang <PATH>` | Explizites LLVM `clang`-Binary für die generierten Wrapper | automatisch erkannt |
| `--accept-license` | Microsoft-Lizenz für MSVC bestätigen (`XWINDOWS_ACCEPT_LICENSE=1`) | interaktive Abfrage im TTY |
| `--sdk-version <VER>` | Bestimmte Windows-SDK-Version (MSVC) | neueste verfügbare |
| `--crt-version <VER>` | Bestimmte MSVC-CRT-Version (MSVC) | neueste verfügbare |
| `--include-atl` | Active Template Library-Header und -Bibliotheken einbeziehen (MSVC) | `false` |
| `--use-winsysroot-style` | `clang-cl /winsysroot`-Layout verwenden (MSVC) | `false` |
| `--mingw-release <TAG>` | Upstream-Release-Tag von `mstorsjo/llvm-mingw` (MinGW) | `20261117` |
| `--crt <ucrt\|msvcrt>` | MinGW-C-Runtime-Variante | `ucrt` |
| `-v, --verbose` | Aufgelöste Sysroot- und Wrapper-Pfade nach dem Entpacken ausgeben | `false` |

### Ausgabestruktur

```text
~/.cache/xwindows/
├── msvc/                                               # zwischengespeicherte Microsoft-VS-Manifeste & -Payloads
├── dl/
│   └── llvm-mingw-<release>-ucrt-<arch>-sysroot.zip    # HTTP-Range-Mini-ZIP-Cache
└── splat/
    ├── x86_64-pc-windows-msvc/
    │   ├── crt/                                        # MSVC-CRT-Header & -Bibliotheken
    │   ├── sdk/                                        # Windows SDK (ucrt / um / shared)
    │   └── bin/
    │       ├── x86_64-pc-windows-msvc-clang
    │       ├── x86_64-pc-windows-msvc-clang++
    │       ├── x86_64-pc-windows-msvc-clang-cl
    │       └── x86_64-pc-windows-msvc-lld-link
    └── x86_64-pc-windows-gnullvm/
        ├── sysroot/                                    # MinGW-w64 UCRT-Header, -Bibliotheken, libc++, Builtins
        └── bin/
            ├── x86_64-pc-windows-gnullvm-clang
            └── x86_64-pc-windows-gnullvm-clang++
```

## 🛠 Cross-Kompilierung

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

## 🦀 Bibliothek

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

## ⚖️ Lizenz & Rechtliches

Das _Tool_ `xwindows` ist wahlweise unter [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-APACHE) oder [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/LICENSE-MIT) dual-lizenziert.

Die Engine in `src/msvc/` zum Herunterladen, Entpacken und Strukturieren von MSVC CRT und Windows SDK wurde von [**Jake-Shadle/xwin**](https://github.com/Jake-Shadle/xwin) adaptiert (dual-lizenziert unter Apache-2.0 OR MIT).

Für `*-pc-windows-msvc`-Targets heruntergeladene Microsoft-CRT- und Windows-SDK-Dateien unterliegen Microsofts [Visual Studio / Windows SDK-Lizenz](https://go.microsoft.com/fwlink/?LinkId=2086102). MinGW/UCRT-Sysroots werden direkt von Upstream [`mstorsjo/llvm-mingw`](https://github.com/mstorsjo/llvm-mingw) unter dessen Open-Source-Lizenzen bezogen. `xwindows` hostet, spiegelt oder verbreitet **keine** SDK-Dateien von Drittanbietern weiter.

Dieses Projekt steht in keiner Verbindung zu Microsoft Corporation und wird von Microsoft Corporation nicht unterstützt.
