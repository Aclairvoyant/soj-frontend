// Execute actual page and store handlers against in-memory transport and storage.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const { parse } = require('@vue/compiler-sfc');
const vue = require('vue');
const pinia = require('pinia');
const categories = Object.fromEntries(['SYSTEM', 'INTERACTION', 'JUDGE', 'RATING', 'CONTEST'].map(k => [k,k]));
const success = data => ({ code: 200, data });
function load(file, exports, mocks = {}, globals = {}) {
  const input = fs.readFileSync(path.join(__dirname, '../', file), 'utf8');
  const script = file.endsWith('.vue') ? parse(input).descriptor.scriptSetup.content : input;
  const source = ts.transpileModule(script + '\nexport const exposed = {' + exports + '};', {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS }
  }).outputText;
  const deps = { vue: {...vue, onMounted() {}}, pinia,
    '../../../generated/models/UnifiedMessageVO': { UnifiedMessageVO: { categoryEnum: categories } }, ...mocks };
  const result = {};
  new Function('exports', 'require', 'console', ...Object.keys(globals), source)(result, id => {
    if (!(id in deps)) throw Error('Unmocked import: '+id);
    return deps[id];
  }, { log() {}, error() {}, warn() {} }, ...Object.values(globals));
  return result.exposed;
}
const Message = { success() {}, error() {}, warning() {} };

test('F01 contest id is explicit and is never replaced by user-supplied extraData', async () => {
  let wire;
  const { MessageAPI } = load('src/services/api/MessageAPI.ts', 'MessageAPI', {
    '../../../generated/services/UnifiedMessageControllerService': {
      UnifiedMessageControllerService: { sendContestMessageUsingPost: async r => { wire = r; return success(true); } }
    }
  });
  await MessageAPI.sendContestMessage({contestId:'9007199254740993', extraData:'{"contestId":1}', title:'T', content:'C'});
  assert.equal(wire.sendMode, 'contest');
  assert.equal(wire.contestId, '9007199254740993');
});

test('F03/F21/F22 switch category, retain unread filter, clear selection; persisted unread and count', async () => {
  pinia.setActivePinia(pinia.createPinia());
  let status = 1;
  const calls = [], deleted = [];
  const MessageAPI = {
    getMessages: async q => { calls.push(q); return success({ records:[{id:q.category ? 22 : 11, category:'SYSTEM', status}], total:1 }); },
    deleteMessage: async id => { deleted.push(id); return success(true); },
    markAsUnread: async id => { assert.equal(id, 22); status=0; return success(true); },
    getUnreadCount: async () => success({ SYSTEM:'3', CONTEST:'2', total:'5' })
  };
  const { useMessageStore } = load('src/stores/message.ts', 'useMessageStore', {'@/services/api/MessageAPI':{MessageAPI}});
  const store = useMessageStore();
  const page = load('src/views/message/MessageCenterView.vue',
    'loadMessages,selectedCategory,selectedStatus,selectedMessages,handleCategoryChange,handleBatchDelete',
    {'@/stores':{useMessageStore}, '@arco-design/web-vue':{Message}});
  await page.loadMessages();
  page.selectedMessages.value = [11];
  page.selectedStatus.value = '0'; page.selectedCategory.value = 'SYSTEM';
  await page.handleCategoryChange();
  assert.deepEqual(page.selectedMessages.value, []);
  assert.equal(store.messages[0].id, 22);
  assert.equal(calls.at(-1).status, 0);
  await page.handleBatchDelete(); assert.deepEqual(deleted, []);
  await store.markAsUnread(22); await page.loadMessages();
  assert.equal(store.messages[0].status, 0);
  await store.loadUnreadCounts(); assert.equal(store.totalUnreadCount, 5);
});

test('F05/F14 an announcement edit cannot clear a new draft, or restore another account draft', async () => {
  const data = new Map([['announcementFormDraft','{"title":"unknown owner"}']]);
  const localStorage = {getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  const { accountDraft } = load('src/utils/accountDraft.ts','accountDraft',{}, {localStorage});
  const user = vue.reactive({loginUser:{id:'1'}});
  const here = {path:'/add/announcement',query:{}};
  const deps = {
    '@/stores':{useUserStore:()=>user}, '@/utils/accountDraft':{accountDraft}, 'vue-router':{useRoute:()=>here,useRouter:()=>({push:async()=>{}})},
    '../../../generated':{Service:{updateAnnouncementUsingPost:async()=>success(true)}},
    '@arco-design/web-vue':{}, '@arco-design/web-vue/es/message':{default:Message}, '@/utils/dayjs':{default:()=>{}}
  };
  const page = load('src/views/announcement/AddAnnouncementView.vue','form,doSubmit',deps);
  assert.equal(page.form.value.title, '');
  Object.assign(page.form.value,{title:'new draft',content:'unpublished'}); await vue.nextTick();
  user.loginUser.id='2'; await vue.nextTick(); assert.equal(page.form.value.title,'');
  user.loginUser.id='1'; await vue.nextTick(); assert.equal(page.form.value.title,'new draft');
  here.path = '/update/announcement';
  const edit = load('src/views/announcement/AddAnnouncementView.vue','form,doSubmit',deps);
  Object.assign(edit.form.value,{id:7,title:'edited',content:'published'}); await edit.doSubmit();
  assert.equal(JSON.parse(accountDraft('announcementFormDraft','1').read()).title,'new draft');
  const posted = load('src/views/post/AddPostView.vue','postContent,saveDraftSilent',deps);
  posted.postContent.value.title='same-browser draft'; posted.saveDraftSilent();
  user.loginUser.id='2'; await vue.nextTick(); assert.equal(posted.postContent.value.title,'');
  user.loginUser.id='1'; await vue.nextTick(); assert.equal(posted.postContent.value.title,'same-browser draft');
});

test('F20/F40 failed delivery keeps the form; statistics reflect numeric server totals',async()=>{
  const errors=[], notices=[];
  const page = load('src/views/message/AdminMessageSendViewOptimized.vue','form,handleSubmit,refreshStats,stats',{
    '@/services/api/MessageAPI':{MessageAPI:{sendBroadcastMessage:async()=>success(false),
      getAdminStatistics:async()=>success({todaySent:'4',weekSent:'12',totalSent:'100'})}},
    '@arco-design/web-vue':{Message:{success:t=>notices.push(t),error:t=>errors.push(t)}},
    '../../../generated':{}
  });
  Object.assign(page.form,{title:'retry',content:'keep',messageType:'SYSTEM_ANNOUNCEMENT'});
  await page.handleSubmit({});
  assert.equal(notices.length,0); assert.equal(errors.length,1); assert.equal(page.form.title,'retry');
  await page.refreshStats(); assert.deepEqual({...page.stats.value},{todaySent:4,weekSent:12,totalSent:100});
});

test('F23 show system message content and route historical submissions to their exact id',()=>{
  const {messageTarget}=load('src/utils/messageTarget.ts','messageTarget');
  assert.equal(messageTarget({url:'/notices/system'}),undefined);
  assert.equal(messageTarget({url:'/submit/9007199254740993'}),'/question_submit?submissionId=9007199254740993');
  assert.equal(messageTarget({url:'/contest/42/submit/9007199254740993'}),'/contest/42/submissions?submissionId=9007199254740993');
  assert.equal(messageTarget({url:'/post/20'}),'/post/20');
});
