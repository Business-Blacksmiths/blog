# Blog: Jekyll on GitHub Pages (exception to the GCP rule, by choice).

default:
    @just --list

# Install Ruby gems, npm deps and the Playwright browser.
setup:
    bundle install
    npm install
    npx playwright install chromium

# Serve the blog at http://localhost:4000/blog/ with live reload.
dev:
    bundle exec jekyll serve --livereload

# Playwright against a local Jekyll server (started automatically).
test:
    npx playwright test
