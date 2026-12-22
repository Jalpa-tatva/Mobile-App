const removeConsolePlugin = function ({ types: t }) {
  return {
    name: 'transform-remove-console',
    visitor: {
      CallExpression(path) {
        const callee = path.get('callee');
        if (
          callee.isMemberExpression() &&
          callee.get('object').isIdentifier({ name: 'console' })
        ) {
          if (path.parentPath.isExpressionStatement()) {
            path.parentPath.remove();
          } else {
            path.replaceWith(t.unaryExpression('void', t.numericLiteral(0)));
          }
        }
      },
    },
  };
};

module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: ['react-native-worklets/plugin'],
  env: {
    production: {
      plugins: ['transform-remove-debugger', removeConsolePlugin],
    },
  },
};
