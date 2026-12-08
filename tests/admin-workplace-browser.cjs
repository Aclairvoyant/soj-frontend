// All API responses are local fixtures, including writes.
const {chromium} = require(process.env.SOJ_PLAYWRIGHT || 'playwright');
const assert = require('node:assert/strict'), fs=require('node:fs/promises');
const base = new URL(process.env.SOJ_TEST_URL || 'http://127.0.0.1:15195/');
assert(['127.0.0.1','localhost'].includes(base.hostname));
(async()=>{
 const b=await chromium.launch({headless:true,...(process.env.SOJ_CHROME&&{executablePath:process.env.SOJ_CHROME})});
 try {
  const ctx=await b.newContext({serviceWorkers:'block'}); await ctx.routeWebSocket('**/*',()=>{});
  const user={id:'10',userRole:'super_admin',userName:'Fixture'}, roles=[1,2].map(id=>({id,roleName:'Role'+id,roleCode:'r'+id}));
  const mod={id:3,moduleCode:'qa',moduleName:'QA'}, action={moduleCode:'qa',id:9,actionCode:'run',actionName:'Run'};
  const now=new Date(); const date= [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),'01'].join('-');
  let failRead=false,failWrite=true,failHistory=false;const writes=[],checks=[],requests=[];
  const records=[{id:'1',createTime:date+' 12:01:00',changeType:'增加',ratingChange:25,reason:'Win',newRating:1540},{id:'2',createTime:date+' 12:02:00',changeType:'减少',ratingChange:-5,reason:'Loss',newRating:1535},{id:'3',createTime:'2019-01-01',changeType:'增加',ratingChange:100,reason:'Past',newRating:1515}];
  await ctx.route('**/*',async route=>{
    const req=route.request(),u=new URL(req.url()),p=u.pathname,m=req.method();
    if(!p.startsWith('/api/')) return u.origin===base.origin?route.continue():route.abort();
    requests.push(p);let data={},code=200,message='ok';
    if(p.endsWith('/user/get/login')) data=user;
    else if(p.endsWith('/role/list')) data=roles;
    else if(p.endsWith('/module/list'))data=[mod];
    else if(p.endsWith('/action/list'))data=[action];
    else if(p.match(/role\/\d+\/actions$/)){if(m==='GET'){data=[action];if(p.includes('/2/')&&failRead){code=50000;data=null;message='读取失败';}}else {writes.push([p,req.postDataJSON()]);code=failWrite?50000:200;message=failWrite?'写入失败':'ok';}}
    else if(p.endsWith('/permission/check')){checks.push(req.postDataJSON());data={hasPermission:true,userRole:'user'};}
    else if(p.endsWith('/permission/user/list'))data={list:[],total:64};
    else if(p.endsWith('/cache/stats')){data=null;code=50000;message='offline';}
    else if(p.endsWith('/queue/config')){data=null;code=50000;message='offline';}
    else if(p.endsWith('/getPersonalData'))data={questionCount:10,questionSolveCount:4,commitCount:20};
    else if(p.endsWith('/checkin/list'))data={checkInDays:[]};
    else if(p.includes('/rating/history/')){data=records;if(failHistory){code=50000;data=null;}}
    else if(p.endsWith('/leaderboard/page'))data={records:[{position:2,points:1535,change:20,userId:'10',userName:'Fixture'}],total:1};
    else if(p.includes('/rating/user/'))data={currentRating:1535,maxRating:1540,rank:2};
    else if(p.endsWith('/page')||p.endsWith('/log/list'))data={records:[],total:0};
    await route.fulfill({json:{code,data,message},headers:{'Access-Control-Allow-Origin':base.origin,'Access-Control-Allow-Credentials':'true'}});
  });
  const page=await ctx.newPage();page.setDefaultTimeout(9000); const go=p=>page.goto(new URL(p,base).href);
  const btn=t=>page.getByRole('button',{name:t,exact:true}),txt=t=>page.getByText(t,{exact:true});
  const dialog=page.locator('.arco-modal:visible');
  await go('/permission/roles');
  await btn('配置权限').first().click(); await dialog.getByText('Run',{exact:true}).first().waitFor();
  await dialog.getByRole('button',{name:'取消'}).click(); failRead=true;
  await btn('配置权限').nth(1).click();await txt('读取失败').waitFor();assert(await dialog.getByRole('button',{name:'确定'}).isDisabled());assert.equal(writes.length,0);
  await dialog.getByRole('button',{name:'取消'}).click();failRead=false;
  await btn('配置权限').nth(1).click();await dialog.getByText('Run',{exact:true}).first().waitFor();
  await dialog.getByRole('button',{name:'确定'}).click();await txt('写入失败').waitFor();assert(await dialog.isVisible());assert.deepEqual(writes[0],['/api/permission/role/2/actions',{actionIds:[9]}]);
  await go('/permission/checker');await page.locator('textarea').fill('99:question_manage:create\n99:question_manage:view:question:123');await btn('批量检查').click();await txt('批量检查完成，共检查 2 项').waitFor();assert.deepEqual(checks,[{userId:'99',action:'question_manage:create'},{userId:'99',action:'question_manage:view',resourceType:'question',resourceId:'123'}]);
  await go('/permission/cache');await txt('缓存统计不可用：offline').waitFor();assert.equal(await page.getByText('85.26%',{exact:false}).count(),0);
  await go('/distributed/task-queue');await btn('队列参数配置').click();await txt('加载队列配置失败').waitFor();assert.equal(await dialog.count(),0);
  await go('/workplace');await txt('Loss').waitFor();
  assert.match(await page.locator('.overview-stats .arco-statistic').first().innerText(),/20/);
  await page.locator('.history-filters .arco-select').click();await page.locator('.arco-select-option:visible').filter({hasText:'减少'}).click();
  assert.equal(await txt('Loss').count(),1);assert.equal(await txt('Win').count(),0);
  const dl=page.waitForEvent('download');await btn('导出').click();const csv=await fs.readFile(await (await dl).path(),'utf8');assert(csv.includes('Loss')&&!csv.includes('Win'));
  const before=requests.length;await btn('刷新数据').click();await txt('工作台数据已刷新').waitFor();
  for(const endpoint of ['/api/user/getPersonalData','/api/question/question_submit/list/page','/api/rating/history/10','/api/rating/leaderboard/page']) assert(requests.slice(before).includes(endpoint),endpoint);
  failHistory=true;await btn('刷新数据').click();await txt('部分数据刷新失败，请重试').waitFor();
  console.log('PASS role read/write gates, permission parsing/uncached IDs, cache/queue failures, workplace refresh/filter/month/CSV');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
