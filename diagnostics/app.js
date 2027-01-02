"use strict";
const $=x=>document.getElementById(x), icons={
 pulse:"M2 12h5l3-9 4 18 3-9h5",
 home:"m3 10 9-7 9 7v10H15v-7H9v7H3z",
 book:"M12 6Q7 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14",
 cards:"M8 4h11a2 2 0 0 1 2 2v14H8zM4 17H2V2h13M11 9h7m-7 4h4",
 quiz:"M9 5H5v16h14V5h-4M9 3h6v4H9zm-1 10 3 3 5-5",
 user:"M4 20v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2M12 3a4 4 0 1 0 .01 8A4 4 0 0 0 12 3",
 search:"M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6",
 arr:"M4 12h16m-6-6 6 6-6 6",next:"m9 5 7 7-7 7",back:"m15 5-7 7 7 7",ok:"m4 12 5 5L20 6",
 pic:"M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M15 8h.5v.5H15z",
 clock:"M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l4 2",
 star:"M6 3h12v18l-6-4-6 4z",grid:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",shuffle:"M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3",zoom:"M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
 en:"M3 19 9 4l6 15M5 14h8M17 9h4v10h-4z",reset:"M4 9a9 9 0 1 1 1 8M4 4v5h5",close:"m5 5 14 14M19 5 5 19",tip:"M12 8h.1M12 11v6m9-5a9 9 0 1 1-18 0 9 9 0 1 1 18 0"
};
const I=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="ico"><path d="'+icons[k]+'"/></svg>',h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),num=(n,w=2)=>String(n).padStart(w,'0'),H=n=>'H'+num(n,3),ABC='ABCDE',
btn=(a,s,c='',title='',extra='')=>'<button class="'+c+'" data-do="'+a+'" '+(title?'aria-label="'+h(title)+'"':'')+' '+extra+'>'+s+'</button>',cta=(a,s,c='')=>btn(a,s,'cta '+c),link=(a,s)=>btn(a,s,'link'),tap=(a,ic,name,c='')=>btn(a,I(ic),'tap '+c,name),
item=(a,x,title,detail='',after='')=>btn(a,(x?'<span class="n '+(x=='ok'?'ok':'')+'">'+(icons[x]?I(x):x)+'</span>':'')+'<span class="fill"><b>'+h(title)+'</b>'+(detail?'<small>'+h(detail)+'</small>':'')+'</span>'+after+I('next'),'row item'),
paper=s=>'<section class="paper">'+s+'</section>',stack=s=>'<div class="stack">'+s+'</div>',sec=(n,right='')=>'<div class="bar sec"><h2>'+n+'</h2>'+right+'</div>',meta=s=>'<div class="meta">'+s+'</div>',lead=(t,s='')=>'<div class="lead"><h1>'+h(t)+'</h1>'+(s?'<p>'+h(s)+'</p>':'')+'</div>',tag=(s,hot='')=>'<span class="tag '+hot+'">'+h(s)+'</span>',linkRow=(a,n)=>link(a,n+I('next')),meter=(a,b)=>'<div class="progress"><i style="display:block;width:'+(100*a/b)+'%"></i></div>',sticky=s=>'<div class="row sticky">'+s+'</div>',divs=a=>a.join(''),ex=(t,s)=>'<details class="fold"><summary>'+h(t)+'</summary>'+s+'</details>',col=(a,b)=>'<div class="columns"><div>'+a+'</div><div>'+b+'</div></div>',buttons=a=>'<div class="actions">'+a+'</div>',scrolltop=()=>scrollTo(0,0);
const pages=[['home','今天'],['book','图解'],['quiz','刷题'],['cards','背诵'],['user','复盘']],date=new Date(),iso=date.getFullYear()*10000+(date.getMonth()+1)*100+date.getDate(),today=iso<=20261231?0:iso===20270101?1:iso===20270102?2:iso===20270103?3:4;
let data,Q,G,S,C,z,dir=[],imgs,cacheKey,crypt,progress,notice,view,stackNav=[],page=0,sub='home',quiz,ans,state={},storage=true,clock,loading,score,sel=0,filter='',word='',reveal=false;
const save=()=>{try{localStorage.setItem(cacheKey,JSON.stringify(z))}catch{storage=false}}, say=s=>{$('toast').textContent=s;$('toast').classList.remove('hide');clearTimeout(notice);notice=setTimeout(()=>$('toast').classList.add('hide'),2300)},modal=s=>{$('pop').innerHTML=s;if(!$('pop').open)$('pop').showModal()},shut=()=>{for(const id of ['pop','viewer'])if($(id).open)$(id).close()},lesson=p=>G.find(o=>o.p==p),question=id=>Q.find(o=>o.id==id),titleNo=o=>o.n<=64?o.kind+' 级 '+num(o.n):o.n<75?'病例 '+num(o.n-64):(o.n>=77?'旧练习 ':'模拟 ')+(o.n%2?'甲':'乙')+'卷',
photo=(k,t='查看大图')=>!k?'':'<figure>'+btn('img:'+k,'<img data-pic="'+k+'" alt="'+h(t)+'">','picture plate','放大图片')+'<figcaption class="piccap">'+I('zoom')+' 点图放大，左右滑动看细节</figcaption></figure>',
photoCard=(id,title,s,a,ecg=false)=>btn(a,'<span class="img plate"><img data-pic="'+id+'" alt="'+h(title)+'"></span><span class="copy"><small>'+h(s)+'</small><b>'+h(title)+'</b></span>','photoCard'+(ecg?' ecg':'')),
tiles=arr=>'<div class="grid">'+divs(arr.map(a=>photoCard(...a)))+'</div>';
async function decrypt(file){
 const res=await fetch(file+'.bin?v=jan258',{referrerPolicy:'no-referrer'});
 if(!res.ok)throw Error('fetch');
 const buf=new Uint8Array(await res.arrayBuffer()),raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},crypt,buf.slice(12));
 return JSON.parse(new TextDecoder().decode(raw));
}
async function fill(){
 if(!data||!document.querySelector('img[data-pic]'))return;
 if(!imgs){if(loading)return;loading=true;try{imgs=await decrypt('atlas');window.dispatchEvent(new Event('atlasready'))}catch{$('app').querySelectorAll('.plate').forEach(n=>n.classList.add('err'));say('图集载入失败，点图重试')}finally{loading=false}}
 if(imgs)document.querySelectorAll('img[data-pic]:not([src])').forEach(x=>{x.src=imgs[x.dataset.pic];x.parentNode.classList.add('ready')});
}
async function start(){
 let s=location.hash.slice(1);
 if(!/^[\w-]{43}$/.test(s)){locked();return}
 if(!window.crypto?.subtle){locked('请在系统浏览器用 HTTPS 打开个人链接。');return}
 try{
 let raw=Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='),c=>c.charCodeAt(0));cacheKey='clin27-'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)).slice(0,8)).join('-');
 crypt=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);data=await decrypt('review');data.extra=[];try{const file=localStorage.getItem(cacheKey+'-pack');if(file&&await packOK(file))data.extra=JSON.parse(file)}catch{};if(!Array.isArray(data.sets)||data.sets.length!==2||data.sets.some(s=>s.length!==100))throw Error('version');
 Q=[...data.q,...data.sets.flat(),...data.extra];G=data.g;S=[...data.s,...data.legacyS.map((o,i)=>({...o,n:77+i,t:'旧练习 · '+o.t}))];C=data.c;

 z={stats:{},fail:{},mark:{},know:{},read:{},tasks:{},sprint:{},draft:{},mock:{},checks:{},large:false,run:null};
 try{Object.assign(z,JSON.parse(localStorage.getItem(cacheKey)||'{}'))}catch{storage=false}
 migrate(z);history.replaceState({level:0},'');nav('home',false);if('serviceWorker'in navigator){const install=()=>navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{});if(imgs)install();else window.addEventListener('atlasready',install,{once:true})}
 }catch(e){locked(e.name=='OperationError'?'链接不完整，请重新扫个人码。':'暂时没能打开练习。检查网络后重试，或从完整个人链接重新进入。')}
}
function locked(msg='请扫描个人二维码，或粘贴带有 # 的完整个人链接。'){
 $('head').innerHTML='<div class="brand"><span class="logo">'+I('pulse')+'</span>临诊随练</div>';
 $('app').innerHTML='<div class="reader"><div class="hero">'+$('art').innerHTML+'<div class="eyebrow">临床诊断学</div><h1>随身复习册</h1><p>看图理解，合书回想。</p></div>'+paper('<h2>打开个人练习</h2><p class="meta">'+h(msg)+'</p><input class="box" id="pass" type="password" aria-label="完整个人链接" placeholder="粘贴个人链接">'+cta('unlock','进入复习','wide')+'<div class="aux">内容在当前浏览器解密。请保管好你的二维码。</div>')+'</div>';$('dock').classList.add('hide')
}
function markKey(){return view=='read'?'g'+page:view=='write'?'s'+page:view=='play'&&!quiz.result&&quiz.i<quiz.ids.length&&(!quiz.mock||quiz.done)?quiz.ids[quiz.i]:view=='pic'?'f'+page:''}
function header(){
 let id=markKey(),main=pages.some(x=>x[0]==view),menu=divs(pages.map(([k,title])=>btn(k,I(k)+title,'navitem '+(sub===k?'on':''))));
 document.body.classList.toggle('read',!main);document.documentElement.style.setProperty('--txt',z.large?'20px':'17px');
 $('head').innerHTML=(main?btn('home','<span class="logo">'+I('pulse')+'</span>临诊随练','brand'):btn('back',I('back')+'返回','back'))+'<nav class="menu">'+menu+'</nav><div class="tools">'+(id?tap('mark','star',z.mark[id]?'取消收藏':'收藏',z.mark[id]?'on':''):'')+btn('font',z.large?'小字':'大字','tap','切换字号')+tap('search','search','搜索')+'</div>';
 $('dock').innerHTML=menu
}
function snap(){return {view,page,sub,quiz,sel,filter,word,reveal,score,scrollY}}
function nav(where,push=true,run=null){
 shut();if(push){stackNav.push(snap());history.pushState({level:stackNav.length},'')}
 let [to,p='0']=where.split(':');view=to;page=Number(p)||0;filter='';word='';reveal=false;score={};
 if(pages.some(x=>x[0]==to)){sub=to;if(to=='home')page=today}
 if(to=='write'){sel=0;score=z.checks[page]||{}} if(to=='play'){quiz=run;persist()}
 draw();scrolltop()
}
function back(){if(stackNav.length)history.back();else nav('home',false)}
addEventListener('popstate',e=>{if(!data)return;shut();let lvl=e.state?.level??0;if(lvl>=stackNav.length){stackNav=[];nav('home',false);history.replaceState({level:0},'');return}
 let s=stackNav[lvl];stackNav.length=lvl;({view,page,sub,quiz,sel,filter,word,reveal,score}=s);draw();requestAnimationFrame(()=>scrollTo(0,s.scrollY))});
