---
title: "xllvm"
description: "Gestor portable de toolchains LLVM multiobjetivo (clang + lld + binutils)."
editUrl: "https://github.com/cross-toolchains/xcompiler/edit/main/crates/xllvm/README.md"
---

> **Fuente:** [`cross-toolchains/xcompiler/crates/xllvm/README.md`](https://github.com/cross-toolchains/xcompiler/blob/main/crates/xcompiler/README.md)
**Gestor portable de LLVM slim (`clang` + `lld` + binutils) para compilación cruzada sin Docker.**

Detecta automáticamente un LLVM del host funcional (omitiendo Apple Clang sin `lld`) o descarga compilaciones mínimas de LLVM con versión fijada desde [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim).

---

## 📦 Instalación

### Desde binario

```sh
cargo binstall xllvm
```

### Desde tarball

Descarga un archivo precompilado desde [Releases](https://github.com/cross-toolchains/xcompiler/releases), o extráelo directamente:

```sh
curl -fsSL https://github.com/cross-toolchains/xcompiler/releases/latest/download/xllvm-x86_64-unknown-linux-musl.tar.gz | tar -xz
```

### Desde el código fuente

```sh
cargo install xllvm --locked
cargo install xllvm
```

## 🚀 Uso

```sh
# Comprobar el estado del LLVM del host y del gestionado
xllvm doctor

# Instalar LLVM slim portable y añadir clang/lld al PATH
xllvm install 23.1.6
eval "$(xllvm env --managed)"

# Compilar un programa en C directamente
clang hello.c -o hello

# Combinar con xsysroot (p. ej. xlinux / xdroid / xmac) para compilación cruzada sin Docker
xlinux splat --target x86_64-unknown-linux-gnu --clang "$(xllvm path --managed)"
~/.cache/xlinux/splat/x86_64-unknown-linux-gnu.2.31/bin/x86_64-unknown-linux-gnu-clang hello.c -o hello_linux
```

## Orígenes upstream

| Origen (`--source`) | Hosts | Upstream |
| :--- | :--- | :--- |
| `slim` (por defecto) | Linux / macOS / Windows (`x86_64` y `aarch64`) | [`cross-toolchains/llvm-slim`](https://github.com/cross-toolchains/llvm-slim/releases) |
| `kernel-org` | Linux (`x86_64` y `aarch64`) | [`kernel.org/pub/tools/llvm`](https://www.kernel.org/pub/tools/llvm/) |

## 🦀 Biblioteca

```sh
cargo add xllvm --no-default-features
```

```toml
[dependencies]
xllvm = { version = "0.1", default-features = false }
```

```rust
use xllvm::InstallOptions;

let tc = xllvm::install_llvm(&InstallOptions::default())?;
println!("clang: {}", tc.clang.display());
```

## Licencia

Con licencia dual bajo `MIT OR Apache-2.0`.
