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
const pages=[['home','今天'],['book','图解'],['quiz','刷题'],['cards','背诵'],['user','复盘']],date=new Date(),iso=date.getFullYear()*10000+(date.getMonth()+1)*100+date.getDate(),today=iso<20261231?0:iso===20261231?1:iso===20270101?2:iso===20270102?3:4;
let data,Q,G,S,C,z,dir=[],imgs,cacheKey,crypt,progress,notice,view,stackNav=[],page=0,sub='home',quiz,ans,state={},storage=true,clock,loading,score,sel=0,filter='',word='',reveal=false;
const save=()=>{try{localStorage.setItem(cacheKey,JSON.stringify(z))}catch{storage=false}}, say=s=>{$('toast').textContent=s;$('toast').classList.remove('hide');clearTimeout(notice);notice=setTimeout(()=>$('toast').classList.add('hide'),2300)},modal=s=>{$('pop').innerHTML=s;if(!$('pop').open)$('pop').showModal()},shut=()=>{for(const id of ['pop','viewer'])if($(id).open)$(id).close()},lesson=p=>G.find(o=>o.p==p),question=id=>Q.find(o=>o.id==id),titleNo=o=>o.n<=64?o.kind+' 级 '+num(o.n):o.n<75?'病例 '+num(o.n-64):'模拟 '+(o.n==75?'甲':'乙')+'卷',
photo=(k,t='查看大图')=>!k?'':'<figure>'+btn('img:'+k,'<img data-pic="'+k+'" alt="'+h(t)+'">','picture plate','放大图片')+'<figcaption class="piccap">'+I('zoom')+' 点图放大，左右滑动看细节</figcaption></figure>',
photoCard=(id,title,s,a,ecg=false)=>btn(a,'<span class="img plate"><img data-pic="'+id+'" alt="'+h(title)+'"></span><span class="copy"><small>'+h(s)+'</small><b>'+h(title)+'</b></span>','photoCard'+(ecg?' ecg':'')),
tiles=arr=>'<div class="grid">'+divs(arr.map(a=>photoCard(...a)))+'</div>';
async function decrypt(file){
 const res=await fetch(file+'.bin',{referrerPolicy:'no-referrer'});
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
 crypt=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);data=await decrypt('review');Q=data.q;G=data.g;S=data.s;C=data.c;
 z={stats:{},fail:{},mark:{},know:{},read:{},tasks:{},draft:{},mock:{},large:false,run:null};
 try{Object.assign(z,JSON.parse(localStorage.getItem(cacheKey)||'{}'))}catch{storage=false}
 history.replaceState({level:0},'');nav('home',false);if('serviceWorker'in navigator){const install=()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});if(imgs)install();else window.addEventListener('atlasready',install,{once:true})}
 }catch(e){locked(e.name=='OperationError'?'链接不完整，请重新扫个人码。':'暂时没能打开练习。检查网络后重试，或从完整个人链接重新进入。')}
}
function locked(msg='请扫描个人二维码，或粘贴带有 # 的完整个人链接。'){
 $('head').innerHTML='<div class="brand"><span class="logo">'+I('pulse')+'</span>临诊随练</div>';
 $('app').innerHTML='<div class="reader"><div class="hero">'+$('art').innerHTML+'<div class="eyebrow">临床诊断学</div><h1>随身复习册</h1><p>看图理解，合书回想。</p></div>'+paper('<h2>打开个人练习</h2><p class="meta">'+h(msg)+'</p><input class="box" id="pass" type="password" aria-label="完整个人链接" placeholder="粘贴个人链接">'+cta('unlock','进入复习','wide')+'<div class="aux">内容在当前浏览器解密。请保管好你的二维码。</div>')+'</div>';$('dock').classList.add('hide')
}
function markKey(){return view=='read'?'g'+page:view=='write'?'s'+page:view=='play'&&(!quiz.mock||quiz.done)?quiz.ids[quiz.i]:view=='pic'?'f'+page:''}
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
 if(to=='write'){sel=0} if(to=='play'){quiz=run;persist()}
 draw();scrolltop()
}
function back(){if(stackNav.length)history.back();else nav('home',false)}
addEventListener('popstate',e=>{if(!data)return;shut();let lvl=e.state?.level??0;if(lvl>=stackNav.length){stackNav=[];nav('home',false);history.replaceState({level:0},'');return}
 let s=stackNav[lvl];stackNav.length=lvl;({view,page,sub,quiz,sel,filter,word,reveal,score}=s);draw();requestAnimationFrame(()=>scrollTo(0,s.scrollY))});