const active=()=>Object.keys(z.fail).filter(k=>z.fail[k]),marks=()=>Object.keys(z.mark).filter(k=>z.mark[k]),doneCount=()=>S.slice(0,76).filter(o=>z.know[o.n]=='yes').length;
const hist=()=>Object.values(z.stats),stat=()=>'<div class="paper stat">'+[['一临已练',refList().filter(x=>z.stats[x.id]).length+' / 111'],['待重做',active().length],['已背熟',doneCount()+' / 76']].map(([k,v])=>'<div><b>'+v+'</b><small>'+k+'</small></div>').join('')+'</div>';
const tasks=[["12.31",40,"先做三道完整英文回忆",[103,104],[137,138,140,139,22],[3],[],"先在 75 页做 137、138、140，遮住解析，指出每题哪个词决定答案。再做两道回忆改编。合书写现病史七项。","g22"],["12.31",40,"胸肺体征与右侧积液",[27,29],[23,33,37,38,39],[1,70],[],"先做五题。合书按视触叩听写大量积液体征。用例 06 串联胸痛和气短，例题是迁移练习，时间紧只背第 01 题。","g27"],["12.31",40,"瓣膜听诊与梨形心",[32,33,36,37],[45,47,48,50,42,43],[4],[],"先在纸上画五个听诊点。做题先圈杂音的时相，再追最响部位。梨形心两问分别答疾病和下一项检查。","g33"],["01.01",40,"腹痛配对与穿孔腹征",[42,43,44],[62,63,64,66,69,81],[8,2],[],"先给每种疼痛配一个部位和节律，再做题。用 5 分钟默写穿孔腹征，对照第 08 题。余下时间回忆腹部视诊。","g42"],["01.01",40,"黄疸病例的三个原问",[16,46,50],[74,76,80],[65],[],"先用 15 分钟写黄疸问诊、蜘蛛痣、移动性浊音，再查三问各漏了什么。例 01 依回忆补写了病史，原问分值为 10、3、2。","g46"],["01.01",40,"病历配伍与英文查体",[9,104,105],[6,7,8,141,142,143,144],[10,15,13],[],"先看记录是为了解决什么问题。做四道英文回忆改编，口述决定选择的动作。用余下时间补黄疸三问里最弱的一问。","g43"],["01.02",40,"心电图与导联配对",[74,78,79,83],[116,117,119,120,121,114,122],[],[],"先遮住提示，按提前的波、P 波和节律读两张练习图，再做导联配对。回忆提到读图考点，配图为教学图。","g78"],["01.02",40,"查体图与神经体征",[19,64,65,68],[18,99,98,103,107,102],[12,5],[],"先看分度界标，再看检查动作、刺激部位与阳性反应。辨认两张图后，默写扁桃体分度和淋巴结描述要点。","g65"],["01.02",40,"通气血流比与少尿",[29,52,92,95],[126,127,85,88,90],[6,14],[],"先说清比值的分子和分母。再按采血结果找酸碱变化，按时间和总量认少尿。最后口述慢阻肺体征、头痛问诊。","g90"],["01.03",40,"只重做错题和犹豫题",[9,78,92],[6,7,116,117,126],[],[],"优先从错题里选昨天没把握的题。没留记录时再做下面五道。每题只写下让自己改变答案的那条证据。","g73"],["01.03",40,"合书写一遍 15＋5",[46,50,44],[],[65,8],[],"限时 15 分钟写黄疸三问，5 分钟写穿孔腹征。核对后只把漏掉的分点重写一遍。两题依据题名 2025 年的一临回忆。","g50"],["01.03",40,"回忆三道英文和四道简答",[103,106],[137,138,140],[1,2,3,4],[],"只看题干，解释英文题中决定判断的一句话。口述积液、腹部视诊、现病史、听诊区，最后只重写最卡的一题。","g35"],["01.04",10,"考前最后一看",[106,107],[],[],[],"只看一条丢过的病例依据、一道英文错题和一张曾认错的图。","g38"]];
const days=[['12.31','英文与胸肺'],['01.01','腹部黄疸'],['01.02','读图查体'],['01.03','错题复盘'],['01.04','考前一看']];
const codes=['','旧卷一','旧卷二','甲卷 C','乙卷 D'];
const formal=n=>n===3||n===4;
function migrate(v){
 v.sprint??={};v.checks??={};
 if(v.layout!=='31'){
   for(let j of [75,76])for(let [obj,prefix]of [[v.draft,''],[v.know,''],[v.mark,'s']]){
    let before=prefix+j,after=prefix+(j+2);if(before in obj){obj[after]=obj[before];delete obj[before]}
   }
   v.layout='31'
 }
 return v
}
const dayItems=n=>tasks.map((t,i)=>i).filter(i=>tasks[i][0]===days[n][0]);
function dayContent(n){
 let daysBar=days.map(([t,k],j)=>btn('day:'+j,'<b>'+t+'</b>'+k,'day '+(n==j?'on':dayItems(j).every(i=>z.sprint[i])?'done':''))).join('');
 let cards=dayItems(n).map(i=>{
  let [dt,min,t,gs,qs,ss,ds,desc,k]=tasks[i];
  let detail=[min+' 分钟',...ds.map(([l,r])=>'D '+l+'–'+r),...(qs.length&&!ds.length?['H '+qs.join('、')]:[])];
  if(i>=9)detail.push(['先找自己的错题','简答 5 分 ＋ 病例 15 分','错题与体征表','只看易混项'][i-9]);
  let thumb='<span class="planimg plate"><img data-pic="'+k+'" alt=""></span>';
  return item('plan:'+i,z.sprint[i]?'ok':thumb,t,detail.join(' · ')).replace('<span class="n ">'+thumb+'</span>',thumb);
 });
 return '<div class="dayline">'+daysBar+'</div>'+stack(divs(cards))
}
const short=(a,ic,s)=>btn(a,I(ic)+s,'tiny');
function home(){
 let first=dayItems(page).find(i=>!z.sprint[i])??dayItems(page)[0];
 let continuing=null,cont=z.run?.ids.every(id=>relevant(question(id)))?z.run:null;
 let hero='<section class="hero">'+$('art').innerHTML+'<div class="eyebrow">一临 · 1 月 4 日期末</div><h1>'+(cont?'接着上次练':days[page][1])+'</h1><p>'+(cont?h(cont.label)+' · 第 '+(cont.i+1)+' 题': ['从三道完整英文回忆开始。','从一条腹痛线索说起。','把报告读成诊断依据。','重做错题，默写黄疸三问。','翻一遍最常漏的词。'][page])+'</p>'+cta(cont?(continuing?'mock:'+continuing.mock:'resume'):'plan:'+first,(cont?'继续答题':'开始这一组')+I('arr'),'cream')+'</section>';
 let left='<section>'+sec('真题优先 · 四天冲刺',link('info','题型与安排'))+dayContent(page)+'</section>'+sec('一临回忆',linkRow('quiz','按年份找题'))+'<div class="shortcut">'+short('set:full','en','完整英文')+short('recall:0','quiz','原问六题')+short('recall:1','cards','近年原问')+short('set:graphs','pic','读图回忆')+'</div><div class="spacer"></div>'+stat();
 let right='<section>'+sec('看图说答案',linkRow('atlas','全部图卡'))+tiles([['g78','提前的一拍为什么宽？','心电图 · 早搏','pic:7',true],['g33','五个点从哪开始？','心脏 · 听诊定位','pic:1'],['g50','浊音在哪里？','腹部 · 叩诊','pic:11'],['g13','低谷降到哪里？','发热 · 热型鉴别','pic:3']])+'</section>'+sec('再练一题')+'<div class="shortcut">'+short('write:65','quiz','黄疸三问')+short('slist:4','cards','病例 15 分')+short('slist:1','book','简答 5 分')+short('set:wr','reset','回忆错题')+'</div>';
 return hero+stack(item('more','book',(data.extra.length?'已加载 258 题':'导入 258 题')+' · 按出处选练','一临原问 / 预防医学答卷 / 三套习题'))+paper('<div class=bar><b>只剩 20 分钟</b>'+linkRow('recall:1','看当年问法')+'</div><p>按题名 2025 年的一临回忆，先写病例，再默写简答。</p>'+buttons(cta('write:65','黄疸三问 · 15 分钟')+cta('write:8','穿孔腹征 · 5 分钟','light')))+col(left,right)+'<div class="foot">一临期末 · 100 道客观题与 2 道主观题　'+btn('info','说明与题源')+'</div>'
}
const glink=n=>{let l=lesson(n),c=C.find(o=>o.p==n);if(l)return item('read:'+n,z.read[n]?'ok':'book',l.t,'图解册 · 第 '+n+' 页');if(c)return item('chapter:'+c.c,'book',c.t,'章末回顾 · 第 '+n+' 页');return item('fast:'+(n==6?2:3),'book',n==6?'七处勘误':'胸肺条件对照','图解册 · 第 '+n+' 页')},
slink=n=>{let o=S[n-1];return item('write:'+n,z.know[n]=='yes'?'ok':n<65?num(n):'cards',o.t,titleNo(o)+' · '+o.points.length+' 项自查'+(z.know[n]=='no'?' · 待复背':''))};
const imgQuiz=[
[85,'提前的那一拍从哪儿来？','沿长Ⅱ比较提前一拍的 P 波、QRS 和后面的间歇。','第 11 个波群提前。QRS 接近平常，之前有提早出现的异形 P′，之后为不完全代偿间歇，支持房性早搏。'],
[33,'五个点从哪开始？','按患者的左右说出顺序，再讲两个第 2 肋间各听哪个瓣。','从心尖区开始，依次到胸骨左缘第 2 肋间的肺动脉瓣区、右缘第 2 肋间的主动脉瓣区、左缘第 3 肋间的主动脉瓣第二听诊区、左缘第 4、5 肋间的三尖瓣区。'],
[68,'屈颈还是伸膝？','从检查者的第一步，判断两个动作分别叫什么。','左图先屈髋屈膝，再试伸膝，是克尼格征检查。右图检查者托头屈颈，观察双髋、双膝是否随之屈曲，是布鲁津斯基征检查。'],
[13,'低谷降到哪里？','从左往右，哪一条曲线的低谷仍高、日内温差却很大？','中图是弛张热。先比较低谷与正常体温，再算 24 小时温差。左图为稽留热，右图发作之间有正常体温期。'],
[86,'看一整行还是看一拍？','沿长Ⅱ从左到右数 R 峰，找形态固定的 P 波。','整条记录 R-R 间期绝对不齐，缺乏正常 P 波，基本心律为心房颤动。看一两拍容易漏掉这种不规则。'],
[81,'哪一行越等越久？','沿每一行比较漏搏前几个 PR 间期。','上图逐渐延长后漏传，符合二度Ⅰ型。下图下传的 PR 基本不变而突然漏传，支持二度Ⅱ型。单凭 2∶1 片段常难分型。'],
[79,'锯齿和心室率怎样配？','看长Ⅱ，两个 QRS 之间有几个心房周期？','连续规则的 F 波提示房扑。约 4 个 F 波对应 1 个 QRS，心房率 300 次/分时心室率约 75 次/分。'],
[78,'为什么这一拍这么宽？','比较长Ⅱ上提前出现的波群与之前的正常波群。','提早的 QRS 宽大畸形，前面没有相关 P 波，随后出现较长的间歇，支持室性早搏。'],
[29,'蓝色区域摸起来怎样？','积液区和它上缘的受压肺，声音怎样变化？','积液区语颤和呼吸音减弱。积液上缘受压的肺有时能听到支气管呼吸音。题干要是改问大量积液区，叩诊可呈实音。'],
[19,'三个位置怎么分度？','先找腭咽弓和咽后壁中线。内缘刚好达到中线，该归哪一度？','图中从左到右依次为Ⅰ、Ⅱ、Ⅲ度。超过腭咽弓还没到中线是Ⅱ度，达到或越过中线为Ⅲ度。'],
[70,'第一只手为什么要压？','先说如何让液体聚到一起，再说另一只手能摸到什么。','压髌上囊，让液体聚到髌骨深面。按髌骨有碰撞感，松开又浮起，支持膝关节积液。'],
[50,'浊音在中间还是两侧？','看右边两张腹部分区图。哪一种浊音随体位改变？','右图为游离腹水，仰卧时中间鼓、两侧浊。改变体位，液体流向低处，浊音区随之移动。左侧分区图为巨大卵巢囊肿，浊音居中且相对固定。'],
[16,'棉签压在哪里？','左图的中心和周围细小血管是什么关系？','压住中央小动脉，周围分支褪色，松压又充盈。出血点的血在血管外，按压时不会这样变化。'],
[32,'心腰饱满还是凹陷？','先看左心缘，再配一条听诊表现。','梨形心可联系二尖瓣狭窄，心尖区舒张期隆隆样杂音。靴形心可联系主动脉瓣关闭不全，胸骨左缘可闻舒张早期递减型杂音。'],
[73,'四大格有多久？','纸速为 25 mm/s，节律规则，相邻 R 峰隔 4 大格。','横向一大格是 0.20 秒，四大格就是 0.80 秒。60 除以 0.80，心率约 75 次/分。'],
[90,'凹下去和变窄各看什么？','把流量容积环的形状与一秒率、肺总量配对。','呼气支向下凹提示气流受限，结合一秒率。环变窄要核实肺总量，只有 FVC 低还不能确认限制性障碍。']
];
function pic(){let [p,t,q,x]=imgQuiz[page];return meta('读图自测　'+(page+1)+' / '+imgQuiz.length)+lead(t,q)+photo('g'+p,t)+(reveal?'<div class="article call">'+h(x)+'</div>'+glink(p):'')+sticky(cta('pic:'+((page+1)%imgQuiz.length),'换一张','line')+cta('reveal',reveal?'收起答案':'核对思路'))}
function atlas(){
 let a=filter?G.filter(o=>o.im&&(filter=='all'||o.c==filter)).map(o=>[o.im,o.t,C[o.c-1].name+' · p.'+o.p,'read:'+o.p,o.c==9]):imgQuiz.map(([p,t],i)=>['g'+p,t,'读图 '+num(i+1),'pic:'+i,p>72&&p<87]);
 return lead('临床读图室','先在心里说出看见了什么，再翻答案。点图可以放大。')+segments([['','自测 16 组'],['all','全部图解'],[9,'心电图'],[4,'心脏'],[3,'胸肺'],[5,'腹部'],[2,'头颈'],[7,'神经'],[10,'肺功能']])+ '<div class="gallery">'+divs(a.map(o=>photoCard(...o)))+'</div>'
}
function segments(a){return '<div class="seg">'+a.map(([k,t])=>btn('filter:'+k,h(t),'pill '+(filter==k?'on':''))).join('')+'</div>'}

