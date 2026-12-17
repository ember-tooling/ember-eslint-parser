# ember-eslint-parser

This is the eslint parser for ember's gjs and gts files (using `<template>`), and also for Handlebars (`.hbs`) template files.

It is meant to be used with [eslint-plugin-ember](https://github.com/ember-cli/eslint-plugin-ember), which provides nice defaults for all the different file types in ember projects.

It's recommended to only use _overrides_ when defining your eslint config, so using this parser would look like this:
```js 
    {
      files: ['**/*.gjs'],
      parser: 'ember-eslint-parser',
      plugins: ['ember'],
      extends: [
        'eslint:recommended',
        'plugin:ember/recommended',
        'plugin:ember/recommended-gjs',
      ],
    },
    {
      files: ['**/*.gts'],
      parser: 'ember-eslint-parser',
      plugins: ['ember'],
      extends: [
        'eslint:recommended',
        'plugin:ember/recommended',
        'plugin:ember/recommended-gts',
      ],
    },
```

if we detect a typescript parser, it will also be used for all files, otherwise babel parser will be used.
If we cannot find a typescript parser when linting gts we throw an error. 

If you use type-aware rules, route `.js`/`.ts` through this parser too, as
`eslint-plugin-ember`'s configs do:

```js
    {
      files: ['**/*.{js,ts}'],
      parser: 'ember-eslint-parser',
      // ...
    },
```

`@typescript-eslint/parser` hands TypeScript the source as ESLint read it, so a
`.ts` file importing from a `.gts` gets an `error` type for that import. This
parser rewrites the specifier first.

## TypeScript 7.1 (experimental)

typescript-eslint 8.76.0 and newer can get type information from TypeScript 7.1, through its experimental project service.
With that backend on, this parser lints every file on TS 7.1, `.gts`/`.gjs` included.

1. Install TS 7.1.2 or newer as `@typescript/native`, keep TS 6.0 as `typescript`, and install [ember-content-mapper](https://github.com/NullVoxPopuli/ember-content-mapper):

   ```json
   {
     "devDependencies": {
       "@typescript/native": "npm:typescript@^7.1.2",
       "ember-content-mapper": "^0.7.0",
       "typescript": "~6.0.0"
     }
   }
   ```

   typescript-eslint needs both. It builds the syntax tree with `typescript`, which must be 6.0 for this backend, and it gets the types from `@typescript/native`.

2. List ember-content-mapper in the `tsconfig.json`. TS 7.1 reads `.gts`/`.gjs` files through it:

   ```json
   {
     "contentMappers": [{ "package": "ember-content-mapper" }]
   }
   ```

3. Turn the backend on in the ESLint config:

   ```js
   parserOptions: {
     projectService: {
       EXPERIMENTAL_backend: { type: 'tsgo', runExternalCode: true },
     },
   }
   ```

Without `EXPERIMENTAL_backend`, every file is linted on TS 6.

- `runExternalCode: true` is necessary. TS 7.1 runs the content mappers only with it, so the short form `EXPERIMENTAL_backend: 'tsgo'` cannot read `.gts`/`.gjs` files.
- The `TYPESCRIPT_ESLINT_EXPERIMENTAL_BACKEND` environment variable does not move the files of this parser to TS 7.1. They stay on TS 6. Use the config option.
- ember-content-mapper needs Node 22.21.1+ or 24.10.0+.
- `.gts`/`.gjs` files lint slower on TS 7.1 than on TS 6. In a test with 300 `.gts` files, the lint took about 3 times as long. typescript-eslint makes a new TS 7.1 snapshot for each `.gts`/`.gjs` file, because the text that TS 7.1 has for the file is the output of the content mapper, not the text that ESLint gives.
- A `.gts` file with a `.d.gts.ts` or `.gts.d.ts` file next to it gets a parse error. ember-content-mapper gives TS 7.1 the text of that file in place of the `.gts` file.

## Built-in template keywords

Ember 7.1 added built-in template keywords, such as `eq`, `and` and `on`, that `.gjs`/`.gts` templates can use without an import. The parser treats them as defined when the linted file resolves `ember-source` 7.1 or newer, so `no-undef` doesn't flag them. In a monorepo, each package uses its own `ember-source`.

If you lint without `ember-source` installed, for example in a project that runs inside a host app, set the version with the `emberSourceVersion` parser option. It takes precedence over the installed `ember-source`:

```js
// eslint.config.mjs
import emberParser from 'ember-eslint-parser';

export default [
  {
    files: ['**/*.{gjs,gts}'],
    languageOptions: {
      parser: emberParser,
      parserOptions: { emberSourceVersion: '7.1.0' },
    },
  },
];
```

## HBS (Handlebars) support

For `.hbs` template files, use the `ember-eslint-parser/hbs` parser. In ESLint's flat config format (ESLint 9+):

```js
// eslint.config.mjs
import hbsParser from 'ember-eslint-parser/hbs';

export default [
  {
    files: ['**/*.hbs'],
    languageOptions: {
      parser: hbsParser,
    },
  },
];
```

> **Note:** In `.hbs` files, all locals not defined in the template are assumed to be defined at runtime. This avoids false-positive `no-undef` errors for template identifiers. This is a known limitation of the classic HBS format — use `.gjs`/`.gts` for full static analysis.

## Support

eslint-plugin-ember is the primary consumer of this parser library, so SemVer _may_ not be respected for other consumers.
