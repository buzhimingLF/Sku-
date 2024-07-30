/* eslint-env node */
module.exports = {
  root: true,
  'extends': [
    'plugin:vue/vue3-essential',
    'eslint:recommended'
  ],
  rules: {
    'vue/multi-word-component-names': 'off', // 禁用文件名检测
  },
  parserOptions: {
    ecmaVersion: 'latest'
  }
}
