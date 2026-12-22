import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const SCREENSHOT_DIR = path.join(ROOT, 'docs', 'screenshots');
const VIDEO_DIR = path.join(ROOT, 'demo-video');
const URL = 'http://127.0.0.1:4175';

fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
fs.mkdirSync(VIDEO_DIR, { recursive: true });

async function waitForServer(url, timeoutMs = 20_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Preview server did not start at ${url}`);
}

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const isWin = process.platform === 'win32';
  const server = spawn(
    isWin ? 'cmd.exe' : 'npm',
    isWin ? ['/c', 'npm', 'run', 'preview'] : ['run', 'preview'],
    { cwd: ROOT, stdio: 'pipe' }
  );

  try {
    await waitForServer(URL);
    const browser = await chromium.launch({ headless: true });
    const tempVideoDir = path.join(VIDEO_DIR, '_tmp');
    fs.mkdirSync(tempVideoDir, { recursive: true });

    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: { dir: tempVideoDir, size: { width: 1280, height: 720 } },
    });
    const page = await context.newPage();

    await page.goto(URL);
    await pause(2200);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01-studio.png') });

    await page.getByTestId('preset-fatura-oto').click();
    await pause(900);
    await page.getByTestId('generate-btn').click();
    await pause(1800);

    await page.getByTestId('tab-files').click();
    await pause(1200);
    await page.getByTestId('file-db/schema.sql').click();
    await pause(1800);
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02-code-audit.png') });

    await page.getByTestId('tab-comparison').click();
    await pause(2200);

    await page.getByTestId('tab-audit').click();
    await pause(2200);

    const videoPath = await page.video()?.path();
    await context.close();
    await browser.close();

    if (videoPath && fs.existsSync(videoPath)) {
      const targetPath = path.join(VIDEO_DIR, 'codeclone-ai-demo.webm');
      fs.copyFileSync(videoPath, targetPath);
      fs.rmSync(tempVideoDir, { recursive: true, force: true });
      const stats = fs.statSync(targetPath);
      console.log(`Saved demo video: ${targetPath} (${(stats.size / 1024 / 1024).toFixed(2)} MB)`);
    }
  } finally {
    if (isWin && server.pid) {
      spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      server.kill('SIGTERM');
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