const gb=n=>G.filter(o=>o.c==n),qb=n=>Q.filter(o=>o.c==n&&o.id[0]=='H'),hs=()=>Q.slice(0,144),rows=xs=>xs.map(([k,v])=>'<div class="itemline"><b>'+h(k)+'</b>'+h(v)+'</div>').join(''),fastrow=(i)=>item('fast:'+i,'book',data.r[i].t,['主观题册 · 48','主观题册 · 49','图解册 · 6','图解册 · 109','图解册 · 110'][i]+' 页'),
chapters=q=>stack(C.map(({c,name})=>{let l=q?qb(c):gb(c),cnt=l.filter(o=>q?z.stats[o.id]:z.read[o.p]).length;return item(q?'set:c'+c:'chapter:'+c,cnt==l.length?'ok':num(c),name,q?l[0].id+' – '+l.at(-1).id:l.length+' 个主题 · 第 '+l[0].p+' 页起','<em>'+cnt+'/'+l.length+'</em>')}).join(''));
function book(){
 return lead('图解复习','89 个主题。读懂一个体征，就去做一道相关题。')+col('<section>'+sec('按系统学',linkRow('atlas','去看图'))+chapters(false)+'</section>','<section>'+sec('先从一张图开始')+tiles([['g29','积液和实变','胸肺 · 29 页','read:29'],['g79','房扑和房颤','心电图 · 79 页','read:79',true],['g46','胆红素往哪走','消化 · 46 页','read:46'],['g50','腹水怎样叩','腹部 · 50 页','read:50']])+'</section>'+sec('考前速览')+stack([0,1,2,3,4].map(fastrow).join('')))
}
function chapter(){
 let c=C[page-1],v=c.v;
 return lead(c.name,c.t)+stack(gb(page).map(o=>glink(o.p)).join(''))+'<br>'+sec('合书试一试')+paper('<div class="article">'+v.slice(0,3).map(x=>'<p>'+h(x)+'</p>').join('')+(page==9?buttons(linkRow('pic:0','图一')+linkRow('pic:4','图二')):'')+'<p>'+h(v[4])+'</p><p>'+h(v[5])+'</p>'+ex('核对甲、乙两问','<p>'+h(v[6])+'</p>')+ex(v[7],'<p>'+h(v[8])+'</p>')+'</div>')+sticky(cta('set:c'+page,'练本章 '+qb(page).length+' 题 '+I('arr')))
}
const emph=s=>{let r=s.indexOf(' ');return r>0&&r<12?'<b>'+h(s.slice(0,r))+'</b>　'+h(s.slice(r+1)):h(s)}
function read(){
 let o=lesson(page),l=Q.filter(x=>x.id[0]=='H'&&x.gp==page),i=imgQuiz.findIndex(x=>x[0]==page),next=lesson(page+1),rr=o.notes;
 return meta(C[o.c-1].name+'　/　图解册第 '+page+' 页')+lead(o.t)+tag(o.badge)+
 '<div class="article"><p>'+h(o.intro)+'</p>'+photo(o.im,o.t)+paper(rows(o.rows))+rr.map(a=>a.length<22?'<h3>'+h(a)+'</h3>':'<p>'+emph(a)+'</p>').join('')+'</div>'+
 (i<0?'':(page==85||page==86?ex('看读图答案','<p>'+h(imgQuiz[i][3])+'</p>'):'')+cta('pic:'+i,'用这张图考自己','wide light'))+meta(h(o.src))+buttons(linkRow('chapter:'+o.c,'回到本章')+linkRow(next?'read:'+next.p:'chapter:'+o.c,next?'下一节':'章末自测'))+
 sticky(cta('readmark',z.read[page]?'✓ 已读懂':'标为已读懂','line')+cta('set:'+(l.length?'p'+page:'c'+o.c),l.length?'练相关 '+l.length+' 题':'练本章题'))
}
function fast(){
 let o=data.r[page];return lead(o.t)+meta('点一行揭开答案，再点一次合上。')+o.v.map(a=>typeof a=='string'?'<p style="margin:14px 0">'+h(a)+'</p>':paper(a.length==1?a[0].map(h).join(' · '):a.slice(page==4?0:1).map(r=>ex(r[0],r.slice(1).map((cell,i)=>'<p>'+(page==4?'':'<em>'+h(a[0][i+1])+'</em>')+h(cell)+'</p>').join(''))).join(''))).join('')+linkRow('fast:'+((page+1)%5),'下一张对照表')
}
function groupName(i){return i<=12?'英文 A1':i<=43?'中文 A1':i<=63?'A2 短病例':i<=78?'B1 配伍':i<=98?'A3 病例组':'阅图'}
function trainingTip(i){
 return i<=12?'模拟练习 · 先找问法，再认部位和体征':i<=43?'先圈出定义、部位、时间或单位':i<=63?'抓住病程、阳性体征和关键阴性表现':i<=78?'先读共用选项，找出它们在哪一步分开':i<=98?'同一病史分两问，按每问的目标重新取证':'先认检查，再说出图中的两条依据'
}
const ranges={eng:[1,12],cn:[13,43],a2:[44,63],b1:[64,78],a3:[79,98],pic:[99,100]};
const rule='孟老师说明十几道英文题在 43 道 A1 内。具体道数未公布，每套按 12 道模拟。';
const examRule=()=>'<div class="examrule">'+[['A1','43','34.4'],['A2','20','16'],['B1','15','12'],['A3','20','16'],['阅图','2','1.6']].map(([k,m,v])=>'<div><b>'+k+'</b><span>'+m+' 题</span><small>'+v+' 分</small></div>').join('')+'</div><p class="flash">客观题每题 0.8 分，共 80 分。简答 1 题 5 分，病例分析 1 题 15 分。'+rule+'</p>';
const mockRow=n=>{let run=z.mock[n];return item('mock:'+n,'clock',codes[n]+(formal(n)?' · 100 + 2':' · 历史练习'),run?run.done?formal(n)?resultLine(run):'旧版记录 · '+run.total+' / 50 分':'作答中 · 已选 '+Object.keys(run.picks).length+' 题':n==3?'选做 · 建议 100 分钟':n==4?'先拆组练，也可再做整卷':'旧版 50 道单选')};
const relevant=o=>['完整回忆','回忆改编'].includes(data.history[o.id]?.tier);
const refList=()=>hs().filter(relevant);
function originMenu(){
 return stack(item('set:full','en','先做 3 道完整回忆','H137、138、140 · 保留英文原选项')+
 item('recall:0','book','按当年选项口答','4 道有题干，2 道有残句 · 对照题解第 79 页')+
 item('recall:1','cards','一临 2025 年回忆','病例 10＋3＋2、简答 5 分和选择题线索')+
 item('recall:2','book','2022 至 2024 年回忆','一临相关段落 · 抽背七组')+
 item('set:y25','quiz','题名 2025 · 16 道关联练习','回忆改编 · 发于 2026 年 3 月 24 日')+
 item('set:ref','quiz','一临相关 · 全部 111 道','3 道完整回忆，108 道按线索改编')+
 item('years','grid','按年份查来源','分场记录，学院待核的另列'))
}
function recall(){
 const first=page===0,base=page===2?7:0;
 let title=first?'保留选项的六道回忆':page===1?'题名 2025 · 一临':'2022–2024 · 一临相关';
 let s=lead(title,first?'选项依回忆顺序。拼写和标点已整理，后两道保留残句。先口答，再展开。':'只把资料中留下的考点当作回忆。为方便口述，部分问句和鉴别条件由整理者补写。');
 if(first)s+=meta('第 925 篇第 2 页图、第 1629 篇第 2–3 页。部分考点和 H 题重复，按当页的选项核对。');
 else s+=meta(page===1?'第 2392 篇第 2 页末至第 3 页 · 2026 年 3 月 24 日。回忆小分仅适用于当年。':'第 1629 篇一临临床、法医、麻醉段，第 1252 篇一临、法医段，第 925 篇一临、麻醉段。');
 if(page===1)s+=buttons(cta('write:65','写病例三问 · 15 分')+cta('write:8','写穿孔腹征 · 5 分','light'));
 return s+(first?data.originals:data.recall.slice(base,base+7)).map((row,j)=>{
 let [q,opts,a,x,n,y]=row;
 return paper(first?meta(num(j+1)+' · '+h(y)+' 年 · '+(j<4?'保留题干及选项':'残句与选项'))+'<h3>'+h(q)+'</h3>'+opts.map((v,k)=>'<p>'+ABC[k]+'　'+h(v)+'</p>').join('')+ex('核对答案','<p><b>'+ABC[a]+'　'+h(opts[a])+'</b></p><p>'+h(x)+'</p>'+linkRow('set:'+H(n),'对照 '+H(n))):meta(h(q))+'<h3>'+h(opts)+'</h3>'+ex('看参考答法','<p>'+h(a)+'</p>'+meta(h(x))))
 }).join('')+buttons(linkRow('recall:'+((page+1)%3),'下一组回忆')+linkRow('quiz','按年份选题'))
}
const labels={U:'优先 · 胸腹与心电血气',G:'军医独立录入',B:'精品其余新题',F:'一临相关 · 保留选项',R:'个人史原问',V:'预防医学类 A 卷',J:'军医含同题干 · 与精品交叉',P:'精品',W:'人卫',T:'必做 · 一临近期回忆考点',L:'补充 · 跨专业精选',A1:'A1',B1:'B1',A2:'A2',A3:'A3',N:'新增未做 · 每次十题'};
function selectExtra(k){
 const e=data.extra;
 if(k=='F')return ['H137','H138','H140','R004'].map(question);
 if(k=='T')return refList().filter(o=>o.yr.includes('25'));
 if(k=='L')return [9,10,11,12,17,18,19,97,98,99,102,103].map(n=>question('V'+num(n,3)));
 if(k=='N')return e.filter(o=>!z.stats[o.id]).slice(0,10);
 if(k==='J')return e.filter(o=>o.id[0]==='J'||o.yr.includes('军医同题干'));if(k==='P')return e.filter(o=>'PK'.includes(o.id[0]));if(k==='G')return e.filter(o=>o.id[0]==='J');if(k==='B')return e.filter(o=>o.id[0]==='K'&&!o.yr.includes('军医同题干'));if(k==='U')return e.filter(o=>['J060','K4020','K3011','K7031','K7036','K5028','W401','W402','W403','W404','W405','V097','V098'].includes(o.id));return e.filter(o=>k.length===1?o.id[0]===k:o.kind===k)
}
async function packOK(s){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('')==='f833114a9e2e91815bdda6a665fb19cfba0b390d91e71600ea978b32311a02ea'}
function importPanel(){return lead('导入个人题库','把 258 题 JSON 保存到手机文件，再点下方按钮。仅在本浏览器读取，原站学习进度保留。')+paper('<label class="cta wide">选择题库文件<input hidden id="xp" type="file" accept=".json,application/json"></label><p id="xpstatus">导入一次即可。换设备或清除浏览器数据后需要重新导入。</p>')+sec('现在就能练')+originMenu()}
document.addEventListener('change',async e=>{if(e.target.id!=='xp')return;let f=e.target.files[0];if(!f)return;try{let s=await f.text();if(!(await packOK(s))){$('xpstatus').textContent='请选配套的 258 题 JSON 原文件。';return}localStorage.setItem(cacheKey+'-pack',s);data.extra=JSON.parse(s);Q=[...data.q,...data.sets.flat(),...data.extra];draw();say('已保存在本机')}catch{$('xpstatus').textContent='本机存储不足或读取受限，请在系统浏览器重试。'}});
function more(){if(!data.extra.length)return importPanel();
 let group=ks=>stack(ks.split(' ').map(k=>{let l=selectExtra(k);return item('set:extra'+k,'quiz',labels[k],l.filter(o=>z.stats[o.id]).length+' / '+l.length+' 已练')}).join(''));
 return lead('原问与补充练习','先做一临，再补薄弱处。共 258 道扩充题，含首批 94 道，重复出现的题目共享记录。')+
 sec('只剩半小时')+group('F T L')+sec('按出处')+meta('军医含 87 道精品同题干，答案与选项按精品版。来源数字有交叉。')+group('U N R V J G W P B')+sec('按新增题型')+group('A1 B1 A2 A3')+
 sec('复用原图与英文')+stack(item('set:en','en','英文 13 题','完整回忆 3 道，其余为回忆改编')+item('set:graphs','pic','读图 4 题','按回忆配图'))+
 sec('主观题回查')+stack(slink(1)+slink(4)+slink(65))+meta('同题干表示两本习题有相同问法，选项可能不同。年份与专业看题头。')+buttons(linkRow('user','复盘与进度'))
}
function bank(){
 let drills=Object.entries(ranges).map(([k,[a,b]])=>item('set:D'+k,k=='eng'?'en':k=='pic'?'pic':'quiz',groupName(a)+'　'+(b-a+1)+' 题',trainingTip(a))).join('');
 let left=(z.run?item('resume','arr','接着做 · '+z.run.label,'第 '+(z.run.i+1)+' / '+z.run.ids.length+' 题')+'<br>':'')+stack(item('more','book',(data.extra.length?'已加载 258 题':'导入 258 题')+' · 按来源与题型筛选','个人史原问、跨专业和题库'))+originMenu()+sec('查漏补缺')+stack(item('set:en','en','13 道英文回忆相关题','完整 3 道，回忆改编 10 道')+item('set:graphs','pic','按回忆练读图','扁桃体、病理征和心电图 · 练习配图')+item('set:wr','reset','重做一临相关错题','只从一临回忆和改编里取题')+item('set:star','star','我的收藏'));
 let right=sec('分章 · 全部 144 题')+chapters(true)+'<br>'+ex('选做 · 两套模拟与分组练习',examRule()+stack(mockRow(3)+mockRow(4))+sec('乙卷专项')+stack(drills))+ex('旧版记录与练习',stack(mockRow(1)+mockRow(2)+slink(77)+slink(78)));
 return lead('一临真题与回忆','同一场的多份回忆合并看。做完后，对照原线索和补写条件。')+col(left,right)
}
function plan(){
 let [dt,min,t,gs,qs,ss,ds,desc]=tasks[page];
 let body=meta(dt+'　/　建议 '+min+' 分钟')+lead(t,desc);
 if(page===0)body+=buttons(cta('set:full','先做三道完整回忆')+linkRow('recall:0','看保留选项的六题'));
 if(page===9||page===12)body+=stack(item('set:wr','reset','再做一临回忆错题','只复习自己犹豫或做错的题'));
 if(page===0){qs=qs.slice(3);body+=sec('接着做两道改编')+item('set:pair','quiz','H139、022','比较原句与补充条件')}else if(qs.length)body+=sec(page===9?'没留错题时做这五道':'本组练习')+item('set:day'+page,'quiz','H'+qs.map(n=>num(n,3)).join('、'),'依次作答 · 核对回忆线索');
 if(ss.length)body+=sec('合书写要点')+stack(ss.map(slink).join(''));
 if(gs.length)body+=sec('有疑问时看图解')+stack(gs.map(glink).join(''));
 if(page===12)body+=sec('考前回顾')+stack(fastrow(0)+fastrow(1));
 return body+sticky(cta('done',z.sprint[page]?'取消完成标记':'这组学完了 '+I('ok'),z.sprint[page]?'light':''))
}


