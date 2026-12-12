import js from '@eslint/js';
import pluginReact from 'eslint-plugin-react';
import { version as reactVersion } from 'react';
import type { Linter } from 'eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const sharedBarrelOnly = {
  group: ['~/shared/*/*'],
  message:
    'shared는 세그먼트 배럴(~/shared/lib 등)로만 import한다. 테스트의 vi.mock만 파일 경로를 쓴다.',
};

const noPageSlices = {
  group: ['~/pages', '~/pages/*', '../../*'],
  message: '페이지 슬라이스끼리 import하지 않는다.',
};

const restrictImports = (
  ...patterns: { group: string[]; message: string }[]
): Linter.RulesRecord => ({
  'no-restricted-imports': ['error', { patterns }],
});

const lowerLayerConfigs = Object.entries({
  shared: ['entities', 'features', 'widgets', 'pages'],
  entities: ['entities', 'features', 'widgets', 'pages'],
  features: ['features', 'widgets', 'pages'],
  widgets: ['widgets', 'pages'],
}).flatMap(([layer, forbidden]) => {
  const layerDirection = [
    {
      group: forbidden.flatMap((name) => [`~/${name}`, `~/${name}/*`]),
      message: `${layer}에서는 ${forbidden.join(', ')}를 import하지 않는다.`,
    },
    {
      group: ['../../*'],
      message: '상대 경로로 슬라이스 밖을 import하지 않는다.',
    },
  ];

  return [
    {
      files: [`src/${layer}/**/*.{ts,tsx}`],
      ignores: ['**/*.test.{ts,tsx}'],
      rules: restrictImports(
        sharedBarrelOnly,
        ...layerDirection,
        {
          group: ['~/root', '**/root'],
          message: '아래 레이어는 앱 레이어(root)를 import하지 않는다.',
        },
        {
          group: ['~/server', '~/server/*', '**/*.server'],
          message:
            '서버 코드는 브라우저 번들에 실리므로 FSD 레이어에서 import하지 않는다.',
        },
      ),
    },
    {
      files: [`src/${layer}/**/*.test.{ts,tsx}`],
      rules: restrictImports(...layerDirection),
    },
  ];
});

export default defineConfig([
  globalIgnores([
    'build/',
    'coverage/',
    '.react-router/',
    '.wrangler/',
    '.claude/',
    'worker-configuration.d.ts',
  ]),
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    plugins: { js },
    extends: ['js/recommended'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  tseslint.configs.recommended,
  pluginReact.configs.flat.recommended,
  {
    settings: { react: { version: reactVersion } },
    rules: {
      'react/react-in-jsx-scope': 'off',
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-duplicate-imports': ['error', { allowSeparateTypeImports: true }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}', 'src/shared/config/**'],
    rules: restrictImports(sharedBarrelOnly),
  },
  ...lowerLayerConfigs,
  {
    files: ['src/pages/*/**/*.{ts,tsx}'],
    rules: restrictImports(sharedBarrelOnly, noPageSlices),
  },
  {
    files: ['src/pages/*/**/*.test.{ts,tsx}'],
    rules: restrictImports(noPageSlices),
  },
]);
