// Runs the current Vue page scripts with in-memory API/router/timer substitutes.
// No HTTP requests, database access, application startup, or production edits.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const root = path.resolve(__dirname, '../..');
const fromFrontend = createRequire(path.join(root, 'soj-frontend/package.json'));
const ts = fromFrontend('typescript');
const vue = fromFrontend('vue');
const dayjs = fromFrontend('dayjs');
dayjs.extend(fromFrontend('dayjs/plugin/duration'));
const results = [];

const helperSource = fs.readFileSync(path.join(root,'soj-frontend/src/utils/contest.ts'),'utf8');
const helperJs = ts.transpileModule(helperSource,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const helperModule={exports:{}};
new Function('exports',helperJs)(helperModule.exports);
const helpers=helperModule.exports;

function page(name, handlers = {}, params = { id: '100', contestId: '100', problemId: '1' }, props = {}) {
  const source = fs.readFileSync(path.join(root, 'soj-frontend/src/views/contest', name + '.vue'), 'utf8');
  const script = source.match(/<script setup lang="ts">([\s\S]*?)<\/script>/)[1];
  const ast = ts.createSourceFile(name + '.ts', script, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const bindings = ast.statements.flatMap(s => ts.isVariableStatement(s)
    ? s.declarationList.declarations.filter(d => ts.isIdentifier(d.name)).map(d => d.name.text) : []);
  const printer = ts.createPrinter();
  const withoutImports = ast.statements.filter(s => !ts.isImportDeclaration(s))
    .map(s => printer.printNode(ts.EmitHint.Unspecified, s, ast)).join('\n');
  const js = ts.transpileModule(withoutImports, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
  const calls = [], messages = [], mounted = [], intervals = [], timeouts = [], navigations = [], queries = [];
  const storage = new Map();
  const Service = new Proxy({}, { get: (_, method) => async (...args) => {
    calls.push({ method, args });
    return handlers[method] ? handlers[method](...args) : { code: 200, data: [] };
  } });
  const env = {
    ...helpers,
    useSubmissionLink: () => vue.ref(''),
    defineProps: () => props, withDefaults: (p, defaults) => Object.fromEntries(Object.entries(defaults).map(([k,v]) => [k, p[k] ?? (typeof v === "function" ? v() : v)])),
    defineEmits: () => (...args) => messages.push({event:args[0],data:args[1]}),
    useContestClock: () => vue.ref(Date.now()),
    getRevealState: async () => ({ code:200, data:{ status:1, isFrozen:true, revealedUserIds:[] } }),
    advanceReveal: async () => ({ code:200, data:{ status:2, isFrozen:true, revealedUserIds:[] } }),
    getContestManagementStats: async () => ({ code:200, data:{totalContests:100,runningContests:5,upcomingContests:10,totalParticipants:300} }),
    getMyContestRanking: async (...args) => handlers.getMyContestRanking ? handlers.getMyContestRanking(...args) : ({ code:200,data:{ userId:'10',rank:1,problemResults:[] } }),
    localStorage: {getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},
    ref: vue.ref, reactive: vue.reactive, computed: vue.computed,
    onMounted: fn => mounted.push(fn), onUnmounted: () => {}, watch: () => {}, nextTick: async () => {},
    useRoute: () => ({ params, query: { id: '100' } }),
    useRouter: () => ({ push: p => navigations.push(p), replace: p => navigations.push(p), back: () => {} }),
    useUserStore: () => ({ loginUser: { id: '10', userRole:'admin' } }), usePermission: () => ({ isAdmin: vue.ref(true) }),
    Message: new Proxy({}, { get: (_, kind) => msg => messages.push({ kind, msg }) }),
    Modal: { confirm: () => {} }, Service, dayjs,
    setInterval: fn => (intervals.push(fn), intervals.length), clearInterval: () => {}, clearTimeout:()=>{},
    setTimeout: fn => (timeouts.push(fn), timeouts.length),
    document: { querySelector: selector => (queries.push(selector), { scrollIntoView: () => {} }) },
    console: { log() {}, error() {} },
  };
  const state = new Function(...Object.keys(env), js + '\nreturn {' + bindings.join(',') + '};')(...Object.values(env));
  return { ...state, source, calls, messages, mounted, intervals, timeouts, navigations, queries, storage };
}

async function check(name, fn) { await fn(); results.push(name); }
(async () => {
  await check('initial ACM load waits for contest and starts refresh',async()=>{
    const p=page('ContestRankingView',{getContestByIdUsingGet:()=>({code:200,data:{contestType:1,status:1}})});
    for(const mounted of p.mounted)await mounted();
    assert(p.calls.some(c=>c.method==='getAcmRankingUsingGet'));assert(!p.calls.some(c=>c.method==='getContestRankingUsingGet'));assert(p.autoRefresh.value);assert.equal(p.intervals.length,1);
  });
  await check('only mine remains filtered after refresh',async()=>{
    const p=page('ContestRankingView',{getAcmRankingUsingGet:()=>({code:200,data:[{userId:'10'},{userId:'20'}]})});p.contest.value={contestType:1};p.showMyRank.value=true;await p.loadRankings();assert.equal(p.rankings.value.length,2);assert.deepEqual(p.displayRankings.value.map(r=>r.userId),['10']);
  });
  await check('OI/IOI render nested user and correct virtual flag',()=>{
    const p=page('ContestRankingView');const template=p.source.split('<script')[0];assert(template.includes('record.user?.userName'));assert(!template.includes('record.userName'));assert(template.includes('record.participationType === 1'));
  });
  await check('locating tied ranks uses actual row position and awaits target page',async()=>{
    const all=Array.from({length:160},(_,i)=>({userId:i===120?'10':String(1000+i),rank:1}));
    const p=page('ContestRankingView',{getAcmRankingUsingGet:(_,page,size)=>({code:200,data:all.slice((page-1)*size,page*size)})});p.contest.value={contestType:1};await p.scrollToMyRank();assert.equal(p.currentPage.value,3);assert(p.queries.includes('[data-user-id="10"]'));assert(p.source.includes(':data-user-id="String(record.userId)"'));
  });
  await check('virtual ranking uses virtual participant count',async()=>{const p=page('ContestRankingView',{getVirtualParticipantCountUsingGet:()=>({code:200,data:7})});p.contest.value={contestType:1};p.rankingType.value='virtual';await p.loadRankings();assert.equal(p.totalParticipants.value,7);assert(!p.calls.some(c=>c.method==='getParticipantCountUsingGet'));});
  await check('virtual start on ended contest navigates into first problem',async()=>{
    const virtual={status:1,remainingTime:100000,duration:30,startTime:dayjs().format()};
    const p=page('ContestDetailView',{startVirtualParticipationUsingPost:()=>({code:200,data:virtual}),getVirtualParticipationDetailUsingGet:()=>({code:200,data:virtual}),getContestByIdUsingGet:()=>({code:200,data:{id:'100',status:2,isPublic:1,questions:[{questionId:'1'}]}}),getContestQuestionsUsingGet:()=>({code:200,data:[{questionId:'1'}]})});p.contest.value={id:'100',status:2};p.virtualForm.duration=30;await p.confirmVirtualParticipation();assert(p.navigations.includes('/contest/100/problem/1'));assert(p.calls.some(c=>c.method==='startVirtualParticipationUsingPost'&&c.args[2]===30));
  });
  await check('optional registration and virtual bounds follow server capabilities',()=>{const p=page('ContestDetailView');p.contest.value={canRegister:true,canStartVirtual:true};assert(p.canRegister.value);assert(p.canStartVirtual.value);});
  await check('metadata edits retain past contest dates',()=>{const p=page('AddContestView');p.form.startTime=dayjs().subtract(1,'day').format();assert(p.validateTimes());});
  await check('editing ended contest metadata preserves actual end time and short elapsed duration',async()=>{
    const start=dayjs().subtract(1,'day').format('YYYY-MM-DD HH:mm:ss');const end=dayjs(start).add(10,'minute').add(17,'second').format('YYYY-MM-DD HH:mm:ss');
    const p=page('AddContestView',{getContestByIdUsingGet:()=>({code:200,data:{title:'ended',contestType:1,startTime:start,endTime:end,isPublic:1,questions:[{questionId:'1',score:100}]}})});
    await p.loadContestData();assert(p.validateTimes());await p.handleSubmit();const call=p.calls.find(c=>c.method==='updateContestUsingPost');assert(call);assert.equal(call.args[0].endTime,end);
  });
  await check('every contest list tab sends filters and pagination',async()=>{const p=page('ContestListView');p.searchParams.title='needle';p.currentPage.value=3;p.activeTab.value='registered';await p.loadContests();assert.equal(p.calls[0].args[0].onlyRegistered,true);assert.equal(p.calls[0].args[0].current,3);assert.equal(p.calls[0].args[0].title,'needle');p.activeTab.value='upcoming';await p.loadContests();assert.equal(p.calls[1].args[0].status,0);});
  await check('management uses global statistics',async()=>{const p=page('ContestManageView');p.contests.value=[{}];await p.loadStats();assert.equal(p.stats.totalContests,100);assert.equal(p.stats.totalParticipants,300);});
  await check('username filter is sent to server',async()=>{const p=page('ContestSubmissionView',{getAllContestSubmissionsUsingGet:()=>({code:200,data:{records:[{userId:'1'}],total:101}}),getUserVoByIdUsingGet:()=>({code:200,data:{userName:'Bob'}})});p.filters.userName='Bob';await p.fetchSubmissions();assert.equal(p.calls.find(c=>c.method==='getAllContestSubmissionsUsingGet').args[6],'Bob');assert.equal(p.submissions.value.length,1);assert.equal(p.pagination.total,101);});
  await check('C and Go editor languages are preserved',()=>{const p=page('ContestProblemView');assert.equal(p.getMonacoLanguage('c'),'c');assert.equal(p.getMonacoLanguage('go'),'go');});
  await check('judgment polling continues until terminal verdict',async()=>{let status=1;const p=page('ContestProblemView',{getMySubmissionsUsingGet:()=>({code:200,data:{records:[{questionId:'1',status,score:status===2?100:0}],total:1}})});p.contest.value={id:'100',questions:[{questionId:'1'}]};p.currentProblemId.value='1';p.code.value='code';await p.submitCode();assert(p.timeouts.length>0);status=2;const timer=p.timeouts.shift();await timer();assert.equal(p.problemSubmissions.value[0].status,2);assert.equal(p.timeouts.length,0);assert.equal(p.totalScore.value,100);});
  await check('polling waits when detailed and summary reads cross the terminal transition',async()=>{
    let detailedStatus=1;
    const p=page('ContestProblemView',{getMySubmissionsUsingGet:(_id,_page,questionId)=>({code:200,data:{records:[{questionId:'1',status:questionId?detailedStatus:3,score:0}],total:1}})});
    p.contest.value={id:'100',questions:[{questionId:'1'}]};p.currentProblemId.value='1';
    await p.refreshJudgeResults();assert.equal(p.timeouts.length,1);
    detailedStatus=3;await p.timeouts.shift()();assert.equal(p.problemSubmissions.value[0].status,3);assert.equal(p.timeouts.length,0);
  });
  await check('expired virtual participation disables entry as the clock advances',()=>{
    const p=page('ContestDetailView');p.contest.value={status:2};p.virtualParticipation.value={status:1,startTime:dayjs(p.now.value).format(),duration:1,remainingTime:60000};
    assert(p.canAccessProblem.value);p.now.value+=61000;assert(!p.canAccessProblem.value);
  });
  await check('history follows the question when the editor language changes',async()=>{
    let resolve;
    const p=page('ContestProblemView',{getMySubmissionsUsingGet:()=>new Promise(r=>resolve=r)});
    p.contest.value={id:'100'};p.currentProblemId.value='1';
    const request=p.loadCurrentProblemSubmissions();p.selectedLanguage.value='go';
    resolve({code:200,data:{records:[{id:'123',questionId:'1',status:2}]}});
    await request;assert.equal(p.problemSubmissions.value[0].id,'123');
  });
  await check('contest transition restarts pending polling and ignores an old in-flight refresh',async()=>{
    const params={contestId:'100',problemId:'1'};const old=[];
    const p=page('ContestProblemView',{
      getMySubmissionsUsingGet:(id)=>id==='100'?new Promise(r=>old.push(r)):({code:200,data:{records:[{id:'new',questionId:'1',status:0}],total:1}}),
      getContestByIdUsingGet:id=>({code:200,data:{id,questions:[{questionId:'1'}]}}),
      getContestQuestionsUsingGet:()=>({code:200,data:[{questionId:'1'}]}),
    },params);
    p.contest.value={id:'100',questions:[{questionId:'1'}]};p.currentProblemId.value='1';
    const prior=p.refreshJudgeResults();params.contestId='200';await p.enterContestRoute();
    assert.equal(p.timeouts.length,1);assert.equal(p.problemSubmissions.value[0].id,'new');
    old.forEach(r=>r({code:200,data:{records:[{id:'old',questionId:'1',status:2}],total:1}}));
    await prior;assert.equal(p.timeouts.length,1);assert.equal(p.problemSubmissions.value[0].id,'new');
  });
  await check('drafts follow contest, problem and language; pending is not WA',async()=>{
    const p=page('ContestProblemView',{getMySubmissionsUsingGet:()=>({code:200,data:{records:[{questionId:'1',status:0}],total:1}})});
    p.contest.value={id:'100',questions:[{questionId:'1'},{questionId:'2'}]};p.currentProblemId.value='1';
    p.code.value='code-A';await p.switchProblem('2');assert.equal(p.code.value,'');
    await p.submitCode();assert(!p.calls.some(c=>c.method==='submitContestQuestionUsingPost'));
    p.code.value='code-B';p.selectedLanguage.value='go';assert.equal(p.code.value,'');
    p.selectedLanguage.value='java';assert.equal(p.code.value,'code-B');
    await p.switchProblem('1');assert.equal(p.code.value,'code-A');
    await p.loadAllProblemStatus();assert.equal(p.getProblemStatus('1'),'pending');
  });
  await check('partial score contributes to problem total',async()=>{const p=page('ContestProblemView',{getMySubmissionsUsingGet:()=>({code:200,data:{records:[{questionId:'1',status:3,score:60}],total:1}})});p.contest.value={id:'100',questions:[{questionId:'1'}]};await p.loadAllProblemStatus();assert.equal(p.totalScore.value,60);assert.equal(p.getSubmissionStatusText(3,'{"message":"Time Limit Exceeded"}'),'TLE');});
  await check('selected questions stay unique and retain configured score',()=>{const p=page('AddContestView');p.form.questions=[{questionId:'1',score:70,sortOrder:1}];p.handleQuestionSelect([{id:'1'},{id:'2'}]);assert.deepEqual(p.form.questions.map(q=>q.questionId),['1','2']);assert.equal(p.form.questions[0].score,70);});
  await check('confirming selection removes deselected prior questions',()=>{
    const p=page('AddContestView');p.form.questions=[{questionId:'1',score:70,sortOrder:1},{questionId:'2',score:80,sortOrder:2}];
    p.handleQuestionSelect([{id:'2'},{id:'2'}]);assert.deepEqual(p.form.questions.map(q=>q.questionId),['2']);assert.equal(p.form.questions[0].score,80);
  });
  await check('selector preserves off-page items and supports deselection',async()=>{
    const p=page('components/QuestionSelector',{listMyQuestionVoByPageUsingPost:()=>({code:200,data:{records:[{id:2,title:'second'},{id:3,title:'third'}],total:20}})},undefined,{selectedQuestions:['1','2'],selectedQuestionItems:[{id:'1',title:'first'},{id:'2',title:'second'}]});
    await p.loadQuestions();p.handleSelectionChange(['1','3']);p.handleConfirm();
    assert.deepEqual(p.messages.find(m=>m.event==='confirm').data.map(q=>String(q.id)),['1','3']);assert.equal(p.getAcceptanceRate({acceptedNum:1,submitNum:4}),25);
  });
  await check('problem limits and explicit samples decode JSON',()=>{const p=helpers.normalizeContestQuestion({judgeConfig:'{"timeLimit":2000,"memoryLimit":65536}',judgeCase:'[{"input":"1","output":"2"}]'});assert.equal(p.timeLimit,2000);assert.equal(p.memoryLimit,65536);assert.equal(p.judgeCase[0].input,'1');});
  await check('rank export fetches all pages and preserves category',async()=>{const p=page('ContestRankingView',{getAcmVirtualRankingUsingGet:(_,page)=>({code:200,data:Array.from({length:page===1?200:50},(_,i)=>({userId:String(i)}))})});p.contest.value={contestType:1};p.rankingType.value='virtual';assert.equal((await p.loadAllRankingsForExport()).length,250);assert.equal(p.calls.length,2);assert(!p.source.includes('.slice(0, 30)'));});
  await check('detail status requests personal submissions',async()=>{const p=page('ContestDetailView');p.contest.value={isPublic:1};await p.loadContestSubmissions('100');assert(p.calls.some(c=>c.method==='getUserSubmissionsUsingGet'));assert(!p.calls.some(c=>c.method==='getContestSubmissionsUsingGet'));});
  await check('ranking clock responds to time updates',()=>{const p=page('ContestRankingView');p.contest.value={endTime:dayjs().add(5,'minute').format()};const a=p.getTimeRemaining();p.now.value+=60000;assert.notEqual(p.getTimeRemaining(),a);});
  console.log(JSON.stringify({passed:results.length,checks:results},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
