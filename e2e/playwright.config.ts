import { defineConfig, devices } from '@playwright/test';
import { backendURL, healthPath } from './support/preview-servers';

const frontendURL = 'http://127.0.0.1:5173';
const backendEnvironment = '../e2e/.tmp/backend-venv';

export default defineConfig({
  testDir: './tests',
  workers: 1,
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL: frontendURL,
    headless: true,
    trace: 'on',
    screenshot: 'on',
    video: 'on',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: `(test -x node_modules/.bin/vite || npm ci) && npm run dev -- --host 127.0.0.1 --port ${new URL(frontendURL).port} --strictPort`,
      cwd: '../frontend',
      url: frontendURL,
      reuseExistingServer: false,
      timeout: 180000,
    },
    {
      command: `(test -f ${backendEnvironment}/.requirements-installed || (python3 -m venv ${backendEnvironment} && ${backendEnvironment}/bin/python -m pip install -r requirements.txt && touch ${backendEnvironment}/.requirements-installed)) && PYTHONDONTWRITEBYTECODE=1 ${backendEnvironment}/bin/python -m uvicorn api.main:app --host 127.0.0.1 --port ${new URL(backendURL).port}`,
      cwd: '../backend',
      url: `${backendURL}${healthPath}`,
      reuseExistingServer: false,
      timeout: 180000,
    },
  ],
});
