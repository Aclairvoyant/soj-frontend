// Run against a local dev server or preview. No requests reach a business service.
const {chromium} = require(process.env.SOJ_PLAYWRIGHT || 'playwright');
const assert = require('node:assert/strict');
const base = new URL(process.env.SOJ_TEST_URL || 'http://127.0.0.1:15195/');
assert(['127.0.0.1','localhost'].includes(base.hostname));
(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.SOJ_CHROME && {executablePath:process.env.SOJ_CHROME})});
  try {
    const ctx=await browser.newContext({serviceWorkers:'block'});
    const errors=[], requests=[], sockets=[];
    let signed=false, logout='network', rejectRegister=true, rejectReset=true, rejectMail=false;
    const user={id:'9007199254740993',userName:'测试账号',userRole:'user'};
    const days=Array.from({length:400},(_,i)=>{const d=new Date();d.setDate(d.getDate()-i);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')});
    await ctx.routeWebSocket('**/api/websocket/**',socket=>sockets.push(socket));
    await ctx.addInitScript(()=>{if(window.Notification)Notification.requestPermission=async()=>'denied';});
    await ctx.route('**/*',async route=>{
      const req=route.request(), url=new URL(req.url()), p=url.pathname;
      if(!p.startsWith('/api/'))return url.origin===base.origin?route.continue():route.abort();
      requests.push(p);
      let data={},code=200,message='ok';
      if(p.endsWith('/user/get/login')){code=signed?200:40100;data=signed?user:null;}
      else if(p.endsWith('/user/login')){signed=true; data=user;}
      else if(p.endsWith('/user/logout')){if(logout==='network')return route.abort(); data=logout==='ok';if(data)signed=false;}
      else if(p.endsWith('/user/register')){code=rejectRegister?40000:200;message='账号已存在';data=rejectRegister?null:user.id;}
      else if(p.endsWith('/user/forgetPassword')){code=rejectReset?40000:200;message='验证码不正确';data=rejectReset?null:'ok';}
      else if(p.endsWith('/user/sendMailCode')){code=rejectMail?40000:200;message='发送频率受限';data=rejectMail?null:'ok';}
      else if(p.endsWith('/announcement/getAll'))data=[{title:'旧公告',createTime:'2026-01-01'},{title:'新公告',createTime:'2026-02-01'}];
      else if(p.endsWith('/post/list/page/vo'))data={records:[{id:'100',title:'测试帖子',hasFavour:signed}],total:60};
      else if(p.endsWith('/checkin/list'))data={checkInDays:days,todayChecked:true};
      else if(p.includes('/list/page'))data={records:[],total:0};
      await route.fulfill({json:{code,data,message},headers:{'Access-Control-Allow-Origin':base.origin,'Access-Control-Allow-Credentials':'true'}});
    });
    const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000);
    const button=s=>page.getByRole('button',{name:s,exact:true}), text=s=>page.getByText(s,{exact:true}), field=s=>page.locator(".login-form").getByPlaceholder(s,{exact:true});
    await page.goto(new URL('/user',base).href);await page.waitForURL(u=>u.pathname==='/user/login');
    await button('注册账号').click();
    await field('请输入用户名').fill('fixture');await field('请输入密码').fill('abc12345');
    await field('请再次输入密码').fill('abc12345');await field('请输入邮箱账号').fill('user@example.org');
    await field('请输入验证码').fill('123456');
    rejectMail=true;await button('发送验证码').click();await text('发送频率受限').waitFor();rejectMail=false;
    const codeCount=requests.filter(p=>p.endsWith('/sendMailCode')).length;
    await button('发送验证码').evaluate(b=>{b.click();b.click()});
    await text('验证码发送成功').waitFor();
    assert.equal(requests.filter(p=>p.endsWith('/sendMailCode')).length,codeCount+1);
    await button('创建账号').click();await text('账号已存在').waitFor();
    assert.equal(await field('请输入用户名').inputValue(),'fixture');
    rejectRegister=false;await button('创建账号').click();await text('注册成功').waitFor();
    await page.reload();await text('忘记密码?').click();
    const modal=page.locator('.forget-password-modal');
    assert(await modal.getByRole('button',{name:/秒后重发/}).isDisabled());
    await modal.getByPlaceholder('请输入注册邮箱').fill('user@example.org');
    await modal.getByPlaceholder('请输入验证码').fill('123456');
    await modal.getByPlaceholder('请输入新密码').fill('abc12345');await modal.getByPlaceholder('请再次输入密码').fill('abc12345');
    await modal.getByRole('button',{name:'重置密码'}).click();await text('验证码不正确').waitFor();
    assert(await modal.isVisible());rejectReset=false;await modal.getByRole('button',{name:'重置密码'}).click();
    await text('密码重置成功').waitFor();await modal.waitFor({state:'hidden'});
    const returnTo='/manage/problemSets?source=home&view=two#draft';await page.goto(new URL(returnTo,base).href);
    await page.waitForURL(u=>u.pathname==='/user/login'&&u.searchParams.get('redirect')===returnTo);
    await field('请输入用户名').fill('fixture');await field('请输入密码').fill('abc12345');
    await button('登录').click();await page.waitForURL(u=>u.pathname+u.search+u.hash===returnTo);
    await page.locator('.brand-link').first().click();
    await text('连续打卡 400 天').waitFor();await page.locator('.metric-btn--star.active').waitFor();assert.equal(await page.locator('.notice-title').innerText(),'新公告');
    await page.locator('.notice-row').filter({hasText:'旧公告'}).click();assert.equal(await page.locator('.notice-badge').count(),0);
    await page.locator('.feed-pagination .arco-select').click();
    assert.deepEqual((await page.locator('.arco-select-option:visible').allTextContents()).map(x=>parseInt(x)),[10,20]);
    await page.locator('.arco-select-option').filter({hasText:'20'}).click();
    await page.locator('.user-trigger').click();await page.locator('.logout-option:visible').click();
    await button('确认退出').click();await text('未能确认退出登录，请重试').waitFor();
    assert(await page.locator('.user-trigger').isVisible());logout='business';const [failedLogout]=await Promise.all([page.waitForResponse(r=>r.url().endsWith('/user/logout')),button('确认退出').click()]);
    assert.equal((await failedLogout.json()).data,false);assert(await page.locator('.user-trigger').isVisible());
    await button('确认退出').waitFor();logout='ok';
    // Abnormal close while signed in: a successful logout must cancel the pending reconnect.
    assert(sockets.length>0);const count=sockets.length;
    await sockets.at(-1).close({code:1011,reason:'test'});
    await button('确认退出').click();await text('已安全退出登录').waitFor();
    await page.locator('.login-cta').waitFor();await page.waitForTimeout(1800);
    assert.equal(sockets.length,count);
    assert.equal(signed,false);
    assert.equal(await text('连续打卡 400 天').count(),0);
    await page.locator('.metric-btn--star:not(.active)').waitFor();
    assert.equal(await page.locator('.checkin-stats .stat-value').first().innerText(),'0');
    assert.deepEqual(errors,[]);
    console.log('PASS account/home: F04 F15 F16 F17 F33 F34 F35 F36 F39');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
