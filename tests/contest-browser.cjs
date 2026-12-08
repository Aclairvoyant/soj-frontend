const { chromium } = require(process.env.SOJ_PLAYWRIGHT || 'playwright');
const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
const baseUrl=process.env.SOJ_TEST_URL || 'http://127.0.0.1:15173';
const output=process.env.SOJ_TEST_OUTPUT || path.resolve(__dirname,'../../.codex/contest-fix-2026-12-03');
fs.mkdirSync(output,{recursive:true});
let browser, page; const calls=[];
(async()=>{
 browser=await chromium.launch({headless:true,...(process.env.SOJ_CHROME?{executablePath:process.env.SOJ_CHROME}:{})});
 const context=await browser.newContext({viewport:{width:1440,height:1000}});page=await context.newPage();
 await context.routeWebSocket('**/api/websocket/**', () => {});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 let mode='ranking',revealStatus=1,revealed=[],virtualStarted=false,judgePolls=0,submitted=false,updateBody;
 const start=new Date(Date.now()-7200000).toISOString(),end=new Date(Date.now()-1000).toISOString();
 const questions=[1,2,3].map((id,i)=>({questionId:String(id),titleAlias:String.fromCharCode(65+i),sortOrder:i+1,title:['求和','路径','区间'][i],content:'# '+['求和','路径','区间'][i]+'\n\n输入两个整数，输出它们的和。',score:100,judgeConfig:'{"timeLimit":2000,"memoryLimit":65536}',judgeCase:'[{"input":"1 2","output":"3","isSample":true}]'}));
 const user={id:'10',userName:'Alice',userRole:'admin'};
 const virtual=()=>({id:'99',status:1,startTime:new Date().toISOString(),duration:120,remainingTime:7200000});
 function ranks(){let result=['10','20','30'].map((id,i)=>({userId:id,user:{id,userName:['Alice','Bob','Cora'][i]},rank:i+1,participationType:mode==='oi'&&i===1?1:0,totalScore:(revealed.includes(id)||revealStatus===3?300:i===0?100:0),acceptCount:revealed.includes(id)||revealStatus===3?3:i===0?1:0,totalTime:10+i,problemResults:questions.map((q,j)=>({questionId:q.questionId,status:(i===0&&j===0)||revealed.includes(id)||revealStatus===3?2:0,score:100,submitCount:1,totalTime:10,wrongSubmitCount:0})),isFrozen:revealStatus<3}));return result.sort((a,b)=>b.totalScore-a.totalScore).map((r,i)=>({...r,rank:i+1}));}
 await page.route('**/api/**',async route=>{
  const url=new URL(route.request().url());const p=url.pathname;if(!p.startsWith('/api/'))return route.continue();calls.push({path:p,query:url.search,method:route.request().method()});let data={records:[],total:0};
  if(p.includes('/user/get/login')||p.includes('/user/get/vo'))data=user;
  else if(p.includes('/permission/')||p.includes('/permissions'))data={permissionCodes:['contest_manage:view','contest_manage:edit'],permissions:[],roles:[],isAdmin:true};
  else if(p.startsWith('/api/contest/ranking/reveal/')){
    if(route.request().method()==='POST'){const action=p.split('/').at(-1);if(action==='start')revealStatus=2;else if(action==='next')revealed.push('30');else revealStatus=3;}
    data={status:revealStatus,isFrozen:revealStatus<3,revealedUserIds:revealed,freezeTime:new Date(Date.now()-3600000).toISOString()};
  } else if(p.includes('/contest/ranking/')&&p.endsWith('/my'))data=ranks().find(r=>r.userId==='10');
  else if(p.includes('/contest/ranking/')&&p.includes('count'))data=3;
  else if(p.includes('/contest/ranking/'))data=ranks();
  else if(p.includes('/contest/get/'))data={id:'100',title:mode==='ranking'?'算法竞赛 · 决赛':mode==='oi'?'OI竞赛':mode==='edit'?'私有比赛编辑':'算法竞赛 · 虚拟训练',contestType:mode==='oi'?2:1,status:2,startTime:start,endTime:end,isPublic:mode==='edit'?0:1,isRegistered:mode==='ranking',allowVirtual:1,canStartVirtual:!virtualStarted,canRegister:false,participantCount:3,creator:user,questions};
  else if(p.includes('/contest/update')){updateBody=route.request().postDataJSON();data=true;}
  else if(p.includes('/question/my/list/page/vo'))data={records:[{id:2,title:'路径',acceptedNum:1,submitNum:4},{id:4,title:'新题',acceptedNum:0,submitNum:0}],total:2};
  else if(p.includes('/contest/100/questions'))data=questions;
  else if(p.includes('/contest/virtual/start/')){virtualStarted=true;data=virtual();}
  else if(p.includes('/contest/virtual/detail/'))data=virtualStarted?virtual():null;
  else if(p.includes('/contest/submit/do')){submitted=true;data='888';}
  else if(p.includes('/contest/submit/user/'))data=[];
  else if(p.includes('/contest/submit/my/')){
    if(submitted)judgePolls++;
    data={records:submitted?[{id:'888',questionId:'1',userId:'10',status:judgePolls>3?3:1,score:0,language:'cpp',submitTime:new Date().toISOString(),judgeInfo:judgePolls>3?'{"message":"Time Limit Exceeded","time":2001,"memory":1024}':'{"message":"Pending"}'}]:[],total:submitted?1:0};
  }
  await route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({code:200,data,message:'ok'})});
 });
 await page.goto(baseUrl+'/contest/100/ranking');await page.getByRole('heading',{name:'算法竞赛 · 决赛'}).waitFor();
 await page.getByText('榜单已冻结',{exact:true}).waitFor();await page.getByRole('button',{name:'开始滚榜'}).click();
 await page.getByRole('button',{name:'揭晓下一位'}).waitFor();await page.getByRole('button',{name:'揭晓下一位'}).click();
 await page.locator('.rank-cell.revealed').first().waitFor();assert(revealed.includes('30'));
 await page.screenshot({path:path.join(output,'ranking-reveal.png'),fullPage:true});
 await page.getByText('只看我的排名',{exact:true}).click();await page.getByRole('button',{name:'刷新排名'}).click();await page.getByText('排名已刷新',{exact:true}).waitFor();
 assert.equal(await page.locator('.ranking-table .username').filter({hasText:'Bob'}).count(),0);
 await page.getByText('只看我的排名',{exact:true}).click();await page.getByRole('button',{name:'公布全部成绩'}).click();await page.getByText('榜单已冻结',{exact:true}).waitFor({state:'hidden'});
 mode='virtual';await page.goto(baseUrl+'/contest/100');await page.getByRole('heading',{name:'算法竞赛 · 虚拟训练'}).waitFor();
 await page.getByRole('button',{name:/虚拟参赛/}).first().click();await page.getByText('虚拟参赛设置',{exact:true}).waitFor();
 await page.getByRole('button',{name:'确定',exact:true}).click();await page.waitForURL('**/contest/100/problem/1');
 await page.getByText('2000ms',{exact:true}).waitFor();await page.getByText('64MB',{exact:true}).waitFor();await page.getByText('1 2',{exact:true}).waitFor();
 await page.locator('.monaco-editor textarea').first().fill('int main() { return 0; }');
 await page.getByRole('button',{name:'提交',exact:true}).click();
 await page.getByText('TLE',{exact:true}).first().waitFor({timeout:20000});
 await page.screenshot({path:path.join(output,'problem-judged.png'),fullPage:true});
 mode='oi';await page.goto(baseUrl+'/contest/100/ranking');await page.getByRole('heading',{name:'OI竞赛'}).waitFor();
 await page.locator('.oi-table .username').filter({hasText:'Bob'}).waitFor();await page.locator('.oi-table .user-cell').filter({hasText:'Bob'}).getByText('虚拟',{exact:true}).waitFor();
 await page.screenshot({path:path.join(output,'ranking-oi.png'),fullPage:true});
 mode='edit';await page.goto(baseUrl+'/update/contest?id=100');await page.getByRole('heading',{name:'编辑比赛'}).waitFor();
 await page.locator('.question-item').filter({hasText:'求和'}).waitFor();assert.equal(await page.locator('.question-item').count(),3);
 await page.getByRole('button',{name:'添加题目',exact:true}).click();await page.locator('.question-selector tbody tr').filter({hasText:'路径'}).waitFor();
 await page.locator('.question-selector tbody tr').filter({hasText:'路径'}).locator('.arco-checkbox').click();
 await page.locator('.question-selector tbody tr').filter({hasText:'新题'}).locator('.arco-checkbox').click();
 await page.getByRole('button',{name:'确认添加',exact:true}).click();assert.equal(await page.locator('.question-item').count(),3);
 assert.equal(await page.locator('.question-item').filter({hasText:'路径'}).count(),0);await page.locator('.question-item').filter({hasText:'求和'}).waitFor();await page.locator('.question-item').filter({hasText:'新题'}).waitFor();
 await page.getByText('选择题目',{exact:true}).waitFor({state:'hidden'});
 await page.screenshot({path:path.join(output,'contest-edit.png'),fullPage:true});
 await page.getByRole('button',{name:'更新比赛',exact:true}).click();await page.waitForURL('**/manage/contest');
 assert(updateBody);assert(!Object.hasOwn(updateBody,'password'));assert.deepEqual(updateBody.questions.map(q=>String(q.questionId)),['1','3','4']);
 const result={passed:12,checks:['rolling start','rolling next and highlighted row','only mine survives refresh','finish publishes all','virtual entry after official end','resource limits','public sample display','code submission','slow judgment polling to TLE','OI nested users and virtual label','edit preserves off-page selections and applies deselection','ended private metadata update keeps password'],pageErrors:errors,requests:calls.length};
 fs.writeFileSync(path.join(output,'browser-results.json'),JSON.stringify(result,null,2));assert.deepEqual(errors,[]);console.log(JSON.stringify(result,null,2));
 await browser.close();
})().catch(async e=>{console.error(e);console.error(JSON.stringify(calls));if(page){console.error('URL',page.url());console.error((await page.locator('body').innerText()).slice(0,5000));await page.screenshot({path:path.join(output,'browser-error.png'),fullPage:true});}await browser?.close();process.exitCode=1});
