// Exercise the real Arco selector and the mixed-version failure path without delivering messages.
const assert = require('node:assert/strict');
const { chromium } = require(process.env.SOJ_PLAYWRIGHT || 'playwright');
const base = new URL(process.env.SOJ_TEST_URL || 'http://127.0.0.1:15195/');
assert(['localhost', '127.0.0.1'].includes(base.hostname));
const id = '9007199254740993';

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.SOJ_CHROME });
  try {
    const ctx = await browser.newContext({ serviceWorkers: 'block' });
    const attempts = [], errors = [];
    await ctx.routeWebSocket('**/*', () => {});
    await ctx.route('**/*', async route => {
      const req = route.request(), url = new URL(req.url()), path = url.pathname;
      if (!path.startsWith('/api/')) return url.origin === base.origin ? route.continue() : route.abort();
      let data = {}, status = 200;
      if (path.endsWith('/user/get/login')) data = { id: '7', userRole: 'admin', userName: '样本管理员' };
      else if (path.includes('/permission')) data = { permissionCodes: [], permissions: [], roles: [], isAdmin: true };
      else if (path.endsWith('/contest/list/page')) data = { records: [{ id, title: '春季邀请赛' }, { id: '3', title: '冬季赛' }], total: 2 };
      else if (path.includes('/message/admin/') && req.method() === 'POST') {
        attempts.push({ path, body: req.postDataJSON() });
        status = attempts.length === 1 ? 404 : 200;
        data = status === 200;
      }
      return route.fulfill({ status, json: { code: status, message: status === 200 ? 'ok' : 'Not Found', data },
        headers: { 'Access-Control-Allow-Origin': base.origin, 'Access-Control-Allow-Credentials': 'true' } });
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(new URL('/admin/message/send', base).href);
    await page.getByPlaceholder('请选择消息类型').click();
    await page.locator('.arco-select-option:visible').getByText('比赛公告', { exact: true }).click();
    const contest = page.getByPlaceholder('请选择比赛');
    await contest.click();
    await contest.fill('邀请');
    const option = page.locator('.arco-select-option:visible').filter({ hasText: '春季邀请赛 (ID: ' + id + ')' });
    await option.waitFor();
    await page.locator('.arco-select-option:visible').filter({ hasText: '冬季赛' }).waitFor({ state: 'hidden' });
    await option.click();
    const title = page.getByPlaceholder('请输入消息标题'), send = page.getByRole('button', { name: '发送消息', exact: true });
    await title.fill('联调样本');
    await page.getByPlaceholder('请输入消息内容').fill('仅供本地回归，不会投递。');
    await send.click();
    await page.locator('.arco-message-error').waitFor();
    assert.equal(await title.inputValue(), '联调样本');
    assert.equal(attempts.length, 1);
    await send.click();
    await page.getByText('消息发送成功！', { exact: true }).waitFor();
    assert.equal(await title.inputValue(), '');
    assert.equal(attempts.length, 2);
    for (const { path, body } of attempts) {
      assert.equal(path, '/api/message/admin/contest');
      assert.equal(body.contestId, id);
      assert.equal(body.messageType, 'CONTEST_ANNOUNCEMENT');
      assert.equal(body.sendMode, 'contest');
    }
    assert.deepEqual(errors, []);
    console.log('PASS F01: real contest search/selection, exact ID, 404 without fallback, successful delivery acknowledgment');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
