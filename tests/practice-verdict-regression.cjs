// Exercise the actual setup script with isolated storage, APIs and controlled timers.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')
const vue = require('vue')
const source = fs.readFileSync(path.join(__dirname,'../src/views/question/DoQuestionView.vue'),'utf8')
const ast = ts.createSourceFile('page.ts', source.match(/<script setup lang="ts">([\s\S]+?)<\/script>/)[1], ts.ScriptTarget.Latest, true)
const statements = ast.statements.filter(s=>!ts.isImportDeclaration(s)).map(s=>s.getText(ast)).join('\n')
const js=ts.transpileModule(statements,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText
const props={id:'A'}, Service={}, messages=[], timers=new Map(), storage=new Map(), unmount=[]
let timer=0, expectedId='9007199254740993'
const env={...vue,Service,withDefaults:()=>props,defineProps:()=>props,useUserStore:()=>({loginUser:{id:'7'}}),
  onBeforeUnmount:fn=>unmount.push(fn), onMounted:()=>{},watch:()=>{},
  localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
  message:new Proxy({},{get:(_,k)=>v=>messages.push({k,v})}),setTimeout:fn=>(timers.set(++timer,fn),timer),clearTimeout:id=>timers.delete(id)}
for(const icon of source.match(/\bIcon[A-Z]\w+/g)) env[icon]=icon
const p=new Function(...Object.keys(env),js+';return {question,form,doSubmit,runSelfTest,selfTestForm,testRunState,testResult,loadQuestion,changeCode,latestSubmissionRecord,dismissVerdictBanner};')(...Object.values(env))
const load=async id=>{props.id=id;await p.loadQuestion(id)}
async function step(){const [id,fn]=timers.entries().next().value;timers.delete(id);await fn()}
;(async()=>{
  let resolveA
  Service.getQuestionVoByIdUsingGet=id=>id==='A'?new Promise(r=>resolveA=r):Promise.resolve({code:200,data:{id}})
  const delayed=load('A');await load('B');resolveA({code:200,data:{id:'A'}});await delayed
  assert.equal(p.question.value.id,'B')
  p.changeCode('last edit B')
  Service.getQuestionVoByIdUsingGet=async()=>({code:404})
  await load('C');assert.equal(p.question.value,undefined);await p.doSubmit()
  assert.equal(storage.get('soj_draft_7_B_java'),'last edit B')
  Service.getQuestionVoByIdUsingGet=async id=>({code:200,data:{id}});await load('B')
  assert.equal(p.form.value.code,'last edit B')
  p.selfTestForm.value.expectedOutput='3'
  Service.runQuestionSubmitUsingPost=async()=>({code:200,data:{message:'运行成功',output:'["3"]'}})
  await p.runSelfTest();assert.equal(p.testRunState.value,'pass');assert.equal(p.testResult.value,'3')
  p.selfTestForm.value.expectedOutput=''
  Service.runQuestionSubmitUsingPost=async()=>({code:200,data:{message:'Compile Error'}})
  await p.runSelfTest();assert.equal(p.testRunState.value,'error');assert.equal(p.testResult.value,'Compile Error')
  let reads=0
  Service.doQuestionSubmitUsingPost=async()=>({code:200,data:expectedId})
  Service.listQuestionSubmitByPageUsingPost=async body=>{
    if (!body.id) return {code:200,data:{records:[{id:'old',status:2}]}}
    assert.equal(body.id,expectedId)
    const record=++reads===1?{id:'old',status:2}:{id:expectedId,status:reads>13?2:0,judgeInfo:{message:reads>13?'Accepted':'Pending'}}
    return {code:200,data:{records:[record]}}
  }
  await p.doSubmit();await Promise.resolve()
  assert.equal(p.latestSubmissionRecord.value,null)
  for(let i=0;i<13;i++) await step()
  assert.equal(reads,14);assert.equal(p.latestSubmissionRecord.value.id,expectedId)
  assert.equal(p.latestSubmissionRecord.value.status,2);assert.equal(timers.size,0)
  let resolvePoll
  Service.listQuestionSubmitByPageUsingPost=body=>body.id?new Promise(r=>resolvePoll=r):Promise.resolve({code:200,data:{records:[]}})
  await p.doSubmit();p.dismissVerdictBanner()
  resolvePoll({code:200,data:{records:[{id:expectedId,status:0}]}});await Promise.resolve()
  assert.equal(timers.size,0);assert.equal(p.latestSubmissionRecord.value,null)
  p.changeCode('very last edit');unmount.forEach(fn=>fn())
  assert.equal(storage.get('soj_draft_7_B_java'),'very last edit');assert.equal(timers.size,0)
  console.log('Passed: stale/failed problem, draft flush, self-test success/error, exact long ID, old AC rejected, slow terminal verdict, dismissed in-flight poll.')
})().catch(e=>{console.error(e);process.exitCode=1})
