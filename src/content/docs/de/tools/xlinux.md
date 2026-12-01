---
title: "xlinux"
description: "Cross-Kompilierung für Linux (glibc & musl) mit festgelegten glibc-Versionen von überall aus."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xlinux/README.md"
---

> **Quelle:** [`cross-toolchains/xsysroot/crates/xlinux/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xlinux/README.md)
**Cross-Kompilierung für Linux (`glibc` & `musl`) von überall aus.**

Reine Rust-CLI, die minimale, versionsfixierte Linux-Sysroots für `glibc` (Debian) und `musl` (Alpine) für LLVM `clang` + `lld` herunterlädt und entpackt (`splat`) —
ohne Docker, ohne Zig, ohne schwere GCC-Cross-Toolchains und ohne Weiterverbreitung fremder Pakete.

```console
$ xlinux splat --target x86_64-unknown-linux-gnu.2.31
  Index   [ 4s] █████████████████████████████████  10.58 MiB/ 10.58 MiB  📥  downloaded
  Sysroot [ 1s] █████████████████████████████████  61.50 MiB/ 61.50 MiB  📦    splatted

$ ~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang -o hello hello.c
$ file hello
hello: ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, for GNU/Linux 3.2.0
```

_Ein vollständiges, linkfähiges Linux-`glibc 2.31`-Sysroot in Sekunden — bei nur **~11 MiB** Download an `.deb`-Paketen (~9 MiB für Alpine `musl`)._

---

Das Anvisieren älterer `glibc`-Baselines (wie `2.28` oder `2.31`) oder von `musl` von macOS, Windows oder einem neueren Linux-Host aus erforderte bisher Docker-Container oder mehrere hundert MiB große GCC-Cross-Toolchains. **xlinux** lädt ausschließlich die minimalen C-Header, Kernel-UAPI-Header, CRT-Objekte, `libgcc`/`libstdc++` und versionierten `.so`-Bibliotheken direkt von offiziellen Debian- und Alpine-Mirrors herunter, entpackt `.deb` (`ar` -> `data.tar.{xz,gz}`) und `.apk` (`tar.gz`) vollständig im eigenen Prozess, schreibt absolute GNU-Linker-Skripte und Symlinks automatisch in portierbare relative Pfade um und erzeugt sofort einsatzbereite `clang`- / `clang++`-Wrapper.

| Target-Baseline | Upstream-Quelle | Paket-Download | Entpacktes Sysroot |
| :--- | :--- | :---: | :---: |
| `x86_64` / `aarch64` `musl` | Alpine `v3.21` (`.apk`) | **~ 9.1 MiB** | **~ 41.5 MiB** |
| `x86_64` / `aarch64` `glibc 2.31` | Debian 11 Bullseye (`.deb`) | **~ 11.0 MiB** | **~ 61.5 MiB** |
| `x86_64` / `aarch64` `glibc 2.36` | Debian 12 Bookworm (`.deb`) | ~ 12 MiB | ~ 65 MiB |
| `x86_64` / `aarch64` `glibc 2.28` | Debian 10 Buster (`.deb`) | ~ 11 MiB | ~ 60 MiB |

## 📦 Installation

### Aus dem Binary

```sh
cargo binstall xlinux
```

### Aus dem Tarball

Laden Sie ein vorgefertigtes Archiv von [Releases](https://github.com/cross-toolchains/xsysroot/releases) herunter:

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xlinux-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Aus dem Quellcode

```sh
cargo install xlinux --locked
cargo install xlinux
```

`xlinux` ist ein eigenständiges Einzel-Binary (reines Rust mit `ureq`, `flate2` und `lzma-rs` — keine `dpkg`-, `ar`-, `tar`-, `xz`- oder `curl`-Binaries erforderlich). Für die Cross-Kompilierung mit den generierten Wrappern benötigen Sie lediglich LLVM `clang` und `lld` (`ld.lld`) in Ihrem `PATH`.

## 🚀 Verwendung

```sh
# x86_64 Linux glibc 2.31 Sysroot entpacken (Standard)
xlinux splat --target x86_64-unknown-linux-gnu.2.31

# aarch64 Linux glibc 2.28 Sysroot entpacken
xlinux splat --target aarch64-unknown-linux-gnu --glibc 2.28

# aarch64 Alpine musl Sysroot entpacken
xlinux splat --target aarch64-unknown-linux-musl

# Explizites LLVM clang-Binary angeben (unter macOS empfohlen, um Apple Clang ohne lld zu vermeiden)
xlinux splat --target x86_64-unknown-linux-gnu.2.31 --clang /opt/homebrew/opt/llvm/bin/clang

# Unterstützte Targets und glibc/musl-Baselines auflisten
xlinux list
```

### Optionen (`xlinux splat`)

| Flag | Beschreibung | Standard |
| :--- | :--- | :--- |
| `-t, --target <TRIPLE>` | Linux-Target-Triple (unterstützt `.2.XX` glibc-Suffix) | `x86_64-unknown-linux-gnu` |
| `--glibc <VERSION>` | glibc-Versions-Baseline (`2.28`, `2.31`, `2.36`) für `*-linux-gnu` | `2.31` |
| `--output <DIR>` | Zielverzeichnis für `sysroot/` und `bin/`-Wrapper | `<cache-dir>/splat/<target>` |
| `--cache-dir <DIR>` | Cache-Stammverzeichnis (heruntergeladene Pakete landen in `<cache-dir>/dl`) | `~/.cache/xlinux` |
| `--clang <PATH>` | Explizites LLVM `clang`-Binary für die generierten Wrapper | automatisch erkannt |
| `-v, --verbose` | Aufgelöste `sysroot/`- und `bin/`-Pfade nach dem Entpacken ausgeben | `false` |

### Ausgabestruktur

```text
~/.cache/xlinux/
├── dl/
│   ├── debian-2.31-amd64/*.deb                  # zwischengespeicherte Debian-Pakete
│   └── alpine-aarch64/*.apk                     # zwischengespeicherte Alpine-Pakete
└── splat/
    └── x86_64-unknown-linux-gnu.2.31/
        ├── sysroot/                             # portables Sysroot (relative Symlinks & Linker-Skripte)
        │   ├── lib/x86_64-linux-gnu/
        │   └── usr/{include,lib}/
        └── bin/
            ├── x86_64-unknown-linux-gnu-clang
            └── x86_64-unknown-linux-gnu-clang++
```

## 🛠 Cross-Kompilierung

### C / C++ (Shell, Make, Ninja)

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

Oder über [`xforge`](https://crates.io/crates/xforge):

```sh
xforge build --target x86_64-unknown-linux-gnu --sysroot ~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/sysroot --release
```

## ⚙️ Funktionsweise

```text
Debian mirror ──► Packages.gz ──► libc6 / libc6-dev / linux-libc-dev / libgcc / libstdc++ (.deb)
                                       │  ar -> data.tar.{xz,gz} (reines Rust)
                                       ▼  /lib/*-Linker-Skripte & absolute Symlinks umschreiben
                                  splat/<target>/sysroot/ + bin/*-clang

Alpine mirror ──► APKINDEX.tar.gz ──► musl / musl-dev / linux-headers / libgcc / libstdc++ (.apk)
                                       │  Multi-Member-gzip -> tar (reines Rust)
                                       ▼
                                  splat/<target>/sysroot/ + bin/*-clang
```

## 📚 Was im Sysroot enthalten ist (und was nicht)

Das extrahierte `sysroot/` enthält C-/POSIX-/C++-Header, Linux-Kernel-UAPI-Header, CRT-Startobjekte (`crt1.o`, `Scrt1.o`, `crti.o`, `crtn.o`, `crtbegin*.o`) sowie versionsfixierte `glibc`- oder `musl`- + `libstdc++`-Bibliotheken — alles, was LLVM `clang` + `ld.lld` benötigt, um Linux-ELF-Binaries und `.so`-Shared-Libraries zu cross-kompilieren und zu linken.

Nicht enthalten: Host-Compiler (`gcc`), System-Daemons, Paketmanager oder Desktop-Bibliotheken von Drittanbietern (GTK, X11, Wayland, OpenSSL).

## 🦀 Bibliothek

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

## ⚖️ Lizenz & Rechtliches

Das _Tool_ `xlinux` ist wahlweise unter [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xlinux/LICENSE-APACHE) oder [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xlinux/LICENSE-MIT) dual-lizenziert.

`xlinux` hostet, spiegelt oder verbreitet **keine** Distributionsarchive von Drittanbietern weiter. Jeder Rechner lädt offizielle Pakete direkt von den Upstream-Mirrors von Debian und Alpine herunter.
