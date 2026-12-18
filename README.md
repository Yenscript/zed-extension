# Yenscript for Zed

Tree-sitter syntax highlighting for the Yenscript language (`.ys`) and package
manifests (`.ysp`).

This extension is grammar-only: it provides syntax highlighting and bracket
matching, without a language server.

## What is included

- `extension.toml` — Zed extension manifest and grammar registration.
- `languages/yenscript/config.toml` — language metadata and file suffixes.
- `languages/yenscript/highlights.scm` — syntax highlighting queries.
- `languages/yenscript/brackets.scm` — bracket matching queries.
- `grammar.js` — Tree-sitter grammar.
- `src/parser.c` — generated parser checked in for Zed builds.
- `queries/highlights.scm` — highlighting queries for generic Tree-sitter use.

## Install for development

In Zed, run the `zed: install dev extension` command and select this repository.

The grammar is hosted in this repository and referenced by `rev` in
`extension.toml`. After changing `grammar.js`, regenerate and commit the parser:

```sh
npm install
npm run generate
```

The generated files live in `src/`. The `rev` in `extension.toml` must point to a
commit that contains the generated grammar files.

## Highlighted syntax

Keywords, identifiers, type names, function and method names, properties,
comments, strings (including interpolated strings), numbers, booleans, null,
operators, punctuation, package names/aliases, annotations and host bindings.
