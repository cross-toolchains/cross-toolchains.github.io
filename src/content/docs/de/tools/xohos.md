---
title: "xohos"
description: "OpenHarmony-NDK-Sysroot-Fetcher und Clang-Wrapper für Rust Tier-2-Targets."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xohos/README.md"
---

> **Quelle:** [`cross-toolchains/xsysroot/crates/xohos/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xohos/README.md)
**Cross-Kompilierung für OpenHarmony / HarmonyOS von überall aus.**

Reine Rust-CLI, die ausschließlich `native-*.zip` aus offiziellen öffentlichen OpenHarmony-SDK-Releases streamt, `sysroot/` im eigenen Prozess extrahiert und LLVM-`clang`-Wrapper generiert —
ohne DevEco Studio, ohne `tar`/`unzip` und ohne Weiterverbreitung fremder Dateien.

```console
$ xohos splat
  Sysroot [ 0s] █████████████████████████████████  50.33 MiB/ 50.33 MiB  📦    splatted

$ ~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang -o hello hello.c
$ file hello
hello: ELF 64-bit LSB pie executable, ARM aarch64, dynamically linked, interpreter /lib/ld-musl-aarch64.so.1
```

---

**xohos** überträgt das Modell von [xwin](https://github.com/Jake-Shadle/xwin) / [xmac](https://crates.io/crates/xmac) / [xdroid](https://crates.io/crates/xdroid) auf OpenHarmony (`*-unknown-linux-ohos`). Statt mehrere GiB große vollständige SDK-Bundles (DevEco Studio, ETS, JS, Previewer) herunterzuladen und zu entpacken, streamt `xohos` das offizielle OpenHarmony-`.tar.gz`-Release, extrahiert ausschließlich `native-*.zip` (und beendet den HTTP-Stream vorzeitig, sobald dieses gelesen wurde), entpackt `native/sysroot/` im eigenen Prozess und erzeugt sofort einsatzbereite `clang`- / `clang++`-Wrapper für `aarch64`, `armv7` und `x86_64`.

## 📦 Installation

### Aus dem Binary

```sh
cargo binstall xohos
```

### Aus dem Tarball

Laden Sie ein vorgefertigtes Archiv von [Releases](https://github.com/cross-toolchains/xsysroot/releases) herunter:

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xohos-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Aus dem Quellcode

```sh
cargo install xohos --locked
cargo install xohos
```

`xohos` ist ein eigenständiges Einzel-Binary (reines Rust mit `ureq`, `flate2` und `zip` — kein `curl`, `tar` oder `unzip` erforderlich). Für die Cross-Kompilierung mit den generierten Wrappern benötigen Sie lediglich LLVM `clang` und `lld` in Ihrem `PATH`.

## 🚀 Verwendung

```sh
# OpenHarmony 6.1-Release Sysroot herunterladen und nach ~/.cache/xohos/splat entpacken
xohos splat

# Bestimmtes OpenHarmony-Release und benutzerdefiniertes Ausgabeverzeichnis festlegen
xohos splat --version 6.0-Release --output /opt/ohos-sysroot

# Offline: aus lokaler native-*.zip oder ohos-sdk-*.tar.gz extrahieren
xohos splat --from /path/to/native-linux-x64-6.1-Release.zip

# Nur native-*.zip nach ~/.cache/xohos/dl vorab herunterladen
xohos download

# Bekannte öffentliche OpenHarmony-SDK-Release-URLs auflisten
xohos list
```

### Optionen (`xohos splat`)

| Flag | Beschreibung | Standard |
| :--- | :--- | :--- |
| `--version <TAG>` | OpenHarmony-Release-Tag | `6.1-Release` |
| `--from <PATH>` | Lokale `native-*.zip` oder `ohos-sdk-*.tar.gz` (überspringt Download) | Download vom offiziellen Mirror |
| `--output <DIR>` | Zielverzeichnis für `sysroot/` und `bin/`-Wrapper | `<cache-dir>/splat` |
| `--cache-dir <DIR>` | Cache-Stammverzeichnis (zwischengespeicherte `native-*.zip` landet in `<cache-dir>/dl`) | `~/.cache/xohos` |
| `--clang <PATH>` | Explizites LLVM `clang`-Binary für die generierten Wrapper | automatisch erkannt |
| `-v, --verbose` | Aufgelöste `sysroot/`- und `bin/`-Pfade nach dem Entpacken ausgeben | `false` |

### Ausgabestruktur

```text
~/.cache/xohos/
├── dl/
│   └── ohos-native-6.1-Release.zip              # zwischengespeichertes Native-SDK-Archiv
└── splat/                                       # Standard-Ausgabeverzeichnis (--output)
    ├── sysroot/
    │   └── usr/
    │       ├── include/                         # musl C-, POSIX-, OpenHarmony- & C++-Header
    │       └── lib/
    │           ├── aarch64-linux-ohos/          # .so-Stubs, crt*.o, libc++
    │           ├── arm-linux-ohos/
    │           └── x86_64-linux-ohos/
    └── bin/
        ├── aarch64-unknown-linux-ohos-clang     # clang/clang++-Wrapper für alle 3 ABIs
        ├── aarch64-unknown-linux-ohos-clang++
        ├── armv7-unknown-linux-ohos-clang
        ├── armv7-unknown-linux-ohos-clang++
        ├── x86_64-unknown-linux-ohos-clang
        └── x86_64-unknown-linux-ohos-clang++
```

## 🛠 Cross-Kompilierung

### C / C++ (Shell, Make, Ninja)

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

## ⚙️ Funktionsweise

```text
repo.huaweicloud.com ──► stream ohos-sdk-mac-public.tar.gz
                            │  Inline-gzip + POSIX-tar-Scan
                            ▼  Stream direkt nach native-*.zip beenden
                         dl/ohos-native-<ver>.zip
                            │  In-Process-ZIP-Extraktion (Filter: */sysroot/*)
                            ▼
                         splat/sysroot/ + bin/*-clang
```

Da `native/sysroot/` ausschließlich Header der Zielarchitektur und `.so`-Stubs enthält, ist es zu 100 % host-unabhängig — durch das Streaming des kleineren öffentlichen macOS-SDK-Archivs und den Abbruch des Downloads direkt nach dem Extrahieren von `native-*.zip` wird das Herunterladen von Gigabytes an unbeteiligten JS/ETS/Previewer-Tools vermieden.

## 📚 Was im Sysroot enthalten ist (und was nicht)

Das extrahierte `sysroot/` enthält alles, was zum Kompilieren und Linken nativer OpenHarmony-ELF-Executables und N-API-`.so`-Bibliotheken für `aarch64-unknown-linux-ohos`, `armv7-unknown-linux-ohos` und `x86_64-unknown-linux-ohos` benötigt wird:
- musl C-/POSIX-Header, Linux-UAPI-Header und OpenHarmony-Native-API-Header (`<hilog/log.h>`, `<napi/native_api.h>`, `<rawfile/...>` usw.)
- System-`.so`-Link-Stubs, `crt*.o`-Startobjekte und `libc++`

Nicht enthalten: DevEco Studio, ArkTS/ETS-Compiler, Previewer, `hdc` oder Werkzeuge zum Paketieren und Signieren von `.hap`/`.har`/`.app`.

## 🦀 Bibliothek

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

## ⚖️ Lizenz & Rechtliches

Das _Tool_ `xohos` ist wahlweise unter [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xohos/LICENSE-APACHE) oder [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xohos/LICENSE-MIT) dual-lizenziert.

`xohos` hostet, spiegelt oder verbreitet **keine** OpenHarmony-SDK/NDK-Dateien weiter. Jeder Rechner lädt offizielle öffentliche Releases direkt von Upstream herunter.
