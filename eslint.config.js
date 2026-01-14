const gtsConfigs = require('gts');

let customConfig = [];
let hasIgnoresFile = false;
try {
  require.resolve('./eslint.ignores.js');
  hasIgnoresFile = true;
} catch {
  // eslint.ignores.js doesn't exist
}

if (hasIgnoresFile) {
  const ignores = require('./eslint.ignores.js');
  customConfig = [{ignores}];
}

// Add custom rules on top of gts for Google style guide compliance
const customRules = {
  rules: {
    // Enforce max line length (Google style: 80 chars)
    'max-len': [
      'error',
      {
        code: 80,
        tabWidth: 2,
        ignoreUrls: true,
        ignoreStrings: false,
        ignoreTemplateLiterals: false,
        ignoreRegExpLiterals: false,
        ignoreComments: false,
      },
    ],
    // Discourage single-letter variable names except in loops
    'id-length': [
      'error',
      {
        min: 2,
        exceptions: [],
        properties: 'never',
      },
    ],
  },
};

module.exports = [...customConfig, ...gtsConfigs, customRules];