function years(){return lead('按回忆年份练习','一题可关联多个年份。题名 25 年的回忆发表于 2026 年，学院未确认的另列。')+stack(['25','24','23','22','20末','20初','26'].map(k=>item('set:y'+k,'quiz',k=='26'?'2026 · 学院待核':'20'+k.slice(0,2)+' 年'+k.slice(2),hs().filter(o=>o.yr.includes(k)).length+' 道关联题')).join(''))+'<br>'+meta('2021 年一临技能考试单列，未计入本组理论回忆。所列数量用于练习，不能换算为考试频率。')}
function cards(){
 return lead('合书背诵','病例分析 15 分，简答 5 分。先做题名 2025 年的一临两题。')+buttons(cta('write:65','黄疸三问 · 15 分')+cta('write:8','穿孔腹征 · 5 分','light'))+paper('<b>病例问诊断依据时</b><p>先看小问。把病史、查体和辅助检查各挑一条，说明它们怎样支持诊断。鉴别时写出另一种可能，指出哪里不符，再选一项能分清两者的检查。</p>'+buttons(linkRow('write:70','例 06 · 胸腔积液')+linkRow('write:65','例 01 · 肝硬化')+linkRow('write:71','例 07 · 慢阻肺')))+col('<section>'+sec('按优先级背')+stack(item('slist:1','01','核心默写','S 级 · 15 题 · 从胸腔积液开始')+item('slist:2','02','重点变式','A 级 · 30 题')+item('slist:3','03','补充提纲','B 级 · 19 题')+item('slist:4','04','病例分析','10 例 · 每例 15 项自评')+item('slist:5','reset','我还要再背','已标记 '+S.filter(o=>z.know[o.n]=='no').length+' 题'))+'</section>',sec('先看图，再默写')+tiles([['m7','五个听诊区','第 04 题','write:4'],['m16','移动性浊音','第 13 题','write:13']])+'<br>'+sec('选做模拟 · 每套 20 分钟')+meta('可独立作答，草稿和整卷分开保留。')+stack(slink(75)+slink(76)+fastrow(0)+fastrow(1)))
}
function slist(){let a=page==5?S.filter(o=>z.know[o.n]=='no'):S.filter(o=>o.kind==['','S','A','B','病例'][page]);return lead(['','核心默写','重点变式','补充提纲','病例分析','待复背'][page],a.length+' 题，任选一题开始。')+(a.length?stack(a.map(o=>slink(o.n)).join('')):empty('还没有待复背的题。读完答案后点“再背一次”即可加入。','cards'))}
function write(){
 let o=S[page-1],long=page>=65,ps=Object.keys(score).length,prompt=long?'<p class="scr">'+h(o.pre.replace(/^先遮住答案 /,''))+'</p>':ex('卡住了，给我一点提示','<p>'+h(o.hint)+'</p><p>'+h(o.pre)+'</p>');
 let pts=o.points.map((v,i)=>{let info=o.parts?.find(a=>a[0]==i);
 return (info?'<h3>'+h(info[1])+'</h3>':'')+btn('point:'+i,'<span class="sq">'+(score[i]?'✓':num(i+1))+'</span><span>'+(!long?emph(v):h(v))+'</span>','point '+(score[i]?'yes':''),'自查 '+(i+1),'aria-pressed="'+!!score[i]+'"')}).join('');
 let self='<div class="bar"><h2>逐条核对</h2><b id="cnt" class="green">'+ps+' / '+o.points.length+'</b></div><p class="flash">'+(long?'按训练标准，每个编号自评 1 分。':'勾选刚才说对的要点。条数用于自查。')+'</p><div class="stack">'+pts+'</div>'+photo(o.im,o.t)+o.notes.map(s=>'<p>'+emph(s)+'</p>').join('')+meta(h(o.src));
 return meta(titleNo(o)+(page>=77?'　/　旧版训练　':'　/　主观题册第 '+o.p+' 页　')+(z.know[page]=='yes'?'已背熟':z.know[page]=='no'?'待复背':''))+lead(o.t)+'<div class="article">'+(long?'<div class="call">'+h(o.hint)+'</div>':'')+prompt+
 '<textarea class="box" id="draft" placeholder="可以直接口述，也可以在这里写关键词。草稿仅留在本机。">'+h(z.draft[page]||'')+'</textarea>'+meta('建议用时 '+(page>76?'25 分钟':page>74?'20 分钟':long?'15 分钟':page===8?'5 分钟':'90 秒')+'　'+link('timer','开始计时')+'　<b id="clock"></b>')+
 (reveal?self:'')+'</div>'+(!reveal?cta('reveal','展开分点答案','wide'):'')+buttons((page>1?link('write:'+(page-1),'上一题'):'')+(page<76?linkRow('write:'+(page+1),'下一题'):'')+link('cards','返回背诵'))+
 (reveal?sticky(cta('learn:no','再背一次','line')+cta('learn:yes','记住了 '+I('ok'))):'')
}
function empty(s,action='quiz'){return paper('<p>'+h(s)+'</p>'+linkRow(action,action=='cards'?'去背诵':'去刷题'))}
function newSet(k){
 let items=hs(),lbl='练一练',n=Number(k.slice(1));
 if(k.startsWith('extra')){let v=k.slice(5);items=selectExtra(v);lbl=labels[v]} else if(k=='full'){items=items.filter(o=>data.history[o.id].tier=='完整回忆');lbl='三道完整回忆'}
 else if(k=='pair'){items=[question('H139'),question('H022')];lbl='英文回忆改编'}
 else if(k=='ref'){items=refList();lbl='一临回忆相关'}
 else if(k=='wr'){items=refList().filter(o=>z.fail[o.id]);lbl='一临回忆错题';if(!items.length){say('没有一临回忆错题，可以做今日关联题');return}}
 else if(k=='graphs'){items=[18,99,116,117].map(n=>question(H(n)));lbl='看图 · 回忆改编'}
 else if(k=='random'){for(let j=items.length-1;j>0;j--){let m=Math.floor(Math.random()*(j+1));[items[j],items[m]]=[items[m],items[j]]}items=items.slice(0,5);lbl='随机五题'}
 else if(k=='en'){items=items.filter(o=>o.en);lbl='英文专项'}
 else if(k=='fresh'){items=items.filter(o=>!z.stats[o.id]).slice(0,10);lbl='未做题'}
 else if(k=='wrong'||k=='star'){let l=k=='wrong'?active():marks();items=l.map(question).filter(Boolean);lbl=k=='wrong'?'错题回练':'收藏题'}
 else if(k.startsWith('day')){n=Number(k.slice(3));items=tasks[n][4].map(i=>question(H(i)));lbl=tasks[n][2]}
 else if(ranges[k.slice(1)]&&k[0]=='D'||k.startsWith('block')){let [a,b]=k.startsWith('block')?k.slice(5).split('-').map(Number):ranges[k.slice(1)];items=data.sets[1].slice(a-1,b);lbl='乙卷 · '+groupName(a)}
 else if(k[0]=='c'){items=qb(n);lbl=C[n-1].name}
 else if(k[0]=='p'){items=items.filter(o=>o.gp==n);lbl='图解第 '+n+' 页'}
 else if(k[0]=='y'){items=items.filter(o=>o.yr.includes(k.slice(1)));lbl='回忆练习 · '+k.slice(1)}
 else {items=[question(/^[HABCDVRJPWK]/.test(k)?k:H(+k))].filter(Boolean);lbl=items[0]?.id||'分章练习'}
 if(!items.length){say(k=='star'?'在答题页点右上角书签收藏题目':k=='wrong'?'还没有错题。犹豫的题也能手动加入。':'这组已经全部完成');return}
 enter({ids:items.map(x=>x.id),i:0,picks:{},label:lbl})
}
function enter(run){nav('play',true,run)}
function persist(){if(quiz.mock)z.mock[quiz.mock]=quiz;else if(!quiz.done)z.run=quiz;save()}
const names=['简答','病例分析'],weights=[5,15];
const ptsFor=(r,j)=>Array.from({length:weights[j]},(_,i)=>!!r.self[j*5+i]).filter(Boolean).length;
const fmt=t=>String(Math.round(t)/10);
function resultLine(r){
 return r.scored.every(Boolean)?'总分 '+fmt(8*r.total+10*(ptsFor(r,0)+ptsFor(r,1)))+' / 100':'客观 '+fmt(8*r.total)+' / 80 · 主观待自评'
}
function presentExam(n){
 let r=z.mock[n];
 if(r&&!r.done){enter(r);return}
 modal(lead('模拟 · '+codes[n],'客观 80 分，主观 20 分')+examRule()+'<p>训练计时 100 分钟，建议客观 80 分钟，简答 5 分钟，病例分析 15 分钟。可随时点题号切换，交卷后按要点自评。离开后继续计时，到时自动交卷。</p>'+(r?cta('review:'+n,'查看上次 · '+resultLine(r),'wide light'):'')+cta('startmock:'+n,r?'重做并替换本卷记录':'开始计时','wide')+link('close','稍后再做'))
}
function startExam(n){
 shut();let full=formal(n);
 enter({ids:Q.filter(o=>o.id[0]=='ABCD'[n-1]).map(o=>o.id),i:0,label:codes[n]+' · 模拟',mock:n,picks:{},answers:['',''],scored:[false,false],self:{},until:Date.now()+(full?6000000:3000000)})
}
function subjectLinks(){
 return stack(names.map((title,j)=>{
 let status=quiz.answers[j].trim()?'有草稿':'未填草稿';
 if(quiz.done)status=quiz.scored[j]?ptsFor(quiz,j)+' / '+weights[j]+' 分':'逐点自评';
 return item('jump:'+(100+j),quiz.scored[j]?'ok':'cards',(101+j)+'　'+title+'　'+weights[j]+' 分',status)
 }).join(''))
}
function report(){
 let kinds=['A1','A2','B1','A3','阅图'];
 let lines=kinds.map(k=>{
 let qs=quiz.ids.filter(id=>question(id).kind==k),num=qs.filter(id=>question(id).a===quiz.picks[id]).length;
 return btn('jump:'+quiz.ids.indexOf(qs[0]),'<b>'+k+'</b><span>'+num+'/'+qs.length+'</span><small>'+fmt(8*num)+' 分</small>')
 }).join('');
 let o=quiz.ids.slice(0,12).filter(id=>question(id).a===quiz.picks[id]).length;
 return lead(quiz.label+' · 已交卷',resultLine(quiz))+sec('主观题　20 分')+subjectLinks()+meta('每项自评 1 分，勾完两题并确认后显示总分。小分供训练使用。')+sec('客观题　'+fmt(quiz.total*8)+' / 80 分')+paper('<div class="examrule">'+lines+'</div>'+meta('答对 '+quiz.total+' / 100 题。英文 A1 模拟答对 '+o+' / 12，已计入 A1。')+meter(quiz.total,100)+meta('点题号看解析，红色是答错或未答的题。')+gridRun())+buttons(cta('jump:0','逐题复盘')+cta('set:wrong','重做错题','light')+linkRow('home','回到今天'))
}
function subjectPage(){
 let {i,done,mock,answers,scored,self}=quiz,j=i-100,o=S[71+mock],p=j?o.casePrompt:o.shortPrompt;
 let header='<div class="bar">'+tag(codes[mock]+' · 模拟')+'<div class="row">'+(done?'':'<b id="clock"></b>')+link('grid',I('grid')+' '+(i+1)+' / 102')+'</div></div>'+meter(i+1,102);
 let body=sec((101+j)+'　'+names[j]+' · '+weights[j]+' 分')+'<div class="scr">'+h(p)+'</div><textarea class="box examdraft" id="examDraft" aria-label="'+names[j]+'草稿" '+(done?'readonly':'')+' placeholder="在此分点作答，自动保存在本机。也可以在纸上作答。">'+h(answers[j])+'</textarea>';
 if(done){
 let points=o.points.map((s,k)=>{
 if((k<5)==!!j)return '';
 let head=o.parts.find(([i])=>i===k);
 return (head?'<h3>'+h(head[1])+'</h3>':'')+btn('self:'+k,'<span class="sq">'+(self[k]?'✓':num(k+1-j*5))+'</span><span>'+h(s)+'</span>','point '+(self[k]?'yes':''),'','aria-pressed="'+!!self[k]+'"')
 }).join('');
 body+=meta('主观题册第 45–47 页 · 按写出的内容勾选，每项 1 分。训练自评可修订。')+stack(points);
 }else body+=meta('建议用时 '+weights[j]+' 分钟 · 交卷后自评');
 let tail=done?cta('results','看成绩','line')+cta('confirmScore',(scored[j]?'已核对 ':'确认 ')+ptsFor(quiz,j)+' / '+weights[j]+' 分'+(j?'':'，下一题')):cta('jump:'+(i-1),'上一题','line')+(j?cta('submit','检查并交卷'):cta('jump:101','写病例分析'));
 return header+'<div class="article">'+body+'</div>'+sticky(tail)
}
function locationOf(o){
 let a=o.id[0];if(o.extraSource)return h(o.extraSource);if('VRJPWK'.includes(a))return '见题头来源 · '+(a==='V'?'按答卷试题答案核对':a==='R'?'原问复习':'参考作答');
 return 'AB'.includes(a)?'历史练习 · 旧卷'+(a=='A'?'一':'二'):('CD'.includes(a)?(a=='C'?'甲卷':'乙卷')+'模拟 · '+h(o.origin)+'　':'')+(o.p?'题解册第 '+o.p+' 页':'')
}
function translate(o){
 let cues={
 H022:'irritative dry cough 刺激性干咳。先看咳嗽性质，再看有没有持续声嘶。',
 H045:'higher-pitched 音调更高，shorter 时限更短。要看清是在用 S2 和 S1 比。',
 H090:'platelet dysfunction 血小板功能障碍，关注皮肤和黏膜出血。',
 H098:'middle abdominal reflex 中腹壁反射，找脐平面。',
 H102:'先区分病理反射和脑膜刺激征。看检查者是刺激足底，还是牵拉脑膜。',
 H137:'with sputum 有痰，读到 is called 要回答咳嗽类型。',
 H138:'exacerbated 是加重，recumbent 是卧位，注意题干问的变化方向。',
 H139:'measuring blood pressure 测血压，听诊法找 Korotkoff sounds。',
 H140:'oncotic pressure 胶体渗透压，hydrostatic pressure 静水压，permeability 通透性。',
 H141:'lowest 是最低，先看时间再看生理波动。',
 H142:'rib fracture 肋骨骨折。palpation 用手触诊，寻找局部压痛。',
 H143:'epigastric pain 上腹痛。看进食后是减轻还是加重。',
 H144:'pathological reflex 病理反射，先把检查动作与阳性反应配上。',
 C001:'unprompted history 自主叙述 → What brings you in today? 今天因为什么来就诊？',
 C002:'returns to normal 回到正常体温 → intermittent 间歇热',
 C003:'after coughing 咳后、frothy 泡沫状 → hemoptysis 咯血',
 C004:'tactile fremitus 语颤增强 → 支气管通畅的 lobar consolidation 肺叶实变',
 C005:'first heart sound 第一心音 → closure of AV valves 房室瓣关闭',
 C006:'radiating to the neck 向颈部传导 → aortic stenosis 主动脉瓣狭窄',
 C007:'solute draws water 溶质吸水 → osmotic diarrhea 渗透性腹泻',
 C008:'releasing pressure 松手时出现疼痛 → rebound tenderness 反跳痛',
 C009:'hard to defer 难以推迟排尿 → urgency 尿急',
 C010:'at the umbilicus 脐平面 → middle abdominal reflex 中腹壁反射',
 C011:'5th ICS 第 5 肋间，MCL 锁骨中线 → V4 在左侧',
 C012:'obstructive 阻塞性 → 看一秒率是否低于 lower limit of normal 正常下限',
 D001:'chief complaint 主诉 → chest pain for two hours 胸痛 2 小时',
 D002:'lying flat 平卧加重、sitting up 坐起缓解 → orthopnea 端坐呼吸',
 D003:'peripheral lung fields 肺外周 → vesicular breath sounds 肺泡呼吸音',
 D004:'inspiratory stridor 吸气性喉鸣 → upper airway 上气道',
 D005:'simultaneous 同时测量 → 心尖心率减桡动脉脉率即 pulse deficit 脉短绌的差值',
 D006:'holosystolic 全收缩期、left axilla 左腋下 → mitral regurgitation 二尖瓣关闭不全',
 D007:'solids first, then liquids 先固体后液体 → 管腔变窄所致的 dysphagia 吞咽困难',
 D008:'black, tarry 黑色、柏油样 → melena 黑便',
 D009:'recurrent hemarthrosis 反复关节腔出血 → coagulation factor 凝血因子',
 D010:'finger-to-nose 指鼻试验 → intention tremor 意向性震颤',
 D011:'ventricular depolarization and repolarization 心室除极和复极 → QT 间期',
 D012:'ventilation stops 通气停止，血流仍在 → 分子趋近零，V/Q 趋近零'
 };
 return cues[o.id]?'<p class="cue">'+h(cues[o.id])+'</p>':''
}

