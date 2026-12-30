const $=id=>document.getElementById(id);
const KEY='stride-training-v1';
const achievements=[
 {id:'first',name:'Erster Schritt',desc:'Erstes Training',icon:'🐾',test:s=>s.length>=1},
 {id:'ten',name:'Dranbleiben',desc:'10 Einheiten',icon:'🌱',test:s=>s.length>=10},
 {id:'twentyfive',name:'Trainingsbuddy',desc:'25 Einheiten',icon:'🐈',test:s=>s.length>=25},
 {id:'hour',name:'Eine Stunde',desc:'60 Minuten gesamt',icon:'⏱️',test:s=>total(s)>=60},
 {id:'fivehours',name:'Ausdauer',desc:'5 Stunden gesamt',icon:'💚',test:s=>total(s)>=300},
 {id:'long',name:'Langer Atem',desc:'60 Minuten am Stück',icon:'🔥',test:s=>s.some(x=>x.seconds>=3600)},
 {id:'tenhours',name:'Maschine',desc:'10 Stunden gesamt',icon:'🏆',test:s=>total(s)>=600},
 {id:'hundred',name:'Legende',desc:'100 Einheiten',icon:'👑',test:s=>s.length>=100}
];
let sessions=load(), startedAt=null, ticker=null, pendingSeconds=0, earned=new Set(JSON.parse(localStorage.getItem('stride-earned-v1')||'[]'));
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return []}}
function save(){localStorage.setItem(KEY,JSON.stringify(sessions))}
function total(list){return list.reduce((a,x)=>a+x.seconds,0)/60}
function fmt(seconds){let h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),s=seconds%60;return [h,m,s].map(v=>String(v).padStart(2,'0')).join(':')}
function pretty(seconds){let m=Math.round(seconds/60);return m>=60?`${Math.floor(m/60)} Std. ${m%60} Min.`:`${m} Min.`}
function weekStart(){let d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d}
function render(){
 $('sessionCount').textContent=sessions.length;
 $('totalTime').innerHTML=`${(total(sessions)/60).toFixed(1).replace('.',',')} <small>Std.</small>`;
 let weekly=sessions.filter(x=>new Date(x.date)>=weekStart()).reduce((a,x)=>a+x.seconds,0);
 $('weekTime').innerHTML=`${Math.round(weekly/60)} <small>Min.</small>`;
 $('historyList').innerHTML=sessions.length?sessions.slice().reverse().slice(0,12).map(x=>`<div class="history-item"><div><div class="history-duration">${pretty(x.seconds)}</div><div class="history-date">${new Date(x.date).toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'long',year:'numeric'})}</div></div><span>✓</span></div>`).join(''):'<div class="empty-state">Noch keine Einheiten. Dein erster Eintrag wartet! 💚</div>';
 let unlocked=achievements.filter(a=>a.test(sessions));
 $('achievementCount').textContent=`${unlocked.length} / ${achievements.length}`;
 $('achievementGrid').innerHTML=achievements.map(a=>{let ok=a.test(sessions);return `<article class="achievement ${ok?'':'locked'}"><div class="medal">${ok?a.icon:'🔒'}</div><strong>${a.name}</strong><small>${a.desc}</small></article>`}).join('');
 unlocked.forEach(a=>{if(!earned.has(a.id)){earned.add(a.id);localStorage.setItem('stride-earned-v1',JSON.stringify([...earned]));toast(`Achievement freigeschaltet: ${a.name} ${a.icon}`)}});
}
function toast(msg){let t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2800)}
function updateTimer(){$('timer').textContent=fmt(Math.floor((Date.now()-startedAt)/1000))}
$('todayLabel').textContent=new Date().toLocaleDateString('de-DE',{weekday:'short',day:'2-digit',month:'short'});
$('startButton').addEventListener('click',()=>{startedAt=Date.now();$('startButton').hidden=true;$('stopButton').hidden=false;$('timer').hidden=false;$('statusEyebrow').textContent='DU BIST DRAN';$('heroTitle').textContent='Stark. Du machst das.';$('heroSubtitle').textContent='Ein Schritt nach dem anderen.';updateTimer();ticker=setInterval(updateTimer,1000)});
$('stopButton').addEventListener('click',()=>{pendingSeconds=Math.max(0,Math.floor((Date.now()-startedAt)/1000));clearInterval(ticker);$('durationMinutes').value=Math.floor(pendingSeconds/60);$('durationSeconds').value=pendingSeconds%60;$('durationDialog').showModal()});
$('durationForm').addEventListener('submit',e=>{if(e.submitter?.value==='cancel'){resetRun();return}e.preventDefault();let mins=Math.max(0,Number($('durationMinutes').value)||0),secs=Math.min(59,Math.max(0,Number($('durationSeconds').value)||0));let seconds=mins*60+secs;if(seconds<=0){toast('Bitte gib eine Trainingsdauer ein.');return}sessions.push({date:new Date().toISOString(),seconds});save();$('durationDialog').close();resetRun();render();toast('Training gespeichert. Richtig stark! 💚')});
function resetRun(){startedAt=null;$('timer').hidden=true;$('startButton').hidden=false;$('stopButton').hidden=true;$('statusEyebrow').textContent='BEREIT WENN DU ES BIST';$('heroTitle').innerHTML='Kleine Schritte.<br>Große Veränderung.';$('heroSubtitle').textContent='Dein nächstes Training wartet auf dich.'}
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
render();
