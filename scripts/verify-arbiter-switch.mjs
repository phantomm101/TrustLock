// Live verification of the arbiter access flow using a mocked MetaMask
// provider (no real wallet needed). Requires the Vite dev server running on
// http://localhost:5173.
//
// Run: node scripts/verify-arbiter-switch.mjs
//
// Scenarios:
//   1. Fresh load never auto-connects; explicit connect prompts once; the 3h
//      session restores silently.
//   2. Non-arbiter sees disabled resolution controls, no "Sign in as arbiter"
//      entry point (removed for security), and cannot open the arbiter portal.
//   3. Simulated MetaMask switch to the arbiter account enables resolution.
//   4. The arbiter wallet can open the portal (system-wide admin stats).
//   5. Profile settings show Danger zone (Delete wallet data).
//   6. Switching to a wallet with no profile redirects to /connect.

import puppeteer from 'puppeteer-core';
import { Interface } from 'ethers';
import fs from 'node:fs';
import path from 'node:path';
import { existsSync } from 'node:fs';

const DEV_URL = process.env.DEV_URL || 'http://localhost:5173';
const USER_A = '0x1111111111111111111111111111111111111111'; // payer, non-arbiter
const ARBITER = '0x2222222222222222222222222222222222222222'; // designated arbiter
const PAYEE = '0x3333333333333333333333333333333333333333';
const USER_D = '0x4444444444444444444444444444444444444444'; // no profile

// ---- Encode contract read responses for the mock provider ----
const abi = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'ABI.json'), 'utf8'));
const iface = new Interface(abi);
const responses = {};
const encode = (fn, args, result) => {
  responses[iface.getFunction(fn).selector] = iface.encodeFunctionResult(fn, result);
};
encode('arbiter', [], [ARBITER]);
encode('nextAgreementId', [], [2n]);
// Agreement #1: RENTAL, payer=A, payee=PAYEE, 0.0001 ETH, DISPUTED, disputed=true
encode('agreements', [1n], [1n, 0, USER_A, PAYEE, 100000000000000n, 5, 1700000000n, 1700600000n, true]);
encode('rentalDetails', [1n], [50000000000000000n, 100000000000000n, `0x${'ab'.repeat(32)}`, `0x${'cd'.repeat(32)}`, 0]);

const profileSeed = {
  [USER_A.toLowerCase()]: { walletAddress: USER_A, username: 'alice', trustScore: 50, completedAgreements: 2, memberSince: Date.now() },
  [ARBITER.toLowerCase()]: { walletAddress: ARBITER, username: 'arbiter', trustScore: 100, completedAgreements: 4, memberSince: Date.now() },
};

// ---- Mock window.ethereum injected before any page script runs ----
const mockSrc = `(() => {
  const RESPONSES = ${JSON.stringify(responses)};
  // Persist the active account across navigations (sessionStorage survives
  // page.goto; evaluateOnNewDocument re-runs this mock on every load), so a full
  // page reload restores the session for whoever is currently selected.
  const ACCOUNTS = [sessionStorage.getItem('mock_active_account') || ${JSON.stringify([USER_A][0])}];
  let listeners = {};
  let requestAccountsCount = 0;
  let permissionRequestCount = 0;
  const emit = (event, ...args) => {
    if (event === 'accountsChanged' && Array.isArray(args[0]) && args[0].length) {
      sessionStorage.setItem('mock_active_account', args[0][0]);
      ACCOUNTS.length = 0;
      ACCOUNTS.push(...args[0]);
    }
    (listeners[event] || []).slice().forEach((cb) => cb(...args));
  };
  const request = async ({ method, params = [] }) => {
    switch (method) {
      case 'eth_requestAccounts':
        requestAccountsCount += 1;
        return ACCOUNTS;
      case 'eth_accounts':
        return ACCOUNTS;
      case 'eth_chainId':
        return '0xaa36a7';
      case 'net_version':
        return '11155111';
      case 'eth_getBalance':
        return '0xde0b6b3a7640000';
      case 'eth_blockNumber':
        return '0x1';
      case 'wallet_requestPermissions':
        permissionRequestCount += 1;
        return [{ eth_accounts: {} }];
      case 'eth_call': {
        const data = (params[0] && params[0].data) || '0x';
        const sel = data.slice(0, 10);
        if (Object.prototype.hasOwnProperty.call(RESPONSES, sel)) return RESPONSES[sel];
        throw new Error('mock: no response for ' + sel);
      }
      default:
        throw new Error('mock: unsupported method ' + method);
    }
  };
  const ethereum = {
    isMetaMask: true,
    request,
    send: (method, params) => request({ method, params }),
    on: (event, cb) => { (listeners[event] = listeners[event] || []).push(cb); },
    removeListener: (event, cb) => { listeners[event] = (listeners[event] || []).filter((c) => c !== cb); },
    _emit: emit,
    _requestAccountsCount: () => requestAccountsCount,
    _permissionRequestCount: () => permissionRequestCount,
  };
  window.ethereum = ethereum;
  window.__mockEthereum = ethereum;
})();`;

