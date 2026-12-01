---
title: "xohos"
description: "Descargador de sysroot del NDK de OpenHarmony y wrapper de Clang para objetivos Tier-2 de Rust."
editUrl: "https://github.com/cross-toolchains/xsysroot/edit/main/crates/xohos/README.md"
---

> **Fuente:** [`cross-toolchains/xsysroot/crates/xohos/README.md`](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xohos/README.md)
**Compilación cruzada hacia OpenHarmony / HarmonyOS desde cualquier lugar.**

CLI en Rust puro que transmite en streaming solo `native-*.zip` desde los lanzamientos públicos oficiales del SDK de OpenHarmony, extrae `sysroot/` en proceso y genera wrappers de LLVM `clang` —
sin DevEco Studio, sin necesidad de `tar`/`unzip` y sin redistribuir nada.

```console
$ xohos splat
  Sysroot [ 0s] █████████████████████████████████  50.33 MiB/ 50.33 MiB  📦    splatted

$ ~/.cache/xohos/splat/bin/aarch64-unknown-linux-ohos-clang -o hello hello.c
$ file hello
hello: ELF 64-bit LSB pie executable, ARM aarch64, dynamically linked, interpreter /lib/ld-musl-aarch64.so.1
```

---

**xohos** traslada el modelo de [xwin](https://github.com/Jake-Shadle/xwin) / [xmac](https://crates.io/crates/xmac) / [xdroid](https://crates.io/crates/xdroid) a OpenHarmony (`*-unknown-linux-ohos`). En lugar de descargar y desempaquetar paquetes completos del SDK de varios GiB (DevEco Studio, ETS, JS, Previewer), `xohos` transmite en streaming el lanzamiento oficial `.tar.gz` de OpenHarmony, extrae únicamente `native-*.zip` (deteniendo el flujo HTTP en cuanto se ha leído), desempaqueta `native/sysroot/` en proceso y genera wrappers listos para usar de `clang` / `clang++` para `aarch64`, `armv7` y `x86_64`.

## 📦 Instalación

### Desde binario

```sh
cargo binstall xohos
```

### Desde tarball

Descarga un archivo precompilado desde [Releases](https://github.com/cross-toolchains/xsysroot/releases):

```sh
curl -fsSL https://github.com/cross-toolchains/xsysroot/releases/latest/download/xohos-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Desde el código fuente

```sh
cargo install xohos --locked
cargo install xohos
```

`xohos` es un binario único autocontenido (Rust puro con `ureq`, `flate2` y `zip` — no requiere `curl`, `tar` ni `unzip`). Para realizar compilación cruzada con los wrappers generados, solo necesitas LLVM `clang` y `lld` en tu `PATH`.

## 🚀 Uso

```sh
# Descargar y desplegar el sysroot de OpenHarmony 6.1-Release en ~/.cache/xohos/splat
xohos splat

# Fijar una versión específica de OpenHarmony y un directorio de salida personalizado
xohos splat --version 6.0-Release --output /opt/ohos-sysroot

# Sin conexión: extraer desde un native-*.zip o ohos-sdk-*.tar.gz local
xohos splat --from /path/to/native-linux-x64-6.1-Release.zip

# Pre-descargar solo native-*.zip en ~/.cache/xohos/dl
xohos download

# Listar las URLs conocidas de lanzamientos públicos del SDK de OpenHarmony
xohos list
```

### Opciones (`xohos splat`)

| flag | descripción | valor por defecto |
| :--- | :--- | :--- |
| `--version <TAG>` | Etiqueta de lanzamiento de OpenHarmony | `6.1-Release` |
| `--from <PATH>` | Archivo local `native-*.zip` o `ohos-sdk-*.tar.gz` (omite la descarga) | descargar desde el espejo oficial |
| `--output <DIR>` | Directorio de destino para `sysroot/` y los wrappers en `bin/` | `<cache-dir>/splat` |
| `--cache-dir <DIR>` | Directorio raíz de caché (`native-*.zip` en caché va a `<cache-dir>/dl`) | `~/.cache/xohos` |
| `--clang <PATH>` | Binario explícito de LLVM `clang` para respaldar los wrappers generados | autodescubierto |
| `-v, --verbose` | Imprimir las rutas resueltas de `sysroot/` y `bin/` tras desplegar | `false` |

### Estructura de salida

```text
~/.cache/xohos/
├── dl/
│   └── ohos-native-6.1-Release.zip              # archivo del SDK nativo en caché
└── splat/                                       # directorio --output por defecto
    ├── sysroot/
    │   └── usr/
    │       ├── include/                         # cabeceras musl C, POSIX, OpenHarmony y C++
    │       └── lib/
    │           ├── aarch64-linux-ohos/          # stubs .so, crt*.o, libc++
    │           ├── arm-linux-ohos/
    │           └── x86_64-linux-ohos/
    └── bin/
        ├── aarch64-unknown-linux-ohos-clang     # wrappers clang/clang++ para las 3 ABIs
        ├── aarch64-unknown-linux-ohos-clang++
        ├── armv7-unknown-linux-ohos-clang
        ├── armv7-unknown-linux-ohos-clang++
        ├── x86_64-unknown-linux-ohos-clang
        └── x86_64-unknown-linux-ohos-clang++
```

## 🛠 Compilación cruzada

### C / C++ (shell, Make, Ninja)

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

## ⚙️ Cómo funciona

```text
repo.huaweicloud.com ──► stream de ohos-sdk-mac-public.tar.gz
                            │  gzip en línea + escaneo tar POSIX
                            ▼  detener flujo inmediatamente tras native-*.zip
                         dl/ohos-native-<ver>.zip
                            │  extracción zip en proceso (filtro: */sysroot/*)
                            ▼
                         splat/sysroot/ + bin/*-clang
```

Dado que `native/sysroot/` contiene únicamente cabeceras de la arquitectura de destino y stubs `.so`, es 100% independiente del host — transmitir en streaming el archivo público del SDK de macOS (más pequeño) y abortar la descarga en cuanto se extrae `native-*.zip` evita descargar gigabytes de herramientas no relacionadas de JS/ETS/Previewer.

## 📚 Qué hay en el sysroot (y qué no)

El `sysroot/` extraído contiene todo lo necesario para compilar y enlazar ejecutables ELF nativos de OpenHarmony y bibliotecas N-API `.so` para `aarch64-unknown-linux-ohos`, `armv7-unknown-linux-ohos` y `x86_64-unknown-linux-ohos`:
- Cabeceras musl C/POSIX, cabeceras UAPI de Linux y cabeceras de la API nativa de OpenHarmony (`<hilog/log.h>`, `<napi/native_api.h>`, `<rawfile/...>`, etc.)
- Stubs de enlace `.so` del sistema, objetos de arranque `crt*.o` y `libc++`

No incluido: DevEco Studio, compilador ArkTS/ETS, Previewer, `hdc` ni herramientas de empaquetado y firma `.hap`/`.har`/`.app`.

## 🦀 Biblioteca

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

## ⚖️ Licencia y aspectos legales

La _herramienta_ `xohos` tiene licencia dual bajo [Apache-2.0](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xohos/LICENSE-APACHE) o [MIT](https://github.com/cross-toolchains/xsysroot/blob/main/crates/xohos/LICENSE-MIT), a tu elección.

`xohos` **no** aloja, replica ni redistribuye archivos del SDK/NDK de OpenHarmony. Cada máquina descarga los lanzamientos públicos oficiales directamente desde upstream.
