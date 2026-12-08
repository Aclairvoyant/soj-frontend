// Exercise the two public catalogs against a local frontend with isolated API fixtures.
const { chromium } = require(process.env.SOJ_PLAYWRIGHT || 'playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const base = process.env.SOJ_TEST_URL || 'http://127.0.0.1:15173'
const { origin } = new URL(base)
assert(['127.0.0.1', 'localhost'].includes(new URL(base).hostname))

;(async () => {
  const browser = await chromium.launch({ headless: true, ...(process.env.SOJ_CHROME && { executablePath: process.env.SOJ_CHROME }) })
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' })
    const page = await ctx.newPage()
    page.setDefaultTimeout(10000)
    const errors = [], queries = []
    page.on('pageerror', e => errors.push(e.message))
    const names = ['数组与双指针', '图论：从遍历到最短路', '动态规划基础', '字符串匹配']
    const descriptions = ['练习滑动窗口、前缀和与区间查找。', '用 BFS、DFS 和最短路算法处理图上的路径问题。', '从状态定义到转移方程。', '比较常见的模式匹配算法。']
    const qs = [{ id: '1', title: '两数之和', tags: ['简单'] }, { id: '2', title: '最小覆盖子串', tags: ['困难'] }]
    const sets = names.map((name, i) => ({ id: String(i + 1), name, description: descriptions[i], isOfficial: i % 2, userVO: { userName: ['林川', 'SOJ 教研组'][i % 2] }, questionVOList: qs }))
    const contests = ['十二月算法周赛', '新生程序设计邀请赛', '秋季校赛 · 决赛'].map((title, i) => ({
      id: i + 21, title, contestType: i + 1, isPublic: i !== 1, status: [1, 0, 2][i],
      description: ['本场包含模拟、贪心与图论题目。', '面向新生的个人编程赛。', '秋季校内选拔赛。'][i],
      startTime: '2026-12-08 14:00', endTime: '2026-12-08 16:00', registerStartTime: i === 1 ? '2026-12-01 08:00' : undefined,
      registerEndTime: '2026-12-07 20:00', participantCount: 64 - 12 * i, maxParticipants: i === 1 ? 100 : 0,
    }))
    let failList = false, role = 'admin'
    await ctx.routeWebSocket('**/*', () => {})
    await ctx.route('**/*', async route => {
      const req = route.request(), url = new URL(req.url()), p = url.pathname
      if (!p.startsWith('/api/')) return url.origin === origin ? route.continue() : route.abort()
      let data = {}, code = 200
      if (p.endsWith('/user/get/login')) data = { id: '10', userRole: role, userName: '林川' }
      else if (p.endsWith('/problemSet/list/page/vo')) data = { total: 21, records: req.postDataJSON().current === 1 ? sets : [{ ...sets[0], name: '树的直径' }] }
      else if (p.endsWith('/problemSet/get')) data = sets.find(s => s.id === url.searchParams.get('id'))
      else if (p.endsWith('/progress/stat')) data = { completed: Number(url.searchParams.get('setId')) % 3, total: 2 }
      else if (p.endsWith('/getQuestionSolve')) data = [{ questionId: '1' }]
      else if (p.endsWith('/contest/list/page')) {
        const q = req.postDataJSON()
        queries.push(q)
        if (failList) code = 500
        const rows = contests.filter(c => (!q.title || c.title.includes(q.title)) && (q.status == null || q.status === c.status) && (!q.type || q.type === c.contestType))
        data = { records: rows, total: rows.length }
      } else if (p.includes('/permission/')) data = { permissionCodes: [], permissions: [], roles: [] }
      await route.fulfill({ json: { code, data }, headers: { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true' } })
    })

    async function shot(name) {
      if (process.env.SOJ_TEST_OUTPUT) await page.screenshot({ path: path.join(process.env.SOJ_TEST_OUTPUT, name + '.png'), animations: 'disabled' })
    }
    async function fits() {
      assert(await page.locator('.catalog-page').evaluate(el => el.scrollWidth <= window.innerWidth))
      for (const row of await page.locator('.catalog-row').all()) assert(await row.evaluate(el => el.scrollWidth <= el.clientWidth + 1))
    }
    await page.goto(base + '/problemSets')
    const first = page.getByRole('button', { name: '查看题单：数组与双指针' })
    await first.getByText('1/2').waitFor()
    await fits(); await shot('sets-desktop')
    await first.focus(); await page.keyboard.press('Enter')
    const modal = page.locator('.arco-modal:visible')
    await modal.getByText('已完成', { exact: true }).waitFor()
    await modal.getByRole('button', { name: '重做' }).waitFor()
    await modal.getByRole('button', { name: '关闭', exact: true }).last().click()
    await page.locator('.arco-pagination-item').getByText('2', { exact: true }).click()
    await page.getByText('树的直径', { exact: true }).waitFor()

    await page.goto(base + '/contests')
    await page.getByRole('link', { name: '进入比赛' }).waitFor()
    assert.equal(await page.getByRole('link', { name: '进入比赛' }).getAttribute('href'), '/contest/21')
    await page.getByRole('button', { name: '创建比赛' }).waitFor()
    await fits(); await shot('contests-desktop')
    await page.getByPlaceholder('搜索比赛名称').fill('邀请赛')
    await page.getByPlaceholder('搜索比赛名称').press('Enter')
    await page.getByText('共 1 场比赛').waitFor()
    assert.equal(queries.at(-1).title, '邀请赛')
    await page.getByRole('button', { name: '重置' }).click()
    await page.getByText('共 3 场比赛').waitFor()
    await page.locator('.arco-tabs-tab').getByText('进行中').click()
    await page.getByText('共 1 场比赛').waitFor()
    assert.equal(queries.at(-1).status, 1)
    failList = true
    await page.locator('.arco-tabs-tab').getByText('我的报名').click()
    await page.getByText('比赛加载失败').waitFor()
    assert.equal(queries.at(-1).onlyRegistered, true)
    failList = false
    await page.getByRole('button', { name: '重新加载' }).click()
    await page.getByText('共 3 场比赛').waitFor()
    await page.getByPlaceholder('搜索比赛名称').fill('没有匹配')
    await page.getByRole('button', { name: '搜索', exact: true }).click()
    await page.getByText('暂无比赛数据').waitFor()

    await page.getByRole('button', { name: '切换深色模式' }).click()
    role = 'user'
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(base + '/contests')
    await page.getByRole('link', { name: '进入比赛' }).waitFor()
    assert.equal(await page.getByRole('button', { name: '创建比赛' }).count(), 0)
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
    await fits(); await shot('contests-mobile-dark')
    await page.goto(base + '/problemSets')
    await first.getByText('1/2').waitFor()
    await fits(); await shot('sets-mobile-dark')
    await first.click()
    await modal.getByText('两数之和').waitFor()
    const box = await modal.boundingBox()
    assert(box.x >= 0 && box.x + box.width <= 390)
    await modal.getByRole('button', { name: '开始训练' }).click()
    await page.waitForURL('**/view/question/2')
    assert.deepEqual(errors, [])
    console.log('Passed: shared catalogs, themes and layout, keyboard detail and training, pagination, contest search, tabs, retry, empty state and admin visibility.')
  } finally { await browser.close() }
})().catch(e => { console.error(e); process.exitCode = 1 })
