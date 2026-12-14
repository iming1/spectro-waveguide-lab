// Run with node entries/v2/physics.test.cjs. Test the offline page's own functions.
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const assert=require('node:assert/strict');
const test=require('node:test');
const source=readFileSync(join(__dirname,'index.html'),'utf8').split('<script>').at(-1);
const engine=source.split('const $=id')[0];
const {base,plans,pairs,position,orderRows,gratingScan,profile,resolve,trial,validation,designVisible,traceWaveguide,features,identify,library}=
 new Function(engine+';return {base,plans,pairs,position,orderRows,gratingScan,profile,resolve,trial,validation,designVisible,traceWaveguide,features,identify,library}')();
test('±3 级对称，掠射截止，屏上位置与解析解一致',()=>{
 const q={...base,g:300};
 const rows=orderRows(500,q,3);
 assert.equal(rows.length,7);
 assert.equal(rows[0].x,-rows[6].x);
 assert.ok(Math.abs(rows[6].x-q.L*.45/Math.sqrt(1-.45**2))<1e-9);
 assert.equal(position(500,{...q,g:1000},2),null);
 assert.equal(orderRows(780,base,3)[0].status,'截止');
 assert.equal(gratingScan({...base,lambda:780},3,.5).length,0);
});
test('阵列因子首零点与半开口偶数缺级',()=>{
 const zero=gratingScan(base,0,.5);
 assert.equal(zero[300].y,1);
 assert.ok(zero[350].y<1e-20);
 assert.ok(gratingScan(base,2,.5)[300].y<1e-20);
 assert.ok(Math.abs(gratingScan(base,1,.5)[300].y-4/Math.PI**2)<1e-12);
});
test('四组双线 × 三套方案，分量和与独立合成一致',()=>{
 for(const plan of plans)for(const pair of pairs){
  const q={...base,...plan},r=resolve(pair,q,true);
  const full=profile(q,pair.map(l=>[l,1]));
  assert.ok(r.data.every((d,i)=>d.first+d.second===full[i].y&&d.y===full[i].y));
 }
 assert.equal(resolve(pairs[3],{...base,...plans[2]}).ok,true);
 assert.equal(resolve(pairs[3],{...base,D:20,center:380}).inside,false);
});
test('盲测只传位置和光强，空信号拒识',()=>{
 const refs=Object.entries(library).map(([key,r])=>[key,features(profile(base,r.lines),base)]);
 const raw=profile(base,library.Hg.lines).map(({x,y})=>({x,y}));
 assert.equal(identify(raw,refs,base).key,'Hg');
 assert.equal(identify(raw.map(({x})=>({x,y:0})),refs,base).key,'?');
});
test('五组种子低噪声准确率与库外拒识',()=>{
 for(const seed of [42,7,19,217,1001]){
  const rows=trial({...base,seed},true);
  assert.equal(rows.length,20);
  assert.ok(rows.filter(r=>r.actual!=='?'&&r.key===r.actual).length>=12);
  assert.ok(rows.filter(r=>r.actual==='?'&&r.key==='?').length>=4);
 }
});
test('可见光覆盖、误差与 AR 导通',()=>{
 assert.equal(designVisible(base).span,400);
 assert.ok(designVisible({...base,L:300,D:20}).span>214.9);
 assert.ok(validation().length>=5&&validation().every(r=>r.error<=5));
 for(const l of [450,532,635])assert.ok(traceWaveguide(l,base).reflections.length>0);
});
