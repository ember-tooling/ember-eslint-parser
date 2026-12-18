import emberParser from 'ember-eslint-parser';
import ts from 'typescript-eslint';

export default ts.config(
  {
    files: ['**/*.{ts,gts,gjs}'],
    extends: [ts.configs.recommendedTypeChecked],
    languageOptions: {
      parser: emberParser,
      parserOptions: {
        projectService: {
          // TS 7.1 runs the tsconfig's contentMappers only with runExternalCode.
          EXPERIMENTAL_backend: { type: 'tsgo', runExternalCode: true },
        },
        tsconfigRootDir: import.meta.dirname,
        // eslint-plugin-ember's gts config sets this.
        extraFileExtensions: ['.gts'],
      },
    },
  },
  {
    files: ['src-edge/satisfies.gts'],
    rules: {
      // Needs the TS node of the type arguments.
      '@typescript-eslint/no-unnecessary-type-arguments': 'error',
    },
  },
  {
    files: ['src-fixable/**'],
    rules: {
      'arrow-body-style': ['error', 'always'],
    },
  }
);
