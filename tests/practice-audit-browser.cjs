// Run against a local frontend; all API calls and websocket connections are intercepted.
const { chromium } = require(process.env.SOJ_PLAYWRIGHT || 'playwright')
const assert = require('node:assert/strict')
const base = process.env.SOJ_TEST_URL || 'http://127.0.0.1:15173'
const origin = new URL(base).origin
assert(['127.0.0.1','localhost'].includes(new URL(base).hostname))
;(async () => {
  const browser = await chromium.launch({headless:true, ...(process.env.SOJ_CHROME && {executablePath:process.env.SOJ_CHROME})})
  try {
    const ctx = await browser.newContext({serviceWorkers:'block'})
    const page = await ctx.newPage()
    page.setDefaultTimeout(12000)
    const id = '9007199254740993', owner = '9007199254740995'
    const user = {id:owner, userName:'测试用户', userRole:'admin'}
    const row = {id,userId:owner,contestId:'42',questionId:'1',code:'RETURN_42',language:'java',status:2,judgeInfo:{message:'Accepted'}}
    const requests = [], writes = [], errors = []
    page.on('pageerror',e=>errors.push(e.message))
    const sets = Array.from({length:21},(_,i)=>({id:String(i+1),name:'题单 '+(i+1),isOfficial:1,isPublic:1,questionVOList:[]}))
    const qs = Array.from({length:11},(_,i)=>({id:String(i+1),title:'选择题 '+(i+1),tags:[]}))
    await ctx.routeWebSocket('**/*', ()=>{})
    await ctx.route('**/*',async r=>{
      const url=new URL(r.request().url()), p=url.pathname
      // Markdown preview imports Mermaid even for plain source code. This suite
      // exercises no diagrams; keep that optional renderer completely offline.
      if (url.hostname==='cdnjs.cloudflare.com' && p.endsWith('/mermaid.esm.min.mjs')) return r.fulfill({
        contentType:'text/javascript', headers:{'Access-Control-Allow-Origin':'*'},
        body:'export default { initialize() {}, run() {}, registerExternalDiagrams() {} }',
      })
      if(!p.startsWith('/api/')) return url.origin===origin ? r.continue() : r.abort()
      const body=r.request().postDataJSON(), current=Number(body?.current || 1)
      requests.push({p,body})
      let data={}
      if(p.endsWith('/user/get/login')||p.includes('/user/get/vo')) data=user
      else if(p.includes('/permission/')) data={permissionCodes:[],permissions:[],roles:[],isAdmin:true}
      else if(p.includes('/question_submit/list/page')) data={records:body.id===id?[row]:[],total:body.id===id?1:0}
      else if(p.includes('/contest/submit/detail/')) data={...row,judgeInfo:'{"message":"Accepted"}'}
      else if(p.includes('/contest/get/')) data={id:'42',title:'测试比赛',contestType:1}
      else if(p.includes('/contest/')&&p.endsWith('/questions')) data=[]
      else if(p.includes('/problemSet/') && body?.pageSize) data={records:sets.slice((current-1)*20,current*20),total:21}
      else if(p.includes('/question/list/page/vo')) data={records:qs.slice((current-1)*10,current*10),total:11}
      else if(p.includes('/problemSet/') && /update|removeQuestion|addQuestion/.test(p)){writes.push({p,body});data=true}
      else if(p.includes('/progress')) data={completed:0,total:0}
      else if(p.includes('question/solve')) data=[]
      await r.fulfill({json:{code:200,data,message:'ok'},headers:{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Credentials':'true'}})
    })
    await page.goto(base+'/question_submit?submissionId='+id)
    await page.locator('.record-detail').getByText('#'+id,{exact:true}).waitFor()
    assert(requests.some(x=>x.body?.id===id && x.body.userId===owner))
    await page.goto(base+'/question_submit?submissionId=999')
    await page.getByText('这条提交不存在，或当前账号无权查看。').waitFor()
    await page.getByPlaceholder('搜索题目名称...').fill('两数之和')
    await Promise.all([
      page.waitForResponse(r=>r.request().postDataJSON()?.questionTitle==='两数之和'),
      page.getByPlaceholder('搜索题目名称...').press('Enter'),
    ])
    assert(requests.some(x=>x.body?.questionTitle==='两数之和' && !x.body.questionId))
    await page.goto(base+'/contest/42/submissions?submissionId='+id)
    await page.locator('.arco-modal:visible').getByText('RETURN_42',{exact:true}).waitFor()
    await page.goto(base+'/contest/43/submissions?submissionId='+id)
    await page.getByText('这条提交不存在，或当前账号无权查看。').waitFor()
    await page.goto(base+'/problemSets')
    await page.locator('.set-title').filter({hasText:'题单 1'}).first().waitFor()
    await page.locator('.arco-pagination-item').filter({hasText:/^2$/}).click()
    await page.getByText('题单 21',{exact:true}).waitFor()
    await page.goto(base+'/manage/problemSets')
    await page.getByRole('button',{name:'编辑',exact:true}).first().click()
    async function selectBoth() {
      await page.getByRole('button',{name:'添加题目',exact:true}).click()
      const selector=page.locator('.selector-modal:visible')
      await selector.getByText('选择题 1',{exact:true}).click()
      await selector.locator('.arco-pagination-item').filter({hasText:/^2$/}).click()
      await selector.getByText('选择题 11',{exact:true}).click()
      await selector.getByRole('button',{name:'添加',exact:true}).click()
      await page.locator('.edit-modal:visible').getByText('选择题 11',{exact:true}).waitFor()
    }
    await selectBoth()
    await page.locator('.edit-modal:visible').getByRole('button',{name:'取消',exact:true}).click()
    assert.equal(writes.length,0)
    await page.getByRole('button',{name:'编辑',exact:true}).first().click()
    assert.equal(await page.locator('.edit-modal:visible').getByText('选择题 11',{exact:true}).count(),0)
    await selectBoth()
    await page.locator('.edit-modal:visible').getByRole('button',{name:'保存',exact:true}).click()
    await page.locator('.edit-modal:visible').waitFor({state:'hidden'})
    assert.equal(writes.length,1)
    assert.deepEqual(writes[0].body.addQuestionIds,['1','11'])
    assert(!Object.hasOwn(writes[0].body,'questionIdList'))
    await page.getByRole('button',{name:'编辑',exact:true}).first().click()
    await page.getByPlaceholder('请输入题单名称').fill('重命名题单')
    await page.locator('.edit-modal:visible').getByRole('button',{name:'保存',exact:true}).click()
    await page.locator('.edit-modal:visible').waitFor({state:'hidden'})
    assert.equal(writes.length,2)
    for(const key of ['questionIdList','addQuestionIds','removeQuestionIds']) assert(!Object.hasOwn(writes[1].body,key))
    assert.deepEqual(errors,[])
    console.log('Passed: practice and contest exact/missing/wrong-context links, title search, second directory page, cross-page selection, cancel, atomic save.')
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
