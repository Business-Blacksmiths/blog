const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: 'tests',
  use: { baseURL: 'http://localhost:4000' },
  webServer: {
    command: 'bundle exec jekyll serve --port 4000',
    url: 'http://localhost:4000/blog/',
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