function mock(n){
 if(formal(n))return presentExam(n);
 let r=z.mock[n];if(r&&!r.done){enter(r);return}
 modal(lead(codes[n]+' · 历史练习','50 分钟 · 50 道单选 · 每题 1 分')+'<p>前 18 题 A1，接着 14 题 A2、8 道 A3 子题、10 道配伍题。交卷前可以改选，计时结束自动交卷。退出页面后计时继续。</p>'+(r?cta('review:'+n,'看上次解析 · '+r.total+' 分','wide light'):'')+cta('startmock:'+n,r?'重做并替换本卷记录':'开始计时','wide')+link('close','稍后再做'))
}
function record(o,a){
 let ok=o.a==a;z.stats[o.id]={ok,tries:(z.stats[o.id]?.tries||0)+1};if(!ok)z.fail[o.id]=true;else delete z.fail[o.id]
}
function endSet(){
 if(quiz.done)return;
 quiz.done=true;quiz.total=quiz.ids.filter(id=>question(id).a==quiz.picks[id]).length;
 if(quiz.mock)quiz.ids.forEach(id=>record(question(id),quiz.picks[id]));else{if(z.run===quiz)z.run=null;quiz.ids.filter(id=>quiz.picks[id]==null).forEach(id=>z.fail[id]=true)}
 quiz.result=true;persist();shut();draw();scrolltop()
}
function gridRun(){
 return '<div class="numbergrid">'+quiz.ids.map((id,n)=>btn('jump:'+n,num(n+1),'num '+(quiz.picks[id]!=null?'sel ':'')+(quiz.done&&quiz.picks[id]!=question(id).a?'bad ':'')+(quiz.i==n&&!quiz.result?'now':''))).join('')+'</div>'
}
function play(){
 let full=formal(quiz.mock),len=quiz.ids.length+(full?2:0);if(full&&quiz.result)return report();if(full&&quiz.i>=100)return subjectPage();
 let {i,ids,picks,label,mock,done,result,total}=quiz,id=ids[i],o=question(id),a=picks[id],exposed=done||(!mock&&a!=null),sum=Object.keys(picks).length;
 if(result)return lead(label+' · 已完成','点题号看解析，红色是答错或未答的题。')+paper('<h1>'+total+' / '+ids.length+' 答对</h1>'+meter(total,ids.length)+gridRun())+buttons(cta('jump:0','逐题复盘')+cta('set:wrong','重做错题','light')+linkRow('home','回到今天'));
 let msg=exposed?'<div class="call '+(a===o.a?'':'bad')+'"><h3>'+(a===o.a?'答对了':a==null?'本题未作答':'再看一眼题干')+' · '+ABC[o.a]+' '+h(o.opts[o.a])+'</h3><p>'+h(o.x)+'</p>'+translate(o)+(data.history[id]?'<p class="cue">'+h(data.history[id].tier)+' · '+h(data.history[id].hint)+(data.history[id].tier==='回忆改编'?'。以上是回忆线索，题干条件或选项有补写。':'')+'</p>':'')+photo(o.post,o.q)+'</div><div class="flash">'+h(o.kind)+' '+h(o.yr)+'　·　'+locationOf(o)+'</div>'+buttons(linkRow('read:'+o.gp,'看图解第 '+o.gp+' 页')+link('mistake',z.fail[id]?'移出错题':'有点犹豫，放进错题')):'';
 return '<div class="bar">'+tag(label)+'<div class="row">'+(mock&&!done?'<b id="clock"></b>':'')+link('grid',I('grid')+' '+(i+1)+' / '+len)+'</div></div>'+meter(i+1,len)+
 '<div class="article">'+meta(id+'　'+('CD'.includes(id[0])?'模拟 · '+groupName(+id.slice(1)):h(o.kind))+'　'+(mock&&!done?'已答 '+sum+' 题 · 交卷后核对':h(o.yr)))+(!mock&&!exposed&&'CD'.includes(id[0])?meta(trainingTip(+id.slice(1))):'')+(o.bg?'<div class="call">'+h(o.bg)+'</div>':'')+'<div class="qtitle">'+h(o.q)+'</div>'+photo(o.im,'题目配图')+
 stack(o.opts.map((s,j)=>btn('pick:'+j,'<span>'+ABC[j]+'</span><span class="fill">'+h(s)+'</span>'+(exposed?(j==o.a?I('ok'):j==a?I('close'):''):''),'choice '+(exposed?(j==o.a?'good':j==a?'bad':''):a==j?'sel':''),'',exposed?'disabled':'')).join(''))+msg+'</div>'+
 sticky((i?cta('jump:'+(i-1),'上一题','line'):'')+(mock&&!done?link('submit','交卷'):'')+(full&&i==99?cta('jump:100','下一题 · 简答'):i==ids.length-1?cta(done?'results':mock?'submit':'end',done?'查看成绩':mock?'检查答卷':'结束练习'):cta('jump:'+(i+1),exposed?'下一题':mock?'下一题':'跳过',exposed||mock?'':'light')))
}