const active=()=>Object.keys(z.fail).filter(k=>z.fail[k]),marks=()=>Object.keys(z.mark).filter(k=>z.mark[k]),doneCount=()=>Object.values(z.know).filter(x=>x=='yes').length;
const hist=()=>Object.values(z.stats),stat=()=>'<div class="paper stat">'+[['已刷题数',hist().length+' / 244'],['待重做',active().length],['已背熟',doneCount()+' / 76']].map(([k,v])=>'<div><b>'+v+'</b><small>'+k+'</small></div>').join('')+'</div>';
const days=[['选做','先试试'],['12.31','胸肺心脏'],['01.01','腹部黄疸'],['01.02','读图查体'],['01.03','整卷复盘']],routes=[
[[29],[38],[1]],[[44],[66],[8]],[[78],[116],[53]],
[[25,27,29],[33,37,38],[1,6]],[[33,35,36,37],[47,50,51],[4,9]],[[7,9,17,19],[1,4,18],[3,5,12]],
[[42,44,48],[63,66,69],[2,7,8]],[[16,46,50],[73,74,80],[10,13,15]],[[43,59],[64,93],[11,14,65]],
[[76,78,81,82,83],[116,119,123],[52,53,54,55]],[[89,93,94,95,96],[125,128,131],[56,71]],[[52,63,64,65,66,67,68],[85,97,103],[43,45,48]],
[[],[],[75]],[[99,103,104,105],[133,138,142],[64]],[[6,106,109],[],[]],[[106,107],[],[]]];
function dayContent(n){
 return '<div class="dayline">'+days.map(([t,k],j)=>btn('day:'+j,'<b>'+t+'</b>'+k,'day '+(n==j?'on':z.tasks[j*3]&&z.tasks[j*3+1]&&z.tasks[j*3+2]?'done':''))).join('')+'</div>'+
 stack(divs([0,1,2].map((a)=>{let i=n*3+a,v=data.plan[i];let k=['g29','g43','g78','g27','g33','g19','g42','g46','g53','g85','g90','g65','g73','g38','g35'][i];return item('plan:'+i,z.tasks[i]?'ok':num(a+1),v[1].replace('选做 · ',''),n==0?v[0]+' · 只做 H'+v[3]+' 也算完成':i==12?'选择题 50 分钟 · 主观题 25 分钟':n==4?'10 分钟 · '+(i==13?'看关键词':'重做错题'): '40 分钟 · '+routes[i][1].length+' 道选择 · '+routes[i][2].length+' 道背诵').replace('<span class="n ">'+num(a+1)+'</span>','<span class="planimg plate"><img data-pic="'+k+'" alt=""></span>')})))+
 '<div class="spacer"></div>'+linkRow('plan:15','1 月 4 日 · 考前最后一看')
}
const short=(a,ic,s)=>btn(a,I(ic)+s,'tiny');
function home(){
 let warm=page==0,first=[0,1,2].map(i=>page*3+i).find(i=>!z.tasks[i])??page*3;
 let ongoing=Object.values(z.mock).find(m=>!m.done),cont=ongoing||z.run,resumed=cont&&cont.ids.length, hero='<section class="hero">'+$('art').innerHTML+'<div class="eyebrow">一临 · 1 月 4 日期末</div><h1>'+(resumed?'接着上次练':warm?'今天只做一题':days[page][1])+'</h1><p>'+(resumed?h(cont.label)+' · 第 '+(cont.i+1)+' 题':warm?'31 日再开始系统复习。':page==4?'交卷再核对，留点时间补漏。':'挑一组开始，先看图，再试着讲出来。')+'</p>'+cta(resumed?(ongoing?'mock:'+ongoing.mock:'resume'):warm?'set:038':'plan:'+first,(resumed?'继续答题':warm?'试试胸腔积液':'开始这一组')+I('arr'),'cream')+'</section>';
 let left='<section>'+sec('四天冲刺',link('info','怎么安排？'))+dayContent(page)+'</section>'+stat();
 let right='<section>'+sec('看图说答案',linkRow('atlas','全部图卡'))+tiles([['g85','提前的那一拍','心电图 · 找 P 波','pic:0',true],['g33','五个点从哪开始？','心脏 · 听诊定位','pic:1'],['g68','屈颈还是伸膝？','神经 · 检查手法','pic:2'],['g13','低谷降到哪里？','发热 · 热型鉴别','pic:3']])+'</section>'+sec('有空再练')+'<div class="shortcut">'+short('set:random','shuffle','抽五题')+short('slist:1','cards','核心背诵')+short('set:en','en','英文题')+short('set:wrong','reset','错题回练')+'</div>';
 return hero+col(left,right)+'<div class="foot">进度保存在本机浏览器　'+btn('info','使用说明与题源')+'</div>'
}
const glink=n=>{let l=lesson(n),c=C.find(o=>o.p==n);if(l)return item('read:'+n,z.read[n]?'ok':'book',l.t,'图解册 · 第 '+n+' 页');if(c)return item('chapter:'+c.c,'book',c.t,'章末回顾 · 第 '+n+' 页');return item('fast:'+(n==6?2:3),'book',n==6?'七处勘误':'胸肺条件对照','图解册 · 第 '+n+' 页')},
slink=n=>{let o=S[n-1];return item('write:'+n,z.know[n]=='yes'?'ok':n<65?num(n):'cards',o.t,titleNo(o)+' · '+o.points.length+' 项自查'+(z.know[n]=='no'?' · 待复背':''))};
function plan(){
 let [dt,t,g0,q0,s0]=data.plan[page],[gs,qs,ss]=routes[page],free=page<3,fin=page>=14;
 return meta(dt+'　/　'+(free?'任选一项就好':page==12?'先模拟，再核对':page>=13?'考前复盘':'约 40 分钟'))+lead(t,free?'今天只做一题就可以收工。剩下的等 31 日再看。':page==12?'按训练卷计时，交卷后再显示解析。':'哪一步卡住，就从那一步开始。')+
 (free?cta('set:'+q0,'试答 H'+q0+I('arr'),'wide'):'')+(gs.length?sec('看懂线索',meta(free||page>=13?'':'12 分钟'))+stack(gs.map(glink).join(''))+'<br>':'')+
 (page==12?mockRow(1):!free?sec('合书练习')+item(fin?'set:wrong':'set:day'+page,'quiz',fin?'重做错题':'练 H'+q0,fin?'做错和犹豫的题一起看':'先答再看解析'):'')+
 '<br>'+sec(fin?'查漏补缺':'分点作答')+stack(fin?item('fast:1','cards','最后 30 分钟','主观题册第 49 页')+item('fast:0','book','体征遮挡表'):ss.map(slink).join(''))+
 sticky(cta('done',z.tasks[page]?'取消完成标记':'这组学完了 '+I('ok'),z.tasks[page]?'light':'')) 
}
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
const mockRow=n=>{let run=z.mock[n];return item('mock:'+n,'clock','模拟'+(n==1?'一':'二'),(run?run.done?'已交卷 · '+run.total+' / 50 分':'作答中 · 已答 '+Object.keys(run.picks).length+' 题':'50 道单选 · 5 道英文')+' · 50 分钟')};
function bank(){
 return lead('选择题','分章 144 题，两套模拟各 50 题。回忆、改编与预测按题标明。')+(z.run?item('resume','arr','继续 · '+z.run.label,'第 '+(z.run.i+1)+' / '+z.run.ids.length+' 题')+'<br>':'')+col('<section>'+sec('分章练习')+chapters(true)+'</section>',sec('换个方式练')+stack(item('set:random','shuffle','随机五题','从分章题里抽取')+item('set:en','en','英文专项','13 道分章题 · 含英文查体术语')+item('set:wrong','reset','重做错题',active().length+' 道待复习')+item('set:star','star','收藏题')+item('set:fresh','quiz','未做过的题','先练 10 道')+item('years','grid','按回忆年份练习','2020 年初、年末分开练'))+'<br>'+sec('模拟考场')+stack(mockRow(1)+mockRow(2)))
}
function years(){return lead('按回忆年份练习','一题可关联多个年份。题名 25 年的回忆发表于 2026 年，学院未确认的另列。')+stack(['20初','20末','22','23','24','25','26'].map(k=>item('set:y'+k,'quiz',k=='26'?'2026 · 学院待核':'20'+k.slice(0,2)+' 年'+k.slice(2),hs().filter(o=>o.yr.includes(k)).length+' 道关联题')).join(''))+'<br>'+meta('2021 年一临技能考试单列，未计入本组理论回忆。所列数量用于练习，不能换算为考试频率。')}
function cards(){
 return lead('合书背诵','读题后先试着说一遍。想不起时再看提示，最后逐条核对。')+col('<section>'+sec('按优先级背')+stack(item('slist:1','01','核心默写','S 级 · 15 题 · 从胸腔积液开始')+item('slist:2','02','重点变式','A 级 · 30 题')+item('slist:3','03','补充提纲','B 级 · 19 题')+item('slist:4','04','病例论述','10 例 · 每例 15 项自评')+item('slist:5','reset','我还要再背','已标记 '+S.filter(o=>z.know[o.n]=='no').length+' 题'))+'</section>',sec('先看图，再默写')+tiles([['m7','五个听诊区','第 04 题','write:4'],['m16','移动性浊音','第 13 题','write:13']])+'<br>'+sec('限时试写')+stack(slink(75)+slink(76)+fastrow(0)+fastrow(1)))
}
function slist(){let a=page==5?S.filter(o=>z.know[o.n]=='no'):S.filter(o=>o.kind==['','S','A','B','病例'][page]);return lead(['','核心默写','重点变式','补充提纲','病例论述','待复背'][page],a.length+' 题，任选一题开始。')+(a.length?stack(a.map(o=>slink(o.n)).join('')):empty('还没有待复背的题。读完答案后点“再背一次”即可加入。','cards'))}
function write(){
 let o=S[page-1],long=page>=65,ps=Object.keys(score).length,prompt=long?'<p class="scr">'+h(o.pre.replace(/^先遮住答案 /,''))+'</p>':ex('卡住了，给我一点提示','<p>'+h(o.hint)+'</p><p>'+h(o.pre)+'</p>');
 let pts=o.points.map((v,i)=>{let info=o.parts?.find(a=>a[0]==i);
 return (info?'<h3>'+h(info[1])+'</h3>':'')+btn('point:'+i,'<span class="sq">'+(score[i]?'✓':num(i+1))+'</span><span>'+(!long?emph(v):h(v))+'</span>','point '+(score[i]?'yes':''),'自查 '+(i+1),'aria-pressed="'+!!score[i]+'"')}).join('');
 let self='<div class="bar"><h2>逐条核对</h2><b id="cnt" class="green">'+ps+' / '+o.points.length+'</b></div><p class="flash">'+(long?'按训练标准，每个编号自评 1 分。':'勾选刚才说对的要点。条数用于自查。')+'</p><div class="stack">'+pts+'</div>'+photo(o.im,o.t)+o.notes.map(s=>'<p>'+emph(s)+'</p>').join('')+meta(h(o.src));
 return meta(titleNo(o)+'　/　主观题册第 '+o.p+' 页　'+(z.know[page]=='yes'?'已背熟':z.know[page]=='no'?'待复背':''))+lead(o.t)+'<div class="article">'+(long?'<div class="call">'+h(o.hint)+'</div>':'')+prompt+
 '<textarea class="box" id="draft" placeholder="可以直接口述，也可以在这里写关键词。草稿仅留在本机。">'+h(z.draft[page]||'')+'</textarea>'+meta('建议用时 '+(page>74?'25 分钟':long?'8 分钟':'90 秒')+'　'+link('timer','开始计时')+'　<b id="clock"></b>')+
 (reveal?self:'')+'</div>'+(!reveal?cta('reveal','展开分点答案','wide'):'')+buttons((page>1?link('write:'+(page-1),'上一题'):'')+(page<76?linkRow('write:'+(page+1),'下一题'):'')+link('cards','返回背诵'))+
 (reveal?sticky(cta('learn:no','再背一次','line')+cta('learn:yes','记住了 '+I('ok'))):'')
}
function empty(s,action='quiz'){return paper('<p>'+h(s)+'</p>'+linkRow(action,action=='cards'?'去背诵':'去刷题'))}
function newSet(k){
 let items=hs(),lbl='练一练',n=Number(k.slice(1));
 if(k=='random'){for(let j=items.length-1;j>0;j--){let m=Math.floor(Math.random()*(j+1));[items[j],items[m]]=[items[m],items[j]]}items=items.slice(0,5);lbl='随机五题'}
 else if(k=='en'){items=items.filter(o=>o.en);lbl='英文专项'}
 else if(k=='fresh'){items=items.filter(o=>!z.stats[o.id]).slice(0,10);lbl='未做题'}
 else if(k=='wrong'||k=='star'){let l=k=='wrong'?active():marks();items=l.map(question).filter(Boolean);lbl=k=='wrong'?'错题回练':'收藏题'}
 else if(k.startsWith('day')){n=Number(k.slice(3));items=routes[n][1].map(i=>question(H(i)));lbl=data.plan[n][1]}
 else if(k[0]=='c'){items=qb(n);lbl=C[n-1].name}
 else if(k[0]=='p'){items=items.filter(o=>o.gp==n);lbl='图解第 '+n+' 页'}
 else if(k[0]=='y'){items=items.filter(o=>o.yr.includes(k.slice(1)));lbl='回忆练习 · '+k.slice(1)}
 else {items=[question(/^[HAB]/.test(k)?k:H(+k))].filter(Boolean);lbl=items[0]?.id||'分章练习'}
 if(!items.length){say(k=='star'?'在答题页点右上角书签收藏题目':k=='wrong'?'还没有错题。犹豫的题也能手动加入。':'这组已经全部完成');return}
 enter({ids:items.map(x=>x.id),i:0,picks:{},label:lbl})
}
function enter(run){nav('play',true,run)}
function persist(){if(quiz.mock)z.mock[quiz.mock]=quiz;else if(!quiz.done)z.run=quiz;save()}
function mock(n){
 let r=z.mock[n];if(r&&!r.done){enter(r);return}
 modal(lead('模拟'+(n==1?'一':'二'),'50 分钟 · 50 道单选 · 每题 1 分')+'<p>前 18 题 A1，接着 14 题 A2、8 道 A3 子题、10 道配伍题。交卷前可以改选，计时结束自动交卷。退出页面后计时继续。</p>'+(r?cta('review:'+n,'看上次解析 · '+r.total+' 分','wide light'):'')+cta('startmock:'+n,r?'重做并替换本卷记录':'开始计时','wide')+link('close','稍后再做'))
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
 let {i,ids,picks,label,mock,done,result,total}=quiz,id=ids[i],o=question(id),a=picks[id],exposed=done||(!mock&&a!=null),sum=Object.keys(picks).length;
 if(result)return lead(label+' · 已完成','点题号看解析，红色是答错或未答的题。')+paper('<h1>'+total+' / '+ids.length+' 答对</h1>'+meter(total,ids.length)+gridRun())+buttons(cta('jump:0','逐题复盘')+cta('set:wrong','重做错题','light')+linkRow('home','回到今天'));
 let msg=exposed?'<div class="call '+(a===o.a?'':'bad')+'"><h3>'+(a===o.a?'答对了':a==null?'本题未作答':'再看一眼题干')+' · '+ABC[o.a]+' '+h(o.opts[o.a])+'</h3><p>'+h(o.x)+'</p>'+photo(o.post,o.q)+'</div><div class="flash">'+h(o.kind)+' '+h(o.yr)+'　·　题解册第 '+o.p+' 页</div>'+buttons(linkRow('read:'+o.gp,'看图解第 '+o.gp+' 页')+link('mistake',z.fail[id]?'移出错题':'有点犹豫，放进错题')):'';
 return '<div class="bar">'+tag(label)+'<div class="row">'+(mock&&!done?'<b id="clock"></b>':'')+link('grid',I('grid')+' '+(i+1)+' / '+ids.length)+'</div></div>'+meter(i+1,ids.length)+
 '<div class="article">'+meta(id+'　'+h(o.kind)+'　'+(mock&&!done?'已答 '+sum+' 题 · 交卷后核对':h(o.yr)))+(o.bg?'<div class="call">'+h(o.bg)+'</div>':'')+'<div class="qtitle">'+h(o.q)+'</div>'+photo(o.im,'题目配图')+
 stack(o.opts.map((s,j)=>btn('pick:'+j,'<span>'+ABC[j]+'</span><span class="fill">'+h(s)+'</span>'+(exposed?(j==o.a?I('ok'):j==a?I('close'):''):''),'choice '+(exposed?(j==o.a?'good':j==a?'bad':''):a==j?'sel':''),'',exposed?'disabled':'')).join(''))+msg+'</div>'+
 sticky((i?cta('jump:'+(i-1),'上一题','line'):'')+(mock&&!done?link('submit','交卷'):'')+(i==ids.length-1?cta(done?'results':mock?'submit':'end',done?'查看成绩':mock?'检查答卷':'结束练习'):cta('jump:'+(i+1),exposed?'下一题':mock?'下一题':'跳过',exposed||mock?'':'light')))
}

