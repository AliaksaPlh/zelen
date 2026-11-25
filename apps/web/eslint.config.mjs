import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';

const noDirectFetch = {
  selector:
    'CallExpression[callee.name="fetch"], CallExpression[callee.object.name=/^(window|globalThis)$/][callee.property.name="fetch"]',
  message: 'Pages and UI do not call fetch directly. Requests go through api/.',
};

const noUseClient = {
  selector: 'ExpressionStatement[directive="use client"]',
  message:
    "'use client' belongs only in components with state, events, or browser APIs (components/, features/, stores/).",
};

const noCatalogJsonImport = {
  regex: '(?:^|/)catalog/data/products\\.json$',
  message:
    'Only server/ reads the catalog JSON. Everyone else calls catalog.service.',
};

const uiFiles = ['src/components/**/*.{ts,tsx}', 'src/features/**/*.{ts,tsx}'];

const pageFiles = [
  'src/app/page.tsx',
  'src/app/**/page.tsx',
  'src/app/layout.tsx',
  'src/app/**/layout.tsx',
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...tseslint.configs.strict,
  prettier,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
  {
    files: uiFiles,
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^(?:@/server|src/server|(?:\\.\\./)+server)(?:/.*)?$',
              message:
                'UI does not import server/. A page calls the domain service itself and passes data through props.',
            },
            noCatalogJsonImport,
          ],
        },
      ],
      'no-restricted-syntax': ['error', noDirectFetch],
    },
  },
  {
    files: ['src/app/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [noCatalogJsonImport] }],
      'no-restricted-syntax': ['error', noDirectFetch],
    },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}', 'src/stores/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { patterns: [noCatalogJsonImport] }],
    },
  },
  {
    files: ['src/api/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            noCatalogJsonImport,
            {
              regex: '^(?:@/server|src/server|(?:\\.\\./)+server)(?:/.*)?$',
              message:
                'api/ does not import server/. Route handlers call the domain service.',
            },
          ],
        },
      ],
    },
  },
  {
    files: pageFiles,
    rules: {
      'no-restricted-syntax': ['error', noDirectFetch, noUseClient],
    },
  },
  {
    files: [
      'src/server/**/*.{ts,tsx}',
      'src/shared/**/*.{ts,tsx}',
      'src/api/**/*.{ts,tsx}',
    ],
    rules: {
      'no-restricted-syntax': ['error', noUseClient],
    },
  },
]);

export default eslintConfig;
