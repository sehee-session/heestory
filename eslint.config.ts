import js from '@eslint/js';
import pluginReact from 'eslint-plugin-react';
import { version as reactVersion } from 'react';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  // 빌드 결과물, 자동 생성 타입, Claude worktree는 검사하지 않는다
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
    // eslint-plugin-react의 'detect'는 ESLint 10에서 깨져서 설치된 React 버전을 직접 넘긴다
    settings: { react: { version: reactVersion } },
    rules: {
      'react/react-in-jsx-scope': 'off',
      // 일부러 쓰지 않는 값은 _로 시작하는 이름으로 표시한다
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
]);
