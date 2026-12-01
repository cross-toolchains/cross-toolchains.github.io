---
title: "xlinux"
description: "Compilación cruzada hacia Linux (glibc y musl) con versiones fijadas de glibc desde cualquier lugar."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xlinux/README.md"
---

> **Fuente:** [`cross-toolchains/xsysroot/crates/xlinux/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xlinux/README.md)
**Compilación cruzada hacia Linux (`glibc` y `musl`) desde cualquier lugar.**

CLI en Rust puro que descarga y despliega sysroots mínimos de Linux `glibc` (Debian) y `musl` (Alpine) con versión fijada para LLVM `clang` + `lld` —
sin Docker, sin Zig, sin toolchains cruzados pesados de GCC y sin redistribuir nada.

```console
$ xlinux splat --target x86_64-unknown-linux-gnu.2.31
  Index   [ 4s] █████████████████████████████████  10.58 MiB/ 10.58 MiB  📥  downloaded
  Sysroot [ 1s] █████████████████████████████████  61.50 MiB/ 61.50 MiB  📦    splatted

$ ~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang -o hello hello.c
$ file hello
hello: ELF 64-bit LSB pie executable, x86-64, version 1 (SYSV), dynamically linked, interpreter /lib64/ld-linux-x86-64.so.2, for GNU/Linux 3.2.0
```

_Un sysroot completo y enlazable de Linux `glibc 2.31` en segundos — descargando solo **~11 MiB** de paquetes `.deb` (~9 MiB para Alpine `musl`)._

---

Apuntar a líneas base antiguas de `glibc` (como `2.28` o `2.31`) o a `musl` desde macOS, Windows o un host Linux más moderno requería tradicionalmente contenedores Docker o toolchains cruzados de GCC de varios cientos de MiB. **xlinux** descarga únicamente las cabeceras mínimas de C, cabeceras UAPI del kernel, objetos CRT, `libgcc`/`libstdc++` y bibliotecas `.so` versionadas directamente desde los espejos oficiales de Debian y Alpine, desempaqueta `.deb` (`ar` -> `data.tar.{xz,gz}`) y `.apk` (`tar.gz`) completamente en proceso, reescribe automáticamente los scripts de enlazador GNU y enlaces simbólicos absolutos en rutas relativas portables, y genera wrappers listos para usar de `clang` / `clang++`.

| línea base de destino | origen upstream | descarga de paquetes | sysroot desempaquetado |
| :--- | :--- | :---: | :---: |
| `x86_64` / `aarch64` `musl` | Alpine `v3.21` (`.apk`) | **~ 9.1 MiB** | **~ 41.5 MiB** |
| `x86_64` / `aarch64` `glibc 2.31` | Debian 11 Bullseye (`.deb`) | **~ 11.0 MiB** | **~ 61.5 MiB** |
| `x86_64` / `aarch64` `glibc 2.36` | Debian 12 Bookworm (`.deb`) | ~ 12 MiB | ~ 65 MiB |
| `x86_64` / `aarch64` `glibc 2.28` | Debian 10 Buster (`.deb`) | ~ 11 MiB | ~ 60 MiB |

## 📦 Instalación

### Desde binario

```sh
cargo binstall xlinux
```

### Desde tarball

Descarga un archivo precompilado desde [Releases](https://github.com/cross-toolchains/xsysroot/releases):

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xlinux-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Desde el código fuente

```sh
cargo install xlinux --locked
cargo install xlinux
```

`xlinux` es un binario único autocontenido (Rust puro con `ureq`, `flate2` y `lzma-rs` — no requiere binarios externos de `dpkg`, `ar`, `tar`, `xz` ni `curl`). Para realizar compilación cruzada con los wrappers generados, solo necesitas LLVM `clang` y `lld` (`ld.lld`) en tu `PATH`.

## 🚀 Uso

```sh
# Desplegar sysroot x86_64 Linux glibc 2.31 (por defecto)
xlinux splat --target x86_64-unknown-linux-gnu.2.31

# Desplegar sysroot aarch64 Linux glibc 2.28
xlinux splat --target aarch64-unknown-linux-gnu --glibc 2.28

# Desplegar sysroot aarch64 Alpine musl
xlinux splat --target aarch64-unknown-linux-musl

# Especificar un binario explícito de LLVM clang (recomendado en macOS para evitar Apple Clang sin lld)
xlinux splat --target x86_64-unknown-linux-gnu.2.31 --clang /opt/homebrew/opt/llvm/bin/clang

# Listar los destinos compatibles y las líneas base de glibc/musl
xlinux list
```

### Opciones (`xlinux splat`)

| flag | descripción | valor por defecto |
| :--- | :--- | :--- |
| `-t, --target <TRIPLE>` | Tripleta de destino de Linux (admite el sufijo `.2.XX` de glibc) | `x86_64-unknown-linux-gnu` |
| `--glibc <VERSION>` | Línea base de versión de glibc (`2.28`, `2.31`, `2.36`) para `*-linux-gnu` | `2.31` |
| `--output <DIR>` | Directorio de destino para `sysroot/` y los wrappers en `bin/` | `<cache-dir>/splat/<target>` |
| `--cache-dir <DIR>` | Directorio raíz de caché (los paquetes descargados van a `<cache-dir>/dl`) | `~/.cache/xlinux` |
| `--clang <PATH>` | Binario explícito de LLVM `clang` para respaldar los wrappers generados | autodescubierto |
| `-v, --verbose` | Imprimir las rutas resueltas de `sysroot/` y `bin/` tras desplegar | `false` |

### Estructura de salida

```text
~/.cache/xlinux/
├── dl/
│   ├── debian-2.31-amd64/*.deb                  # paquetes de Debian en caché
│   └── alpine-aarch64/*.apk                     # paquetes de Alpine en caché
└── splat/
    └── x86_64-unknown-linux-gnu.2.31/
        ├── sysroot/                             # sysroot portable (enlaces simbólicos y linker scripts relativos)
        │   ├── lib/x86_64-linux-gnu/
        │   └── usr/{include,lib}/
        └── bin/
            ├── x86_64-unknown-linux-gnu-clang
            └── x86_64-unknown-linux-gnu-clang++
```

## 🛠 Compilación cruzada

### C / C++ (shell, Make, Ninja)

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

O mediante [`xforge`](https://crates.io/crates/xforge):

```sh
xforge build --target x86_64-unknown-linux-gnu --sysroot ~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/sysroot --release
```

## ⚙️ Cómo funciona

```text
Debian mirror ──► Packages.gz ──► libc6 / libc6-dev / linux-libc-dev / libgcc / libstdc++ (.deb)
                                       │  ar -> data.tar.{xz,gz} (Rust puro)
                                       ▼  reescribe linker scripts /lib/* y enlaces simbólicos absolutos
                                  splat/<target>/sysroot/ + bin/*-clang

Alpine mirror ──► APKINDEX.tar.gz ──► musl / musl-dev / linux-headers / libgcc / libstdc++ (.apk)
                                       │  gzip multimiembro -> tar (Rust puro)
                                       ▼
                                  splat/<target>/sysroot/ + bin/*-clang
```

## 📚 Qué hay en el sysroot (y qué no)

El `sysroot/` extraído contiene cabeceras C/POSIX/C++, cabeceras UAPI del kernel de Linux, objetos de arranque CRT (`crt1.o`, `Scrt1.o`, `crti.o`, `crtn.o`, `crtbegin*.o`) y bibliotecas `glibc` o `musl` + `libstdc++` con versión fijada — todo lo que LLVM `clang` + `ld.lld` necesita para compilar de forma cruzada y enlazar binarios ELF de Linux y bibliotecas compartidas `.so`.

No incluido: compiladores del host (`gcc`), demonios del sistema, gestores de paquetes o bibliotecas de escritorio de terceros (GTK, X11, Wayland, OpenSSL).

## 🦀 Biblioteca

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

## ⚖️ Licencia y aspectos legales

La _herramienta_ `xlinux` tiene licencia dual bajo [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xlinux/LICENSE-APACHE) o [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xlinux/LICENSE-MIT), a tu elección.

`xlinux` **no** aloja, replica ni redistribuye archivos de distribuciones de terceros. Cada máquina descarga paquetes oficiales directamente desde los espejos upstream de Debian y Alpine.