function recordRow(k){
 if(k[0]=='s')return slink(+k.slice(1));if(k[0]=='g')return glink(+k.slice(1));if(k[0]=='f')return item('pic:'+k.slice(1),'pic',imgQuiz[+k.slice(1)][1]);let o=question(k);return o?item('set:'+k,'quiz',o.q,k+' · '+o.kind+' · 第 '+o.p+' 页'):''
}
function user(){let w=active(),st=marks(),rev=S.filter(o=>z.know[o.n]=='no'),n=hist().length;
 return lead('复盘','记下猜对的题，明天先从这些题开始。')+stat()+sec('最近一次作答',tag(n?'答对 '+hist().filter(o=>o.ok).length+' / '+n:'等你开始'))+meter(hist().filter(o=>o.ok).length,n||1)+segments([['','错题 '+w.length],['s','待复背 '+rev.length],['m','收藏 '+st.length],['d','草稿'],['r','进度']])+
 (filter=='r'?paper('<p class="flash">学习进度保存在此浏览器。换手机或从微信换到系统浏览器，可以先导出，再在新浏览器里导入。备份包含你输入的草稿，请自行保管。</p>'+buttons(link('export','导出进度')+link('import','导入进度'))):filter=='s'?(rev.length?stack(rev.map(o=>slink(o.n)).join('')):empty('暂时没有待复背的题。','cards')):filter=='d'?(Object.values(z.draft).some(Boolean)?stack(S.filter(o=>z.draft[o.n]).map(o=>slink(o.n)).join('')):empty('写在主观题下的草稿会出现在这里。','cards')):filter=='m'?(st.length?stack(st.map(recordRow).join('')):empty('点题目、图解或背诵页右上角的书签，收进这里。')):w.length?cta('set:wrong','重练这 '+w.length+' 题','wide')+stack(w.map(recordRow).join('')):empty('暂时没有待重做的题。答对后依然犹豫，可以手动把它放回错题。'))+
 '<br>'+meta(storage?'保存在当前设备的这个浏览器中。':'当前浏览器未允许保存进度，请使用系统浏览器。')+linkRow('info','使用说明与题源')
}
function lookup(){
 let a=word.trim().toLowerCase(),f=o=>JSON.stringify(o).toLowerCase().includes(a),g=G.filter(o=>f([o.t,o.intro,o.rows,o.notes])||String(o.p)==a),q=Q.filter(o=>f([o.id,o.q,o.bg,o.opts,o.x])||o.id=='H'+a.padStart(3,'0')),s=S.filter(o=>f([o.t,o.points,o.hint])||String(o.n)==a);
 return !a?'<p class="meta">试试“语颤”“心电图”“H038”或“黄疸”。</p>':!g.length&&!q.length&&!s.length?'<p>换一个关键词试试。</p>':[["图解",g,o=>glink(o.p)],["选择题",q,o=>recordRow(o.id)],["背诵",s,o=>slink(o.n)]].map(([n,l,fn])=>l.length?'<br>'+sec(n+' · '+l.length)+stack(l.map(fn).join('')):'').join('')
}
function info(){
 return lead('怎样用好这四天')+paper('<div class="article"><b>12 月 30 日及以前</b><p>有几分钟就练一题。没空可以直接从 31 日开始。</p><b>12 月 31 日到 1 月 2 日</b><p>每天选三组，每组用 12 分钟看图、10 分钟选答案、18 分钟默写。只有一小时，就把每组缩到 20 分钟，选第一题练。</p><b>1 月 3 日</b><p>卷一 50 分钟，甲卷 25 分钟，订正 25 分钟。最后 20 分钟给英语、内镜和体征表。卷二、乙卷留作加练。</p></div>')+paper('<h3>这些题从哪来？</h3><p>一临五年制期末个人复习资料。144 道分章题含 3 道完整回忆、116 道回忆改编、9 道题库关联和 16 道预测变式。20 初和 20 末对应两次记录。25 为题名年份，26 待核的学院未确定。年份细节见题解册第 4–6 页。</p><p>模拟配比和自评分用于练习。主观题册第 3、50 页列出回忆及订正依据。图表取自个人图解、题解及背诵手册，原始页码随各节保留。</p>')+paper('<h3>个人进度</h3><p>用带 # 的完整链接打开。请保存好二维码，拿到它的人也能读取内容。建议始终使用同一浏览器，可在复盘页备份。清理浏览器数据会清除本机记录。</p>')+linkRow('home','回到今天')
}
function tick(){
 clearInterval(clock);let active=quiz&&view=='play'&&quiz.mock&&!quiz.done,node=$('clock');if(!active&&(!node||view!='write'||!state.timer||state.n!=page))return;
 let fn=()=>{let sec=Math.max(0,Math.ceil(((active?quiz.until:state.timer)-Date.now())/1000));if(node)node.textContent=num(Math.floor(sec/60))+':'+num(sec%60);if(!sec){clearInterval(clock);if(active){endSet();say('时间到，已交卷')}else {state={};say('时间到，试着核对要点')}}};
 clock=setInterval(fn,1000);fn()
}
function draw(){
 header();let main=$('app'),scroll=document.querySelector('.seg')?.scrollLeft||0;
 let content=({home,book,chapter,plan,read,fast,pic,atlas,play,quiz:bank,years,cards,slist,write,user,info,search:()=>lead('找考点')+'<input class="box" id="find" value="'+h(word)+'" placeholder="搜关键词、题号或页码" type="search"><div id="hits">'+lookup()+'</div>'})[view]();
 main.innerHTML=['home','book','quiz','cards'].includes(view)?content:'<div class="reader">'+content+'</div>';
 if(document.querySelector('.seg'))document.querySelector('.seg').scrollLeft=scroll;
 fill();tick()
}
function runTask(cmd){
 let [k,p]=cmd.split(':'),n=+p,id=markKey();
 switch(k){
 case 'unlock':{let p=$('pass').value.trim().split('#').pop();if(!/^[\w-]{43}$/.test(p)){say('请粘贴完整链接');return}location.hash=p;location.reload();break}
 case 'back':back();break;
 case 'close':shut();break;
 case 'font':z.large=!z.large;save();header();say(z.large?'正文已放大':'已恢复字号');break;
 case 'day':page=n;draw();break;
 case 'done':z.tasks[page]=!z.tasks[page];save();say(z.tasks[page]?'这一组完成了':'已取消标记');back();break;
 case 'filter':filter=p;draw();break;
 case 'readmark':z.read[page]=!z.read[page];save();draw();break;
 case 'reveal':reveal=!reveal;draw();if(view=='write'&&reveal)$('cnt').scrollIntoView({block:'center'});break;
 case 'mark':if(id){z.mark[id]=!z.mark[id];save();header();say(z.mark[id]?'已放进复盘页的收藏':'已取消收藏')}break;
 case 'set':newSet(p);break;
 case 'resume':if(z.run)enter(z.run);break;
 case 'pick':if(quiz.done||(!quiz.mock&&quiz.picks[id]!=null))break;{let q=quiz.ids[quiz.i];quiz.picks[q]=n;if(!quiz.mock)record(question(q),n);persist();draw();if(!quiz.mock){let line=document.querySelector('.choice.good');if(line&&line.getBoundingClientRect().bottom>innerHeight-145)line.scrollIntoView({block:'center'})}}break;
 case 'jump':shut();quiz.i=n;quiz.result=false;persist();draw();scrolltop();break;
 case 'grid':modal('<div class="bar sec"><h2>答题卡</h2>'+tap('close','close','关闭')+'</div>'+meta('已答 '+Object.keys(quiz.picks).length+' 题 · 点题号跳转')+gridRun()+(quiz.mock&&!quiz.done?cta('submit','交卷','wide'):''));break;
 case 'mistake':if(z.fail[id])delete z.fail[id];else z.fail[id]=true;save();draw();say(z.fail[id]?'已加入错题':'已移出错题');break;
 case 'mock':mock(n);break;
 case 'startmock':shut();enter({ids:Q.filter(o=>o.id[0]=='AB'[n-1]).map(o=>o.id),i:0,label:'模拟'+(n==1?'一':'二'),mock:n,picks:{},until:Date.now()+3000000});break;
 case 'review':shut();z.mock[n].result=true;enter(z.mock[n]);break;
 case 'results':quiz.result=true;draw();scrolltop();break;
 case 'submit':case 'end':{
 let left=quiz.ids.length-Object.keys(quiz.picks).length;
 if(!left&&!quiz.mock){endSet();break}
 modal(lead(quiz.mock?'现在交卷？':'结束这组练习？',left?'还有 '+left+' 道未作答。'+(quiz.mock?'交卷后按错题计算。':'未作答的题会放进错题。'):'已经完成全部题目。')+buttons(cta('close','再检查','line')+cta('finish','确认提交')));break}
 case 'finish':endSet();break;
 case 'point':if(score[n])delete score[n];else score[n]=true;{let el=document.querySelector('[data-do="'+cmd+'"]');el.classList.toggle('yes',!!score[n]);el.setAttribute('aria-pressed',!!score[n]);el.querySelector('.sq').textContent=score[n]?'✓':num(n+1);$('cnt').textContent=Object.keys(score).length+' / '+S[page-1].points.length}break;
 case 'learn':z.know[page]=p;save();say(p=='yes'?'记下了，明天再试着复述一次':'已加入待复背');draw();break;
 case 'timer':state={timer:Date.now()+(page>74?1500:page>64?480:90)*1000,n:page};tick();break;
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
 let clean={stats:{},fail:{},mark:{},know:{},draft:{},read:{},tasks:{},mock:{},run:null,large:!!v.large};
 for(let q of Q){let k=q.id;if(v.stats[k])clean.stats[k]={ok:!!v.stats[k].ok,tries:Math.abs(+v.stats[k].tries)||1};if(v.fail[k])clean.fail[k]=true}
 for(let k of Object.keys(v.mark))if(/^([HABgsf]\d{1,3})$/.test(k)&&v.mark[k]&&(question(k)||(/^g/.test(k)&&lesson(+k.slice(1)))||(/^s/.test(k)&&S[k.slice(1)-1])||(/^f/.test(k)&&imgQuiz[k.slice(1)])))clean.mark[k]=true;
 for(let {n} of S){if(['yes','no'].includes(v.know[n]))clean.know[n]=v.know[n];if(typeof v.draft[n]=='string')clean.draft[n]=v.draft[n]}
 for(let {p} of G)if(v.read[p])clean.read[p]=true;routes.forEach((_,i)=>{if(v.tasks[i])clean.tasks[i]=true});
 for(let n of [0,1,2]){let run=n?v.mock[n]:v.run;if(!run)continue;if(!Array.isArray(run.ids)||run.ids.length>244||!run.ids.length||run.ids.some(id=>typeof id!='string'||!question(id))||!Number.isInteger(run.i)||!run.ids[run.i])throw Error();
 let r={ids:run.ids,i:run.i,label:String(run.label),picks:{}};for(let id of r.ids)if(Number.isInteger(run.picks[id])&&question(id).opts[run.picks[id]])r.picks[id]=run.picks[id];
 if(n){Object.assign(r,{mock:n,done:!!run.done,until:Number(run.until)||Date.now(),total:r.ids.filter(id=>question(id).a===r.picks[id]).length});clean.mock[n]=r}else clean.run=r}
 z=clean;save();location.reload()}catch{shut();say('请确认是这个网站导出的进度文件')}
}
document.addEventListener('click',e=>{let el=e.target.closest('[data-do]');if(el&&!el.disabled)runTask(el.dataset.do)});
document.addEventListener('input',e=>{if(e.target.id=='draft'){z.draft[page]=e.target.value;save()}if(e.target.id=='find'){word=e.target.value;$('hits').innerHTML=lookup()}});
start()