// ---- Helpers ----
let failures = 0;
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ' — ' + extra : ''}`);
  if (!ok) failures += 1;
};

const waitFor = async (page, fn, desc, timeout = 20000, ...args) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const val = await page.evaluate(fn, ...args);
    if (val) return val;
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Timeout waiting for: ' + desc);
};

const clickByText = (page, text) =>
  page.evaluate((t) => {
    const el = Array.from(document.querySelectorAll('button, a')).find((b) =>
      (b.innerText || '').trim().replace(/\s+/g, ' ').includes(t)
    );
    if (!el) return false;
    el.click();
    return true;
  }, text);

const bodyHas = (page, text) =>
  page.evaluate((t) => document.body.innerText.toLowerCase().includes(t.toLowerCase()), text);
const requestAccountsCalls = (page) => page.evaluate(() => window.__mockEthereum._requestAccountsCount());
const permissionRequests = (page) => page.evaluate(() => window.__mockEthereum._permissionRequestCount());
const btnState = (page, text) =>
  page.evaluate((t) => {
    const el = Array.from(document.querySelectorAll('button')).find((b) =>
      (b.innerText || '').trim().replace(/\s+/g, ' ').includes(t)
    );
    return el ? { exists: true, disabled: !!el.disabled } : { exists: false };
  }, text);

// ---- Chrome detection ----
const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  process.env.LOCALAPPDATA ? path.join(process.env.LOCALAPPDATA, 'Google/Chrome/Application/chrome.exe') : null,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);
const executablePath = candidates.find((c) => existsSync(c));
if (!executablePath) {
  console.error('FAIL  No Chrome/Edge executable found. Set CHROME_PATH.');
  process.exit(1);
}

const browser = await puppeteer.launch({ executablePath, headless: true, args: ['--no-sandbox', '--disable-gpu'] });
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 900 });

page.on('pageerror', (e) => console.log('  [pageerror]', e.message));
page.on('console', (m) => {
  if (m.type() === 'error') console.log('  [console.error]', m.text().slice(0, 200));
});

// Seed the mock provider + profiles before the app loads.
await page.evaluateOnNewDocument(mockSrc);
await page.evaluateOnNewDocument((seed) => {
  try {
    localStorage.setItem('trustlock_profiles_v1', JSON.stringify(seed));
  } catch (e) {
    /* ignore */
  }
}, profileSeed);

try {
  console.log('--- 1. No auto-connect without a valid session ---');
  await page.goto(`${DEV_URL}/dashboard`, { waitUntil: 'domcontentloaded' });
  await waitFor(page, () => location.pathname.startsWith('/connect'), 'unauthenticated /dashboard redirects to /connect');
  check('Fresh load does NOT auto-connect — /dashboard redirects to /connect', true);
  await waitFor(page, () => document.body.innerText.includes('Connect MetaMask'), 'connect card renders');
  check('Connect page shows the Connect MetaMask button', true);

  check('Explicit connect clicked (triggers eth_requestAccounts)', await clickByText(page, 'Connect MetaMask'));
  await waitFor(page, () => location.pathname.startsWith('/dashboard'), 'after connect, lands on /dashboard');
  check('Explicit connect signs in and lands on /dashboard', true);
  check(
    'MetaMask account-selection prompt requested exactly once (wallet_requestPermissions)',
    (await permissionRequests(page)) === 1
  );
  check('Classic eth_requestAccounts was NOT used', (await requestAccountsCalls(page)) === 0);

  console.log('--- 2. Session restores for 3 hours without prompting ---');
  await page.goto(`${DEV_URL}/dashboard`, { waitUntil: 'domcontentloaded' });
  await waitFor(page, () => location.pathname.startsWith('/dashboard'), 'session restored on refresh', 15000);
  check('Refresh within the 3h window stays logged in', true);
  check('Session restore used eth_accounts only (NO MetaMask account prompt)', (await permissionRequests(page)) === 0);
  check('No misleading "connected to Not connected" banner after restore', !(await bodyHas(page, 'You are connected to Not connected')));

  console.log('--- 3. Expired session requires reconnecting ---');
  await page.evaluate(() => {
    const key = 'trustlock_session_v1';
    const s = JSON.parse(localStorage.getItem(key));
    s.verifiedAt = Date.now() - 4 * 3600 * 1000;
    localStorage.setItem(key, JSON.stringify(s));
  });
  await page.goto(`${DEV_URL}/dashboard`, { waitUntil: 'domcontentloaded' });
  await waitFor(page, () => location.pathname.startsWith('/connect'), 'expired session redirects to /connect');
  check('After 3h the session expires — user must reconnect', true);
  await waitFor(page, () => document.body.innerText.includes('Connect MetaMask'), 'connect card renders after expiry');
  await clickByText(page, 'Connect MetaMask');
  await waitFor(page, () => location.pathname.startsWith('/dashboard'), 'reconnected for remaining checks');

  console.log('--- 4. Non-arbiter state on the dispute page (secured) ---');
  await page.goto(`${DEV_URL}/dispute/1`, { waitUntil: 'domcontentloaded' });
  await waitFor(page, () => !!document.querySelector('.resolution-card'), 'dispute page resolution card renders');
  check('Dispute page renders for agreement #1', true);
  check('Non-arbiter sees the warning note', await bodyHas(page, 'Only the designated arbiter wallet can execute the resolution.'));

  const exec = await btnState(page, 'Execute resolution on-chain');
  check('Execute button is disabled for non-arbiter', exec.exists && exec.disabled);
  check('NO "Sign in as arbiter" entry point on the dispute page', !(await bodyHas(page, 'Sign in as arbiter')));

  const splitOk = (await bodyHas(page, 'Payer refund')) && (await bodyHas(page, 'Payee payout'));
  check('Split stats (Payer refund / Payee payout) render', splitOk);
  if (!splitOk) {
    const dump = await page.evaluate(() => {
      const splits = document.querySelector('.resolution-splits');
      return {
        splitsExists: !!splits,
        splitsHtml: splits ? splits.innerHTML.slice(0, 300) : null,
        pageText: document.body.innerText.replace(/\n+/g, ' | ').slice(0, 2000),
      };
    });
    console.log('  [debug] splitsExists:', dump.splitsExists);
    console.log('  [debug] splitsHtml:', dump.splitsHtml);
    console.log('  [debug] pageText:', dump.pageText);
  }

  console.log('--- 5. Arbiter access is secured (no sign-in entry points) ---');
  await page.goto(`${DEV_URL}/arbiter`, { waitUntil: 'domcontentloaded' });
  await waitFor(page, () => document.body.innerText.includes('Arbiter access only'), 'access-denied state renders');
  check('Non-arbiter cannot open the arbiter portal', true);
  check('Portal has NO "Sign in as arbiter" button', !(await bodyHas(page, 'Sign in as arbiter')));

  console.log('--- 6. Switch to the arbiter account (accountsChanged) unlocks resolution ---');
  await page.goto(`${DEV_URL}/dispute/1`, { waitUntil: 'domcontentloaded' });
  await waitFor(page, () => !!document.querySelector('.resolution-card'), 'back on the dispute page');
  await page.evaluate((addr) => window.__mockEthereum._emit('accountsChanged', [addr]), ARBITER);
  const execText = 'Execute resolution on-chain';
  await waitFor(
    page,
    (t) => {
      const el = Array.from(document.querySelectorAll('button')).find((b) =>
        (b.innerText || '').trim().replace(/\s+/g, ' ').includes(t)
      );
      return el ? !el.disabled : false;
    },
    'execute button enables',
    8000,
    execText
  );
  check('Execute button is now ENABLED as the arbiter', true);
  check('Arbiter note flips to "Connected as the designated arbiter."', await bodyHas(page, 'Connected as the designated arbiter.'));

  console.log('--- 7. Arbiter portal opens for the arbiter wallet ---');
  await page.goto(`${DEV_URL}/arbiter`, { waitUntil: 'domcontentloaded' });
  await waitFor(page, () => document.body.innerText.includes('Total agreements'), 'portal renders for the arbiter');
  check('Arbiter sees the portal (system-wide admin stats)', true);
  check('Open disputes section lists the disputed agreement', await bodyHas(page, 'Open disputes (1)'));
  check('Arbiter status note confirms the connection', await bodyHas(page, 'Connected as the designated arbiter'));

  console.log('--- 8. Settings: switch wallet + danger zone ---');
  await page.evaluate((addr) => window.__mockEthereum._emit('accountsChanged', [addr]), USER_A);
  await page.goto(`${DEV_URL}/profile`, { waitUntil: 'domcontentloaded' });
  await waitFor(page, () => document.body.innerText.includes('Account settings'), 'profile page renders');
  check('"Switch wallet" option is GONE', !(await bodyHas(page, 'Switch wallet')));
  check('"Danger zone" section present', await bodyHas(page, 'Danger zone'));
  check('"Delete wallet data" button present', await bodyHas(page, 'Delete wallet data'));

  check('Delete opens the danger confirm modal', await clickByText(page, 'Delete wallet data'));
  await waitFor(page, () => !!document.querySelector('.modal'), 'confirm modal opens');
  check('Confirm modal warns deletion is local-only', await bodyHas(page, 'This clears local data only.'));
  check('Confirm modal explains on-chain records are untouched', await bodyHas(page, 'On-chain agreements and any'));
  await clickByText(page, 'Cancel');
  await waitFor(page, () => !document.querySelector('.modal'), 'confirm modal closes on cancel');

  console.log('--- 9. Unverified wallet redirects to /connect ---');
  await page.evaluate((addr) => window.__mockEthereum._emit('accountsChanged', [addr]), USER_D);
  await waitFor(page, () => location.pathname.startsWith('/connect'), 'redirected to /connect for unknown wallet', 10000);
  check('Switching to a wallet without a profile sends the user to sign in', true);
} catch (err) {
  console.error('\nERROR:', err.message);
  failures += 1;
} finally {
  await browser.close();
}

console.log(failures === 0 ? '\nALL CHECKS PASSED' : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
