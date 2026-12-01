const expo = require('eslint-config-expo/flat');
module.exports = [...expo, { ignores: ['src/api/generated.ts', 'dist/**', '.expo/**'] }];