function recordRow(k){
 if(k[0]=='s')return slink(+k.slice(1));if(k[0]=='g')return glink(+k.slice(1));if(k[0]=='f')return item('pic:'+k.slice(1),'pic',imgQuiz[+k.slice(1)][1]);let o=question(k);return o?item('set:'+k,'quiz',o.q,k+' · '+o.kind+' · '+(o.yr||'')+' '+('AB'.includes(k[0])?'旧练习':('CD'.includes(k[0])?'模拟 · ':'')+(o.p?'第 '+o.p+' 页':''))):''
}
function user(){let w=active(),st=marks(),rev=S.filter(o=>z.know[o.n]=='no'),n=hist().length;
 return lead('复盘','记下猜对的题，明天先从这些题开始。')+stat()+sec('最近一次作答',tag(n?'答对 '+hist().filter(o=>o.ok).length+' / '+n:'等你开始'))+meter(hist().filter(o=>o.ok).length,n||1)+segments([['','错题 '+w.length],['s','待复背 '+rev.length],['m','收藏 '+st.length],['d','草稿'],['r','进度']])+
 (filter=='r'?paper('<p class="flash">学习进度保存在此浏览器。换手机或从微信换到系统浏览器，可以先导出，再在新浏览器里导入。备份包含你输入的草稿，请自行保管。</p>'+buttons(link('export','导出进度')+link('import','导入进度'))):filter=='s'?(rev.length?stack(rev.map(o=>slink(o.n)).join('')):empty('暂时没有待复背的题。','cards')):filter=='d'?(Object.values(z.draft).some(Boolean)?stack(S.filter(o=>z.draft[o.n]).map(o=>slink(o.n)).join('')):empty('写在主观题下的草稿会出现在这里。','cards')):filter=='m'?(st.length?stack(st.map(recordRow).join('')):empty('点题目、图解或背诵页右上角的书签，收进这里。')):w.length?cta('set:wrong','重练这 '+w.length+' 题','wide')+stack(w.map(recordRow).join('')):empty('暂时没有待重做的题。答对后依然犹豫，可以手动把它放回错题。'))+
 '<br>'+meta(storage?'保存在当前设备的这个浏览器中。':'当前浏览器未允许保存进度，请使用系统浏览器。')+linkRow('info','使用说明与题源')
}
function lookup(){
 let a=word.trim().toLowerCase(),f=o=>JSON.stringify(o).toLowerCase().includes(a),g=G.filter(o=>f([o.t,o.intro,o.rows,o.notes])||String(o.p)==a),q=Q.filter(o=>f([o.id,o.q,o.bg,o.opts,o.x,o.yr,o.kind,o.extraSource])||o.id=='H'+a.padStart(3,'0')),s=S.filter(o=>f([o.t,o.points,o.hint])||String(o.n)==a);
 return !a?'<p class="meta">试试“语颤”“心电图”“H038”或“黄疸”。</p>':!g.length&&!q.length&&!s.length?'<p>换一个关键词试试。</p>':[["图解",g,o=>glink(o.p)],["选择题",q,o=>recordRow(o.id)],["背诵",s,o=>slink(o.n)]].map(([n,l,fn])=>l.length?'<br>'+sec(n+' · '+l.length)+stack(l.map(fn).join('')):'').join('')
}
function info(){
return lead('四天只做回忆题')+paper('<div class="article"><b>先练一临回忆</b><p>先看题干，尝试说出答案。遇到根据回忆补写的选项，认清原始线索，再看变式。</p><b>每天 120 分钟</b><p>12 月 31 日抓胸肺、心脏与问诊，1 月 1 日转腹部、黄疸，1 月 2 日练心电、血气、神经。1 月 3 日用错题和主观题补漏，1 月 4 日早上只看易错点。</p></div>')+paper('<h3>这次怎么考？</h3>'+examRule())
+paper('<h3>这些题从哪来？</h3><p>一临五年制期末个人复习资料。144 道分章题含 3 道完整回忆、116 道回忆改编、9 道题库关联和 16 道预测变式。20 初和 20 末对应两次记录。25 为题名年份，26 待核的学院未确定。年份细节见题解册第 4–6 页。</p><p>甲、乙卷按考核题型编写。模拟题、用时和自评小分用于练习。主观题册第 3、50 页列出回忆及订正依据。图表取自个人图解、题解及背诵手册，原始页码随各节保留。</p>')+paper('<h3>个人进度</h3><p>用带 # 的完整链接打开。请保存好二维码，拿到它的人也能读取内容。更新前在“复盘 → 进度”导出备份。关闭旧标签页，用原浏览器打开同一链接，联网刷新到“真题优先 · 四天冲刺”。如换浏览器，可导入原备份。清理浏览器数据会清除本机记录。</p>')+linkRow('home','回到今天')
}
function tick(){
 clearInterval(clock);let active=quiz&&view=='play'&&quiz.mock&&!quiz.done,node=$('clock');if(!active&&(!node||view!='write'||!state.timer||state.n!=page))return;
 let fn=()=>{let sec=Math.max(0,Math.ceil(((active?quiz.until:state.timer)-Date.now())/1000));if(node)node.textContent=num(Math.floor(sec/60))+':'+num(sec%60);if(!sec){clearInterval(clock);if(active){endSet();say('时间到，已交卷')}else {state={};say('时间到，试着核对要点')}}};
 clock=setInterval(fn,1000);fn()
}
function draw(){
 header();let main=$('app'),scroll=document.querySelector('.seg')?.scrollLeft||0;
 let content=({home,book,chapter,plan,read,fast,pic,atlas,play,more,quiz:bank,recall,years,cards,slist,write,user,info,search:()=>lead('找考点')+'<input class="box" id="find" value="'+h(word)+'" placeholder="搜关键词、题号或页码" type="search"><div id="hits">'+lookup()+'</div>'})[view]();
 main.innerHTML=['home','book','quiz','cards'].includes(view)?content:'<div class="reader">'+content+'</div>';
 if(document.querySelector('.seg'))document.querySelector('.seg').scrollLeft=scroll;
 fill();tick()
}
function runTask(cmd){
 let [k,p]=cmd.split(':'),n=+p,id=markKey();
 if(view==='play'&&quiz.mock&&!quiz.done&&Date.now()>=quiz.until){endSet();say('计时结束，已交卷');return}
 switch(k){
 case 'unlock':{let p=$('pass').value.trim().split('#').pop();if(!/^[\w-]{43}$/.test(p)){say('请粘贴完整链接');return}location.hash=p;location.reload();break}
 case 'back':back();break;
 case 'close':shut();break;
 case 'font':z.large=!z.large;save();header();say(z.large?'正文已放大':'已恢复字号');break;
 case 'day':page=n;draw();break;
 case 'done':z.sprint[page]=!z.sprint[page];save();say(z.sprint[page]?'这一组完成了':'已取消标记');back();break;
 case 'filter':filter=p;draw();break;
 case 'readmark':z.read[page]=!z.read[page];save();draw();break;
 case 'reveal':reveal=!reveal;draw();if(view=='write'&&reveal)$('cnt').scrollIntoView({block:'center'});break;
 case 'mark':if(id){z.mark[id]=!z.mark[id];save();header();say(z.mark[id]?'已放进复盘页的收藏':'已取消收藏')}break;
 case 'set':newSet(p);break;
 case 'resume':if(z.run)enter(z.run);break;
 case 'pick':if(quiz.done||(!quiz.mock&&quiz.picks[id]!=null)||quiz.i>=quiz.ids.length)break;{let q=quiz.ids[quiz.i];quiz.picks[q]=n;if(!quiz.mock)record(question(q),n);persist();draw();if(!quiz.mock){let line=document.querySelector('.choice.good');if(line&&line.getBoundingClientRect().bottom>innerHeight-145)line.scrollIntoView({block:'center'})}}break;
 case 'jump':if(n<0||n>=quiz.ids.length+(formal(quiz.mock)?2:0))break;shut();quiz.i=n;quiz.result=false;persist();draw();scrolltop();break;
 case 'grid':modal('<div class="bar sec"><h2>答题卡</h2>'+tap('close','close','关闭')+'</div>'+meta('已答 '+Object.keys(quiz.picks).length+' 题 · 点题号跳转')+gridRun()+(formal(quiz.mock)?subjectLinks():'')+(quiz.mock&&!quiz.done?cta('submit','交卷','wide'):''));break;
 case 'mistake':if(z.fail[id])delete z.fail[id];else z.fail[id]=true;save();draw();say(z.fail[id]?'已加入错题':'已移出错题');break;
 case 'mock':mock(n);break;
 case 'startmock':startExam(n);break;
case 'review':shut();z.mock[n].result=true;enter(z.mock[n]);break;
 case 'results':quiz.result=true;persist();draw();scrolltop();break;
 case 'submit':case 'end':{
 let left=quiz.ids.length-Object.keys(quiz.picks).length;
 if(formal(quiz.mock)){modal(lead('确认交卷？','客观题还有 '+left+' 道未答，空题按 0 分计算。'+(quiz.answers.every(a=>a.trim())?'主观题已填入草稿。':'主观题可对照纸上答案自评。'))+subjectLinks()+buttons(cta('close','再检查','line')+cta('finish','确认提交')));break}
 if(!left&&!quiz.mock){endSet();break}
 modal(lead(quiz.mock?'现在交卷？':'结束这组练习？',left?'还有 '+left+' 道未作答。'+(quiz.mock?'交卷后按错题计算。':'未作答的题会放进错题。'):'已经完成全部题目。')+buttons(cta('close','再检查','line')+cta('finish','确认提交')));break}
 case 'finish':endSet();break;
 case 'self':if(quiz.done&&formal(quiz.mock)){quiz.self[n]=!quiz.self[n];quiz.scored[quiz.i-100]=false;persist();draw()}break;
 case 'confirmScore':if(quiz.done&&formal(quiz.mock)){quiz.scored[quiz.i-100]=true;persist();runTask(quiz.i===100?'jump:101':'results')}break;
 case 'point':if(score[n])delete score[n];else score[n]=true;z.checks[page]=score;save();{let el=document.querySelector('[data-do="'+cmd+'"]');el.classList.toggle('yes',!!score[n]);el.setAttribute('aria-pressed',!!score[n]);el.querySelector('.sq').textContent=score[n]?'✓':num(n+1);$('cnt').textContent=Object.keys(score).length+' / '+S[page-1].points.length}break;
 case 'learn':z.know[page]=p;save();say(p=='yes'?'记下了，明天再试着复述一次':'已加入待复背');draw();break;
 case 'timer':state={timer:Date.now()+(page>76?1500:page>74?1200:page>64?900:page===8?300:90)*1000,n:page};tick();break;
 case 'img':if(!imgs){fill();say('图集还在加载，稍后再点一下');break}
 $('zoom').innerHTML='<img src="'+imgs[p]+'" data-do="zoom" alt="放大读图">';$('viewer').showModal();break;
 case 'zoom':{let pic=$('zoom').firstChild;pic.classList.toggle('full');$('zoom').scrollLeft=($('zoom').scrollWidth-$('zoom').clientWidth)/2;break}
 case 'search':nav('search');$('find').focus();break;
 case 'export':{let a=document.createElement('a'),f=new Blob([JSON.stringify({app:'diagnostics27',v:z})],{type:'application/json'});a.href=URL.createObjectURL(f);a.download='临诊学习进度-'+iso+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);break}
 case 'import':modal(lead('导入个人进度','只选本网站导出的备份。确认后会替换当前浏览器的学习记录。')+'<input type="file" id="backup" accept=".json"><br>'+cta('load','确认导入','wide')+link('close','先不导入'));break;
 case 'load':loadBackup();break;
 default:nav(cmd)
 }
}
async function loadBackup(){
 try{let f=$('backup').files[0];if(!f||f.size>2500000)throw Error();let a=JSON.parse(await f.text()),v=a.v;if(a.app!=='diagnostics27'||!v)throw Error();
 let clean={layout:v.layout==='31'?'31':'',sprint:{},checks:{},stats:{},fail:{},mark:{},know:{},draft:{},read:{},tasks:{},mock:{},run:null,large:!!v.large};
 for(let q of Q){let k=q.id;if(v.stats[k])clean.stats[k]={ok:!!v.stats[k].ok,tries:Math.abs(+v.stats[k].tries)||1};if(v.fail[k])clean.fail[k]=true}
 for(let k of Object.keys(v.mark))if(/^([HABCDVRJPWKgsf]\d{1,3})$/.test(k)&&v.mark[k]&&(question(k)||(/^g/.test(k)&&lesson(+k.slice(1)))||(/^s/.test(k)&&S[k.slice(1)-1])||(/^f/.test(k)&&imgQuiz[k.slice(1)])))clean.mark[k]=true;
 for(let {n} of S){if(['yes','no'].includes(v.know[n]))clean.know[n]=v.know[n];if(typeof v.draft[n]=='string')clean.draft[n]=v.draft[n]}
 for(let {p} of G)if(v.read[p])clean.read[p]=true;for(let i=0;i<16;i++)if(v.tasks?.[i])clean.tasks[i]=true;
 for(let i=0;i<tasks.length;i++)if(v.sprint?.[i])clean.sprint[i]=true;
 for(let o of S)if(v.checks?.[o.n])clean.checks[o.n]=Object.fromEntries(o.points.map((_,i)=>[i,true]).filter(([i])=>v.checks[o.n][i]));
 for(let n of [0,1,2,3,4]){
 let run=n?v.mock[n]:v.run;if(!run)continue;
 if(!Array.isArray(run.ids)||run.ids.length>Q.length||!run.ids.length||run.ids.some(id=>typeof id!='string'||!question(id))||!Number.isInteger(run.i)||run.i<0||run.i>=run.ids.length+(formal(n)?2:0))throw Error();
 if(n&&(run.ids.length!==(formal(n)?100:50)||run.ids.some((id,j)=>id!==Q.filter(o=>o.id[0]==='ABCD'[n-1])[j]?.id)))throw Error();
 let r={ids:run.ids,i:run.i,label:String(run.label).slice(0,240),picks:{}};for(let id of r.ids)if(Number.isInteger(run.picks[id])&&question(id).opts[run.picks[id]])r.picks[id]=run.picks[id];
 if(n){Object.assign(r,{mock:n,done:!!run.done,until:Number(run.until)||Date.now(),total:r.ids.filter(id=>question(id).a===r.picks[id]).length});
 if(formal(n)){r.answers=[0,1].map(i=>String(run.answers?.[i]||''));r.self={};r.scored=[false,false];if(run.done){r.scored=[0,1].map(i=>!!run.scored?.[i]);for(let j=0;j<20;j++)if(run.self?.[j])r.self[j]=true}}
 clean.mock[n]=r}else clean.run=r}
 z=migrate(clean);
save();location.reload()}catch{shut();say('请确认是这个网站导出的进度文件')}
}
document.addEventListener('click',e=>{let el=e.target.closest('[data-do]');if(el&&!el.disabled)runTask(el.dataset.do)});
document.addEventListener('input',e=>{if(e.target.id=='examDraft'&&formal(quiz.mock)&&!quiz.done&&quiz.until>Date.now()){quiz.answers[quiz.i-100]=e.target.value;persist()}if(e.target.id=='draft'){z.draft[page]=e.target.value;save()}if(e.target.id=='find'){word=e.target.value;$('hits').innerHTML=lookup()}});
start()

