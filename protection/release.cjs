const { execSync } = require('node:child_process')
execSync("next build", {
  stdio: 'inherit', env: { ...process.env, BLA_RELEASE: '1' }
})
