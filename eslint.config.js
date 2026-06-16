import config from 'eslint-config-k8'
import globals from 'globals'

export default [
  { ignores: ['.prettierrc.cjs', 'public/', 'types/twin.d.ts'] },
  ...config,
  {
    files: ['scripts/**/*.js', '**/*.cjs'],
    languageOptions: {
      globals: globals.node,
    },
  },
]
