const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../app.js'),'utf8');
function setup(){
  const elements=new Map(), storage=new Map();
  const document={
    documentElement:{dataset:{}},
    getElementById(id){if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},addEventListener(){},setAttribute(){},querySelectorAll(){return[]}});return elements.get(id)},
    querySelectorAll(){return[]},addEventListener(){}
  };
  const ctx=vm.createContext({document,window:{scrollTo(){}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},console,Date,Math});
  vm.runInContext(source,ctx);
  const run=code=>vm.runInContext(code,ctx);
  run(`state={projects:[{id:'test',name:'本词本',words:[{word:'alpha',level:0,due:0},{word:'beta',level:0,due:0},{word:'gamma',level:3,due:0}]},{id:'other',name:'其他词本',words:[{word:'delta',level:0,due:0}]}],categories:[],activity:{},streak:1,theme:'blue-gray'};save()`);
  return {run,storage,document,review:()=>document.getElementById('review-stage').innerHTML,rate:(r)=>run(`revealed=true;rateWord('${r}',reviewQueue[reviewIndex])`)};
}
test('完成本轮后全量重刷及难词重刷保持词本范围和进度',()=>{
  const s=setup();
  s.run("startProjectStudy('test')");
  assert.equal(s.run('reviewQueue.length'),2);
  s.rate('hard');s.rate('easy');
  assert.match(s.review(),/第 1 轮完成/);
  assert.match(s.review(),/再刷一轮（2 词）/);
  assert.match(s.review(),/只刷本轮不熟的词（1）/);
  s.run("continueReview('weak')");
  assert.equal(s.run('reviewRound'),2);
  assert.equal(s.run('reviewQueue[0].word'),'alpha');
  s.rate('easy');
  assert.match(s.review(),/第 2 轮完成/);
  assert.doesNotMatch(s.review(),/只刷本轮不熟的词/);
  s.run("continueReview('all')");
  assert.equal(s.run('reviewRound'),3);
  assert.equal(s.run('reviewQueue.map(w=>w.word).sort().join(",")'),'alpha,beta');
  assert.equal(s.run('state.projects[0].words.every(w=>w.level===3)'),true);
  assert.match(s.document.getElementById('review-progress').textContent,/第 3 轮/);
  s.rate('good');s.rate('easy');
  assert.equal(s.run('Object.values(state.activity)[0]'),5);
  assert.equal(s.run('state.streak'),1);
  assert.equal(JSON.parse(s.storage.get('shici-vocab-v1')).projects.length,2);
});
test('今日待复习刷完后仍可以重刷；刷新本轮不切换词本',()=>{
  const s=setup();s.run('startReview()');
  assert.equal(s.run('reviewQueue.length'),3);
  s.rate('easy');s.rate('easy');s.rate('easy');
  assert.equal(s.run('dueWords().length'),0);
  s.run('continueReview()');
  assert.equal(s.run('reviewQueue.length'),3);
  assert.equal(s.run('reviewRound'),2);
  s.run('restartReviewRound()');
  assert.equal(s.run('reviewRound'),2);
  assert.equal(s.run('reviewIndex'),0);
  assert.equal(s.run('reviewQueue.length'),3);
});
test('无到期词时主动练习；已掌握词本仍可开始；空词库无死循环',()=>{
  const s=setup();s.run("state.projects.forEach(p=>p.words.forEach(w=>w.level=3));startReview()");
  assert.match(s.review(),/开始刷词（4 词）/);
  s.run('continueReview()');assert.equal(s.run('reviewQueue.length'),4);
  s.run("startProjectStudy('test')");assert.equal(s.run('reviewQueue.length'),3);
  s.run('state.projects=[];startReview()');
  assert.doesNotMatch(s.review(),/开始刷词/);
  s.run('continueReview()');assert.equal(s.run('reviewQueue.length'),0);
});
test('重复点击旧卡片不会重复计数',()=>{
  const s=setup();s.run("startProjectStudy('test');var oldWord=reviewQueue[0];revealed=true;rateWord('easy',oldWord);rateWord('easy',oldWord)");
  assert.equal(s.run('reviewIndex'),1);
  assert.equal(s.run('Object.values(state.activity)[0]'),1);
});
