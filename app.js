'use strict';
const $=s=>document.querySelector(s), A=$('#app'), H=$('#header'), N=$('#nav');
const levels=['A1','A2','B1','B2','C1','C2'], levelNames=['საწყისი დონე','საბაზისო დონე','საშუალო დონე','ზედა საშუალო დონე','მაღალი დონე','უმაღლესი დონე'];
const labels={home:'მთავარი',languages:'ენის არჩევა',levels:'დონეები',course:'კურსის გეგმა',lessons:'გაკვეთილები',lesson:'გაკვეთილი',vocabulary:'ლექსიკა',categories:'კატეგორიები',words:'სიტყვების კატალოგი',word:'სიტყვის დეტალები',flash:'სასწავლო ქარდები',translation:'თარგმანი',grammar:'გრამატიკული რჩევები',practice:'სავარჯიშოები',quiz:'აირჩიე თარგმანი',fill:'შეავსე სიტყვა',listening:'მოსმენა',results:'შედეგები',review:'გამეორება',learned:'ნასწავლი სიტყვები',saved:'შენახული სიტყვები',progress:'პროგრესი',achievements:'მიღწევები',settings:'პარამეტრები'};
const defaults={level:'A1',goal:10,learned:{},saved:{},review:{},days:{},tests:[],sound:true};
let st;try{st={...defaults,...JSON.parse(localStorage.getItem('lexivela.v1')||'{}')}}catch{st={...defaults}}
let words=[],dataError='',category='',lessonIndex=0,wordIndex=0,flashList=[],flashIndex=0,flipped=false,quizList=[],qi=0,score=0,answered=false,choice='',search='',lessonTab='words',quizMode='quiz',quizOptions=[];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const save=()=>{try{localStorage.setItem('lexivela.v1',JSON.stringify(st))}catch{}};
const day=()=>new Date().toLocaleDateString('sv-SE');
const pick=(o,keys)=>keys.map(k=>o?.[k]).find(v=>v!==undefined&&v!==null&&v!=='');
const str=v=>Array.isArray(v)?v.map(str).filter(Boolean).join(', '):typeof v==='object'&&v!==null?str(pick(v,['ka','georgian','text','translation','value','name','de'])):String(v??'');
const slug=v=>String(v??'').trim();
function normalize(raw){
 const arr=Array.isArray(raw)?raw:raw.words??raw.entries??raw.vocabulary??raw.data??[];
 if(!Array.isArray(arr))return [];
 return arr.map((o,i)=>{
 const de=str(pick(o,['word','german','de','lemma','german_word','term'])),ka=str(pick(o,['translation_ka','georgian','ka','translation','meaning_ka','meaning','translations_ka','translations']));
 const lv=slug(pick(o,['cefr','level','cefr_level','CEFR'])).toUpperCase();
 const ex=pick(o,['examples','example_sentences','example','sentences']);
 return {id:String(o.id??o.unique_id??(lv+'-'+i)),de,ka,level:levels.includes(lv)?lv:'A1',category:str(pick(o,['category_ka','category','topic_ka','topic']))||'სხვა',ipa:str(pick(o,['ipa','pronunciation_ipa'])),phonetic:str(pick(o,['phonetic_ka','georgian_phonetic','pronunciation_ka','phonetic','transcription_ka'])),pos:str(pick(o,['part_of_speech_ka','part_of_speech','pos'])),plural:str(pick(o,['plural','plural_form'])),grammar:str(pick(o,['grammar_tip_ka','grammar_ka','grammar_tip','grammar','notes_ka'])),examples:(Array.isArray(ex)?ex:ex?[ex]:[]).map(e=>typeof e==='string'?{de:e,ka:'',phonetic:''}:{de:str(pick(e,['de','german','sentence','example_de','text','sentence_de'])),ka:str(pick(e,['ka','georgian','translation','translation_ka','sentence_ka','example_ka'])),phonetic:str(pick(e,['phonetic_ka','pronunciation_ka','georgian_phonetic']))}).filter(e=>e.de),raw:o};
 }).filter(w=>w.de&&w.ka);
}
const current=()=>words.filter(w=>w.level===st.level);
const cats=()=>[...new Set(current().map(w=>w.category))];
const group=()=>current().filter(w=>w.category===category);
const lessons=()=>{let g=group();return Array.from({length:Math.ceil(g.length/15)},(_,i)=>g.slice(i*15,i*15+15))};
const lesson=()=>lessons()[lessonIndex]||[];
const countLearned=a=>a.filter(w=>st.learned[w.id]).length;
const pct=a=>a.length?Math.round(countLearned(a)/a.length*100):0;
const today=()=>st.days[day()]||0;
function streak(){let d=new Date(),n=0; if(!st.days[d.toLocaleDateString('sv-SE')])d.setDate(d.getDate()-1);while(st.days[d.toLocaleDateString('sv-SE')]){n++;d.setDate(d.getDate()-1)}return n}
const btn=(t,r,cls='primary')=>'<button class="'+cls+'" data-go="'+esc(r)+'">'+esc(t)+'</button>';
const PNG={"target":"assets/target.png","star":"assets/star.png","cap":"assets/cap.png","progress":"assets/progress.png","course":"assets/course.png","home":"assets/home.png","courses":"assets/courses.png","study":"assets/study.png","stats":"assets/stats.png","settings":"assets/settings.png","berlin":"assets/berlin.png","globe":"assets/globe.png","headphones":"assets/headphones.png","mountain":"assets/mountain.png","castle":"assets/castle.png","traveler":"assets/traveler.png"};
const IMAP={"▥":"progress","▤":"course","◎":"target","♫":"headphones","★":"star","◇":"star","⌂":"home","▣":"study","⚙":"settings","✎":"target","↻":"target","✓":"target","⌕":"globe","ℹ":"cap"};
const picture=(key,cls='')=>'<img class="'+cls+'" src="'+PNG[key]+'" alt="" decoding="async" draggable="false">';
const icon=(s,p=false)=>'<span class="glyph '+(p?'purple':'')+' '+(/^[\u{1F1E6}-\u{1F1FF}]+$/u.test(s)?'flagicon':'')+'" aria-hidden="true">'+(IMAP[s]?picture(IMAP[s]):esc(s))+'</span>';
const bar=(n,gold=false)=>{const v=Math.round(Math.max(0,Math.min(100,n||0)));return '<div class="bar '+(gold?'gold':'')+'" role="progressbar" aria-valuenow="'+v+'" aria-valuemin="0" aria-valuemax="100"><i style="--p:'+v+'%"></i></div>'};
const tile=(i,t,sub,r,extra='',p=false)=>'<button class="tile animate '+extra+'" data-go="'+esc(r)+'">'+icon(i,p)+'<span class="grow"><h3>'+esc(t)+'</h3><p>'+esc(sub)+'</p></span>'+(extra==='continue'?picture('headphones','continue-art'):'')+'<span class="chev">'+(extra==='continue'?'▶':'›')+'</span></button>';
const mini=(i,t,r,p=false)=>'<button class="mini animate" data-go="'+esc(r)+'">'+picture(({vocabulary:'globe',categories:'globe',words:'globe',listening:'headphones',practice:'target',saved:'star',review:'target',learned:'cap',levels:'mountain',course:'castle'})[r]||IMAP[i]||'cap','mini-art')+'<span>'+esc(t)+'</span></button>';
const artNames=['berlin','globe','mountain','castle','headphones','traveler'];
const hero=(title,sub,id,lav=false)=>'<section class="hero animate '+(lav?'lav ':'')+({home:'homehero',languages:'languagehero',levels:'compact',course:'compact',lessons:'compact',lesson:'compact'}[A.dataset.page]||'')+'"><div class="copy"><div class="eyebrow">LEXIVELA · DEUTSCH</div><h1>'+esc(title)+'</h1><p>'+esc(sub)+'</p></div>'+picture(artNames[id],'art')+'<span class="spark" aria-hidden="true">✦</span></section>';
const empty=(title='სიტყვების ბაზა ჯერ არ არის დამატებული',sub='სრული JSON ბაზის დამატების შემდეგ სასწავლო მასალა ავტომატურად გამოჩნდება.')=>'<div class="card empty">'+icon('▤',true)+'<h3>'+esc(title)+'</h3><p>'+esc(sub)+'</p>'+btn('კურსებზე დაბრუნება','levels','secondary')+'</div>';
const speech=t=>{if('speechSynthesis' in window&&st.sound){speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.lang='de-DE';u.rate=.85;speechSynthesis.speak(u)}else if(st.sound)alert('ამ ბრაუზერში გამოთქმა მიუწვდომელია')};
const speakButton=t=>'<button class="speak" data-say="'+esc(t)+'" aria-label="მოსმენა">◖))</button>';
function nav(route){if(location.hash==='#'+route)render();else location.hash=route}
function route(){return (location.hash.slice(1)||'home').split('/')[0]}
function list(a){return a.length?'<div class="card">'+a.map(w=>'<div class="list-word"><button data-go="word/'+words.indexOf(w)+'"><strong>'+esc(w.de)+'</strong><br><small>'+esc(w.ka)+'</small></button>'+speakButton(w.de)+'</div>').join('')+'</div>':empty('სიტყვები ვერ მოიძებნა','შეცვალე ფილტრი ან დაამატე სასწავლო ბაზა.')}
function stat(n,t){return '<div class="mini"><div class="stat">'+esc(n)+'</div><small>'+esc(t)+'</small></div>'}
function render(){
 let raw=location.hash.slice(1)||'home',parts=raw.split('/'),r=parts[0];if(!Object.hasOwn(labels,r))r='home';
 A.dataset.page=r;
 if(parts[1]!==undefined){if(r==='course'&&levels.includes(parts[1])){st.level=parts[1];save()}if(r==='lessons')category=decodeURIComponent(parts[1]);if(r==='lesson')lessonIndex=Number(parts[1])||0;if(r==='word')wordIndex=Number(parts[1])||0;}
 H.innerHTML=r==='home'?'<strong class="brand"><span class="logo" aria-hidden="true"><i></i><i></i><i></i></span>LexiVela</strong><button class="flag" data-go="languages" aria-label="ენის არჩევა">🇩🇪 ▾</button>':'<button class="back" data-back aria-label="უკან">‹</button><strong>'+esc(labels[r])+'</strong>'+(['languages','levels','progress','settings','achievements','vocabulary'].includes(r)?'<span class="header-spacer" aria-hidden="true"></span>':'<span class="pill">'+esc(st.level)+'</span>');
 let active=['levels','course','lessons','lesson'].includes(r)?'levels':['vocabulary','categories','words','word','flash','translation','grammar','practice','quiz','fill','listening','results','review','learned','saved'].includes(r)?'vocabulary':r==='achievements'?'progress':r;
 N.innerHTML=[['⌂','მთავარი','home'],['▤','კურსები','levels'],['▣','სწავლა','vocabulary'],['▥','პროგრესი','progress'],['⚙','პარამეტრები','settings']].map(([i,t,x])=>'<button class="'+(active===x?'active':'')+'" data-go="'+x+'"'+(active===x?' aria-current="page"':'')+'>'+picture(({home:'home',levels:'courses',vocabulary:'study',progress:'stats',settings:'settings'})[x],'nav-art')+t+'</button>').join('');
 let h='',a=current(),w=words[wordIndex],l=lesson();
 switch(r){
 case 'home':
 h=hero('გამარჯობა! 👋','ვისწავლოთ გერმანული ერთად. ყოველი დღე ახალი ნაბიჯია.',0)+
 '<div class="card"><div class="row">'+icon('▥')+'<div class="grow"><h3>ჩემი პროგრესი</h3><small>'+st.level+' დონე · '+countLearned(a)+' / '+a.length+' სიტყვა</small></div><strong>'+pct(a)+'%</strong></div>'+bar(pct(a))+'</div>'+
 tile('▤','გააგრძელე სწავლა',st.level+' · აირჩიე კატეგორია','course','continue')+
 '<div class="card"><div class="row">'+icon('◎',true)+'<div class="grow"><h3>დღიური მიზანი</h3><small>'+today()+' / '+st.goal+' სიტყვა</small>'+bar(today()/st.goal*100,true)+'</div><span class="pill">🔥 '+streak()+' დღე</span></div></div>'+
 '<h2>კატეგორიები</h2><div class="grid four">'+mini('▤','სიტყვები','vocabulary',true)+mini('♫','მოსმენა','listening',true)+mini('◎','ვარჯიში','practice',true)+mini('★','რჩეულები','saved')+'</div>'+
 '<div class="card tip gold row">'+picture('cap','tip-art')+'<p>გაიუმჯობესე შენი გერმანული ყოველდღიური ვარჯიშითა და ახალი სიტყვებით.</p></div><h2>შენი სასწავლო მოგზაურობა</h2><div class="grid journey">'+mini('A1','აირჩიე დონე','levels',true)+mini('▤','ჩემი კურსი','course')+'</div>'+(!words.length?'<div class="notice">სიტყვების სრული JSON ბაზა ჯერ არ არის დამატებული.</div>':'');break;
 case 'languages':
 h=hero('აირჩიე სასწავლო ენა','ამჟამად მხარდაჭერილია გერმანული',1,true)+tile('🇩🇪','გერმანული','Deutsch','levels','selected')+['🇬🇧|ინგლისური|English','🇫🇷|ფრანგული|Français','🇪🇸|ესპანური|Español','🇮🇹|იტალიური|Italiano'].map(x=>{let [i,t,s]=x.split('|');return '<div class="tile">'+icon(i)+'<div class="grow"><h3>'+t+'</h3><p>'+s+'</p></div><small>მალე</small></div>'}).join('');break;
 case 'levels':
 h=hero('აირჩიე შენი დონე','CEFR სტანდარტის მიხედვით',2)+levels.map((x,i)=>tile(x,levelNames[i],words.filter(w=>w.level===x).length+' სიტყვა','course/'+x,x===st.level?'selected':'',i>0)).join('');break;
 case 'course':
 h=hero('გერმანული — '+st.level,levelNames[levels.indexOf(st.level)],3,true)+'<div class="card"><div class="row between"><h3>კურსის პროგრესი</h3><strong>'+pct(a)+'%</strong></div>'+bar(pct(a))+'</div><div class="grid">'+stat(a.length,'სიტყვა')+stat(cats().length,'კატეგორია')+stat(st.level,'CEFR დონე')+'</div><h2>გაკვეთილების ჯგუფები</h2>'+ (cats().length?cats().map((c,i)=>tile(String(i+1),c,a.filter(w=>w.category===c).length+' სიტყვა','lessons/'+encodeURIComponent(c),'',true)).join(''):empty());break;
 case 'lessons':
 h=hero(category||'გაკვეთილები',st.level+' · '+lessons().length+' გაკვეთილი',4,true)+ (lessons().length?lessons().map((v,i)=>tile(pct(v)===100?'✓':'▶','გაკვეთილი '+(i+1),v.length+' სიტყვა · '+pct(v)+'%','lesson/'+i,'',true)).join(''):empty());break;
 case 'lesson':
 h=hero(category||'გაკვეთილი','გაკვეთილი '+(lessonIndex+1)+' · '+l.length+' სიტყვა',5)+ '<div class="tabs">'+[['words','სიტყვები'],['examples','მაგალითები'],['tips','რჩევები']].map(([k,t])=>'<button data-tab="'+k+'" class="'+(lessonTab===k?'active':'')+'">'+t+'</button>').join('')+'</div>';
 if(lessonTab==='words')h+=list(l);else if(lessonTab==='examples')h+=l.flatMap(w=>w.examples).map(e=>'<div class="card row"><div class="grow"><h3>'+esc(e.de)+'</h3><p>'+esc(e.ka)+'</p></div>'+speakButton(e.de)+'</div>').join('')||empty('მაგალითები ჯერ არ არის','');else h+=l.filter(w=>w.grammar).map(w=>'<div class="card"><h3>'+esc(w.de)+'</h3><p>'+esc(w.grammar)+'</p></div>').join('')||empty('რჩევები ჯერ არ არის','');
 if(l.length)h+='<button class="primary" data-start="lesson">დაიწყე სწავლა</button>';break;
 case 'vocabulary':
 h=hero('ლექსიკის სწავლა','ისწავლე, გაიმეორე და შეამოწმე ცოდნა',4,true)+'<div class="grid">'+mini('▤','კატეგორიები','categories')+mini('⌕','ყველა სიტყვა','words',true)+mini('◎','სავარჯიშოები','practice',true)+mini('↻','გამეორება','review')+mini('✓','ნასწავლი','learned',true)+mini('★','შენახული','saved')+'</div><button class="primary" data-start="level">სასწავლო ქარდების დაწყება</button>'+tile('ℹ','გრამატიკული რჩევები','სიტყვებთან დაკავშირებული ინფორმაცია','grammar');break;
 case 'categories':
 h='<h1>თემატური კატეგორიები</h1>'+ (cats().length?cats().map((c,i)=>tile(String(i+1),c,a.filter(w=>w.category===c).length+' სიტყვა','lessons/'+encodeURIComponent(c),'',true)).join(''):empty());break;
 case 'words':h='<label for="search">სიტყვის ძიება</label><input id="search" placeholder="გერმანულად ან ქართულად" value="'+esc(search)+'"><label for="levelSelect">დონე</label><select id="levelSelect">'+levels.map(x=>'<option '+(x===st.level?'selected':'')+'>'+x+'</option>').join('')+'</select><div id="wordList">'+list(a.filter(w=>(w.de+' '+w.ka).toLowerCase().includes(search.toLowerCase())).slice(0,200))+'</div>';break;
 case 'word':h=w?'<div class="card flash"><span class="pill">'+esc(w.level)+' · '+esc(w.pos)+'</span><div class="word">'+esc(w.de)+'</div><p>'+esc(w.ipa)+'</p><p>'+esc(w.phonetic)+'</p><h2>'+esc(w.ka)+'</h2>'+speakButton(w.de)+'<button class="secondary" data-save="'+esc(w.id)+'">'+(st.saved[w.id]?'★ შენახულია':'☆ შენახვა')+'</button></div>'+ (w.plural?'<div class="card">მრავლობითი: '+esc(w.plural)+'</div>':'')+(w.grammar?'<div class="card"><h3>გრამატიკა</h3><p>'+esc(w.grammar)+'</p></div>':'')+w.examples.map(e=>'<div class="card"><div class="row"><div class="grow"><h3>'+esc(e.de)+'</h3><p>'+esc(e.ka)+'</p><small>'+esc(e.phonetic)+'</small></div>'+speakButton(e.de)+'</div></div>').join(''):empty();break;
 case 'flash':case 'translation':
 w=flashList[flashIndex];h=w?'<div class="row between"><small>სასწავლო სესია</small><strong>'+(flashIndex+1)+' / '+flashList.length+'</strong></div>'+bar(flashIndex/flashList.length*100,true)+'<div class="card flash"><div class="row between"><span class="pill">'+esc(w.level)+' · '+esc(w.pos)+'</span><button data-save="'+esc(w.id)+'" aria-label="შენახვა">'+(st.saved[w.id]?'★':'☆')+'</button></div><div class="word">'+esc(r==='translation'?w.ka:w.de)+'</div><p>'+esc(w.ipa)+'</p><p>'+esc(w.phonetic)+'</p>'+speakButton(w.de)+(w.examples[0]?'<div class="card"><h3>'+esc(w.examples[0].de)+'</h3><small>'+esc(r==='translation'?w.examples[0].ka:w.examples[0].phonetic)+'</small></div>':'')+btn(r==='translation'?'სიტყვაზე დაბრუნება':'თარგმანის ნახვა',r==='translation'?'flash':'translation','secondary')+'</div><div class="grid"><button class="secondary" data-mark="again">↻ დამავიწყდა</button><button class="primary" data-mark="learned">✓ ვისწავლე</button></div>':empty('სესია დასრულდა','შეგიძლია სხვა კატეგორია აირჩიო.');break;
 case 'grammar':h='<h1>გრამატიკული რჩევები</h1>'+ (a.filter(w=>w.grammar).length?a.filter(w=>w.grammar).slice(0,150).map(w=>'<div class="card"><h3>'+esc(w.de)+'</h3><p>'+esc(w.grammar)+'</p></div>').join(''):empty('გრამატიკული მასალა ჯერ არ არის','JSON-ში არსებული რჩევები აქ გამოჩნდება.'));break;
 case 'practice':h=hero('შეამოწმე ცოდნა','აირჩიე სავარჯიშოს ტიპი',4,true)+tile('◎','სწორი თარგმანი','მრავალვარიანტიანი ტესტი','quiz')+tile('✎','გამოტოვებული სიტყვა','წერითი სავარჯიშო','fill','',true)+tile('♫','მოსმენა','მოისმინე და ამოიცანი','listening','',true);break;
 case 'quiz':case 'fill':case 'listening':
 if(quizMode!==r||!quizList.length){quizMode=r;quizList=a.filter(x=>r!=='fill'||x.examples.some(e=>e.de.toLowerCase().includes(x.de.toLowerCase()))).slice().sort(()=>Math.random()-.5).slice(0,10);qi=0;score=0;answered=false;choice='';quizOptions=[]}
 w=quizList[qi];if(!w){h=empty('სავარჯიშოსთვის მონაცემები არ არის','საჭიროა შესაბამისი სიტყვები და მაგალითები.');break}
 if(!quizOptions.length)quizOptions=[...new Set([r==='listening'?w.de:w.ka,...a.filter(x=>x.id!==w.id).sort(()=>Math.random()-.5).map(x=>r==='listening'?x.de:x.ka)])].slice(0,4).sort(()=>Math.random()-.5);
 let ex=w.examples.find(e=>e.de.toLowerCase().includes(w.de.toLowerCase()));let prompt=r==='fill'&&ex?ex.de.replace(new RegExp(w.de.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&'),'i'),'_____'):w.de;
 h='<div class="row between"><small>კითხვა</small><strong>'+(qi+1)+' / '+quizList.length+'</strong></div>'+bar(qi/quizList.length*100,true)+'<div class="card flash"><h3>'+ (r==='listening'?'მოისმინე სიტყვა':r==='fill'?'ჩაწერე გამოტოვებული სიტყვა':'აირჩიე სწორი თარგმანი')+'</h3>'+(r==='listening'?speakButton(w.de):'<div class="word">'+esc(prompt)+'</div>')+'</div>';
 if(r==='fill')h+='<label for="answer">პასუხი</label><input id="answer" '+(answered?'disabled':'')+' value="'+esc(choice)+'" autocomplete="off">'+(!answered?'<button class="primary" data-check>შემოწმება</button>':'');
 else h+='<div class="options">'+quizOptions.map(x=>'<button data-answer="'+esc(x)+'" '+(answered?'disabled':'')+' class="'+(answered&&(x===(r==='listening'?w.de:w.ka))?'right':answered&&choice===x?'wrong':'')+'">'+esc(x)+'</button>').join('')+'</div>';
 if(answered)h+='<div class="notice">სწორი პასუხი: '+esc(r==='quiz'?w.ka:w.de)+'</div><button class="primary" data-next>შემდეგი →</button>';break;
 case 'results':h='<div class="card empty">'+icon('★')+'<h1>ტესტი დასრულდა!</h1><div class="stat">'+(quizList.length?Math.round(score/quizList.length*100):0)+'%</div><p>'+score+' / '+quizList.length+' სწორი პასუხი</p></div>'+btn('სავარჯიშოებზე დაბრუნება','practice');break;
 case 'review':{let due=words.filter(w=>st.review[w.id]&&st.review[w.id]<=Date.now());h=hero('ყოველდღიური გამეორება',due.length+' სიტყვა გელოდება',4,true)+(due.length?'<button class="primary" data-start="review">დაიწყე გამეორება</button>'+list(due.slice(0,100)):empty('დღეს გასამეორებელი სიტყვები არ არის','ნასწავლი სიტყვები გამეორებაში ავტომატურად დაემატება.'));break}
 case 'learned':h='<h1>ნასწავლი სიტყვები</h1>'+list(words.filter(w=>st.learned[w.id]));break;
 case 'saved':h='<h1>შენახული სიტყვები</h1>'+list(words.filter(w=>st.saved[w.id]));break;
 case 'progress':h=hero('ჩემი პროგრესი','მცირე ნაბიჯები ყოველდღე',2,true)+'<div class="grid">'+stat(countLearned(words),'ნასწავლი სიტყვა')+stat(streak(),'დღის სერია')+stat(st.tests.length,'ტესტი')+stat(pct(words)+'%','სრული პროგრესი')+'</div><h2>დონეების მიხედვით</h2>'+levels.map(x=>{let q=words.filter(w=>w.level===x);return '<div class="card"><div class="row between"><strong>'+x+'</strong><small>'+countLearned(q)+' / '+q.length+'</small></div>'+bar(pct(q))+'</div>'}).join('')+tile('★','მიღწევები','შენი სასწავლო მიზნები','achievements');break;
 case 'achievements':h='<h1>მიღწევები</h1>'+[[1,'პირველი სიტყვა'],[10,'ათი სიტყვა'],[100,'ასი სიტყვა'],[500,'ხუთასი სიტყვა']].map(([n,t])=>'<div class="tile">'+icon(countLearned(words)>=n?'★':'◇')+'<div class="grow"><h3>'+t+'</h3><p>'+Math.min(countLearned(words),n)+' / '+n+'</p>'+bar(countLearned(words)/n*100)+'</div></div>').join('');break;
 case 'settings':h='<div class="card"><label for="goal">დღიური მიზანი</label><select id="goal">'+[5,10,15,20,30].map(x=>'<option '+(st.goal===x?'selected':'')+'>'+x+'</option>').join('')+'</select><label class="row between">გამოთქმის ხმა <input style="width:24px;min-height:24px" type="checkbox" id="sound" '+(st.sound?'checked':'')+'></label></div>'+tile('🇩🇪','სასწავლო ენა','გერმანული','languages')+tile('A1','დონის შეცვლა',st.level,'levels')+'<button class="secondary" data-export>პროგრესის ექსპორტი</button><button class="secondary" data-reset>პროგრესის გასუფთავება</button><div class="notice">ანგარიში არ არის საჭირო. მონაცემები ინახება მხოლოდ ამ ბრაუზერში. ვერსია 3.1</div>';break;
 }
 A.innerHTML=h+(dataError?'<div class="notice">'+esc(dataError)+'</div>':'');
 A.classList.remove('enter');void A.offsetWidth;Array.from(A.children).forEach((el,i)=>{el.classList.add('animate');el.style.setProperty('--n',String(Math.min(i,8)))});A.classList.add('enter');A.scrollTop=0;
}
function start(mode){let a=mode==='lesson'?lesson():mode==='review'?words.filter(w=>st.review[w.id]&&st.review[w.id]<=Date.now()):current().filter(w=>!st.learned[w.id]);flashList=a.slice(0,15);flashIndex=0;nav('flash')}
function answer(v){if(answered)return;let w=quizList[qi];if(!w)return;choice=v;answered=true;if(v.trim().toLocaleLowerCase('de-DE')===(quizMode==='quiz'?w.ka:w.de).trim().toLocaleLowerCase('de-DE'))score++;render()}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;let d=b.dataset;
 if(d.go){if(['quiz','fill','listening'].includes(d.go)){quizList=[];quizOptions=[]}nav(d.go)}
 else if('back'in d){if(history.length>1&&location.hash!=='#home')history.back();else nav('home')}
 else if(d.say)speech(d.say);
 else if(d.tab){lessonTab=d.tab;render()}
 else if(d.start)start(d.start);
 else if(d.save){st.saved[d.save]=!st.saved[d.save];save();render()}
 else if(d.mark){let w=flashList[flashIndex];if(!w)return;if(d.mark==='learned'){if(!st.learned[w.id])st.days[day()]=today()+1;st.learned[w.id]=true;st.review[w.id]=Date.now()+86400000}else{delete st.learned[w.id];st.review[w.id]=Date.now()+600000}save();flashIndex++;nav('flash')}
 else if(d.answer!==undefined)answer(d.answer);
 else if('check'in d)answer($('#answer')?.value||'');
 else if('next'in d){qi++;answered=false;choice='';quizOptions=[];if(qi>=quizList.length){st.tests.push({date:day(),score,total:quizList.length});save();nav('results')}else render()}
 else if('reset'in d&&confirm('გსურს მხოლოდ ამ მოწყობილობის პროგრესის გასუფთავება?')){st={...defaults,learned:{},saved:{},review:{},days:{},tests:[]};save();render()}
 else if('export'in d){let link=document.createElement('a');let url=URL.createObjectURL(new Blob([JSON.stringify(st,null,2)],{type:'application/json'}));link.href=url;link.download='lexivela-progress.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
});
document.addEventListener('input',e=>{if(e.target.id==='search'){search=e.target.value;$('#wordList').innerHTML=list(current().filter(w=>(w.de+' '+w.ka).toLowerCase().includes(search.toLowerCase())).slice(0,200))}});
document.addEventListener('change',e=>{if(e.target.id==='levelSelect'){st.level=e.target.value;save();render()}if(e.target.id==='goal'){st.goal=Number(e.target.value);save()}if(e.target.id==='sound'){st.sound=e.target.checked;save()}});
window.addEventListener('hashchange',render);
render();
fetch('data/words.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(raw=>{words=normalize(raw);render()}).catch(()=>{dataError='JSON მონაცემების ჩატვირთვა ვერ მოხერხდა.';render()});
