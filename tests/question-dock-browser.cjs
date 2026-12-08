const assert = require("node:assert/strict");
const { chromium } = require(process.env.SOJ_PLAYWRIGHT || "playwright");
const base = process.env.SOJ_TEST_URL || "http://127.0.0.1:15173";

(async () => {
  const browser = await chromium.launch({
    headless: true, executablePath: process.env.SOJ_CHROME || undefined,
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("**/api/**", async (route) => {
      const path = new URL(route.request().url()).pathname;
      if (!path.startsWith("/api/")) return route.continue();
      let data = [];
      if (path.includes("/user/get/")) data = { id: 1, userName: "测试用户", userRole: "user" };
      if (path.endsWith("/question/get/vo")) data = {
        id: 42, title: "两数之和", tags: ["简单"],
        content: "给定两个整数，输出它们的和。\n\n### 输入\n两个以空格分隔的整数。\n\n### 输出\n一行，表示两数之和。",
        judgeConfig: { timeLimit: 1000, memoryLimit: 262144 },
      };
      if (path.endsWith("/question_submit/run")) {
        assert.equal(route.request().postDataJSON().input, "1 2");
        data = { output: "3" };
      }
      await route.fulfill({ json: { code: 200, data, message: "ok" } });
    });
    await page.goto(base + "/view/question/42");
    await page.getByRole("heading", { name: "两数之和" }).waitFor();
    const editor = page.locator(".editor-stage");
    const consolePanel = page.getByRole("region", { name: "测试面板" });
    const grip = page.getByLabel("测试面板布局");
    const input = page.getByPlaceholder("输入测试数据...");
    const layout = async () => {
      const e = await editor.boundingBox(), c = await consolePanel.boundingBox();
      return Math.abs(e.y - c.y) < 2 && c.x >= e.x + e.width - 1 ? "right"
        : c.y >= e.y + e.height - 1 ? "bottom" : "overlap";
    };
    async function drag(position) {
      const b = await grip.boundingBox();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
      await page.mouse.down();
      await page.mouse.move(b.x + b.width / 2 + 12, b.y + b.height / 2, { steps: 5 });
      const target = page.locator(".dock-target." + position);
      await target.waitFor({ timeout: 5000 });
      const t = await target.boundingBox();
      await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 5 });
      await page.mouse.move(t.x + t.width / 2 + 1, t.y + t.height / 2);
      await page.mouse.up();
      await target.waitFor({ state: "hidden" });
      assert.equal(await layout(), position);
    }
    assert.equal(await layout(), "bottom");
    const originalWidth = (await page.locator(".pane-left").boundingBox()).width;
    const splitter = await page.getByRole("separator", { name: "调整题目与代码区域宽度" }).boundingBox();
    await page.mouse.move(splitter.x + 3, splitter.y + 20);
    await page.mouse.down();
    await page.mouse.move(splitter.x - 72, splitter.y + 20);
    await page.mouse.up();
    const resizedWidth = (await page.locator(".pane-left").boundingBox()).width;
    assert(resizedWidth < originalWidth - 50);
    const monaco = page.locator(".editor-stage .monaco-editor").first();
    const originalEditor = await monaco.elementHandle();
    await monaco.locator("textarea").focus();
    await page.keyboard.type("// dock-check");
    await page.getByRole("button", { name: "自测用例" }).click();
    await input.fill("1 2");
    await page.getByPlaceholder("输入预期输出以自动比对...").fill("3");
    await drag("right");
    assert.equal(await input.inputValue(), "1 2");
    assert(await monaco.evaluate((node, original) => node === original, originalEditor));
    await page.getByRole("button", { name: "运行自测" }).click();
    await page.getByText("输出与预期一致", { exact: true }).waitFor();
    assert.equal(await page.locator(".result-output").innerText(), "3");
    await drag("bottom");
    assert.equal(await page.locator(".result-output").innerText(), "3");
    await grip.focus();
    await page.keyboard.press("Enter");
    await page.getByRole("button", { name: "停靠在右侧" }).focus();
    await page.keyboard.press("Enter");
    assert.equal(await layout(), "right");
    await page.getByRole("button", { name: "收起控制台" }).click();
    assert.equal(await layout(), "bottom");
    await page.getByRole("button", { name: "自测用例" }).click();
    assert.equal(await layout(), "right");
    await page.setViewportSize({ width: 390, height: 844 });
    assert.equal(await layout(), "bottom");
    assert.equal(await grip.isVisible(), false);
    await page.setViewportSize({ width: 1440, height: 900 });
    assert.equal(await layout(), "right");
    assert(await monaco.innerText().then((text) => text.includes("dock-check")));
    if (process.env.SOJ_DOCK_SCREENSHOT) await page.screenshot({ path: process.env.SOJ_DOCK_SCREENSHOT });
    await page.reload();
    await input.waitFor();
    assert.equal(await layout(), "right");
    assert(Math.abs((await page.locator(".pane-left").boundingBox()).width - resizedWidth) < 1);
    await grip.click();
    await page.getByRole("button", { name: "恢复默认布局" }).click();
    assert.equal(await layout(), "bottom");
    assert.equal(await input.isVisible(), false);
    assert(Math.abs((await page.locator(".pane-left").boundingBox()).width - originalWidth) < 1);
    await page.reload();
    await grip.waitFor();
    assert.equal(await layout(), "bottom");
    assert.equal(await input.isVisible(), false);
    assert.deepEqual(errors, []);
    console.log("PASS: drag both ways, editor and test state, menu, collapse, mobile, persistence and reset");
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });
