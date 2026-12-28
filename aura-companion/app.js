const icons = {
 orbit:'<circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="4" ry="8.5" transform="rotate(35 12 12)"/><path d="M4 15c4 2 11-1 16-6"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 chat:'<path d="M20 11a8 8 0 0 1-8 8H7l-4 2v-5a8 8 0 1 1 17-5Z"/><path d="M8 10h8M8 14h5"/>',
 wind:'<path d="M3 8h12a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M4 16h7a3 3 0 1 1-3 3"/>',
 chart:'<path d="M4 20V5M4 20h17M8 16v-4M13 16V8M18 16V4"/>',
 shield:'<path d="M12 2 4 5v6c0 5 3.5 8.5 8 11 4.5-2.5 8-6 8-11V5z"/><path d="m8 12 3 3 5-6"/>',
 settings:'<path d="m10 3 4 0 1 3 3 1 2-1 2 4-2 2v2l2 2-2 4-3-1-2 1-1 2h-4l-1-3-3-1-2 1-2-4 2-2v-2L2 8l2-3 3 1 2-1z"/><circle cx="12" cy="12" r="3"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6M17 2v6M3 10h18"/>',
 heart:'<path d="M20.5 8c0 5-8.5 11-8.5 11S3.5 13 3.5 8a4.5 4.5 0 0 1 8.5-2 4.5 4.5 0 0 1 8.5 2Z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 book:'<path d="M12 6c-3-3-6-3-9-2v14c4-1 7 0 9 3 2-3 5-4 9-3V4c-3-1-6-1-9 2ZM12 6v15"/>',
 arrow:'<path d="M6 18 18 6M8 6h10v10"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
 pen:'<path d="m4 20 4-1L20 7l-4-4L4 15zM13 6l4 4"/>'
};
function icon(name){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>'}
const $=s=>document.querySelector(s);
$('#brandmark').innerHTML=icon('orbit'); $('#shield').innerHTML=icon('shield');
$('#date').innerHTML=icon('calendar')+'<span>'+new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})+'</span>';
const pages=[['Dashboard','grid'],['Conversations','chat'],['Calm tools','wind'],['Insights','chart']];
let page='Dashboard', records=[], memoryOnly=false;
try{records=JSON.parse(localStorage.getItem('aura-records-v1')||'[]'); if(!Array.isArray(records)) records=[]}catch{memoryOnly=true}
function save(){try{localStorage.setItem('aura-records-v1',JSON.stringify(records))}catch{memoryOnly=true;toast('Device storage is unavailable. Changes will last for this session only.')}}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(s){const t=$('#toast');t.textContent=s;t.style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.style.display='none',3500)}
function navigate(p){page=p;render()}
function nav(){ $('#nav').innerHTML=[...pages,['Settings','settings']].map(([p,i],n)=>'<button class="navbtn '+(p===page?'active':'')+(n===4?' mobile-label':'')+'" data-page="'+p+'" '+(p===page?'aria-current="page"':'')+'>'+icon(i)+p+'</button>').join(''); $('#nav').querySelectorAll('button').forEach(b=>b.onclick=()=>navigate(b.dataset.page)); }
$('#settings').innerHTML=icon('settings')+' Settings';$('#settings').onclick=()=>navigate('Settings');
const moods=[['😌','Calm'],['🙂','Okay'],['😟','Anxious'],['😣','Stressed']];
const tools=[['Breathing space','Follow a gentle breathing rhythm.','wind','lav','breath'],['5–4–3–2–1 grounding','Reconnect with your surroundings.','target','mint','ground'],['Reflective journal','Put your thoughts into words.','book','peach','journal']];
function toolCards(){return '<div class="tool-grid">'+tools.map(([title,desc,i,color,act])=>'<button class="tool-card" data-tool="'+act+'"><span class="tool-icon '+color+'">'+icon(i)+'</span><span class="arrow">'+icon('arrow')+'</span><h3>'+title+'</h3><p>'+desc+'</p></button>').join('')+'</div>'}
function bindTools(){document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>openTool(b.dataset.tool))}
function render(){
 nav();$('#page-title').textContent=page;const c=$('#content');
 if(page==='Dashboard'){
 c.innerHTML='<section class="hero"><div class="hero-copy"><span class="status"><i class="dot"></i> COMPANION READY</span><h2>Your space to<br>decompress.</h2><p>Talk through what’s on your mind. Aura can help you pause, reflect, and find a calmer next step.</p><div class="actions"><button class="primary" id="talk">'+icon('mic')+' Start talking</button><button class="textbtn" id="type">'+icon('pen')+' Type instead</button></div></div><div class="orb-wrap"><canvas id="orb" aria-hidden="true"></canvas></div></section>'+
 '<section class="section"><div class="section-head"><h2>Daily check-in</h2><span>How are you feeling?</span></div><div class="mood-panel"><div class="mood-intro"><span class="mood-icon">'+icon('heart')+'</span><div><h3>Check in with yourself</h3><p>A moment to notice your mood.</p></div></div><div class="moods">'+moods.map(([e,m])=>'<button class="mood" data-mood="'+m+'"><span>'+e+'</span>'+m+'</button>').join('')+'</div></div></section>'+
 '<section class="section"><div class="section-head"><h2>Calm toolkit</h2><span>Choose a practice</span></div>'+toolCards()+'</section>';
 $('#talk').onclick=voiceIntro;$('#type').onclick=()=>{navigate('Conversations');$('#message').focus()};
 document.querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>{records.unshift({type:'mood',value:b.dataset.mood,time:Date.now()});save();document.querySelectorAll('[data-mood]').forEach(x=>x.classList.toggle('selected',x===b));toast('Mood check-in saved')});
 drawOrb();
 }else if(page==='Conversations'){
 c.innerHTML='<p class="page-intro">Share what’s on your mind at your own pace. Aura offers simple, guided reflections.</p><section class="panel compose"><h2>Talk to Aura</h2><textarea id="message" placeholder="What’s been weighing on you?" aria-label="Your message"></textarea><div class="actions" style="margin-top:0"><button class="primary" id="send">Share with Aura</button><button class="secondary" id="voice">'+icon('mic')+' Use microphone</button></div><div id="reply" aria-live="polite"></div><p class="muted">Messages are saved in this browser on this device. Aura uses guided responses and cannot diagnose or provide professional care.</p></section><section class="section"><div class="section-head"><h2>Past conversations</h2></div><div class="entries">'+entries('chat')+'</div></section>';
 $('#send').onclick=()=>share($('#message').value);$('#voice').onclick=voiceIntro;
 }else if(page==='Calm tools'){
 c.innerHTML='<p class="page-intro">Pick a practice that feels comfortable. You can stop at any time.</p>'+toolCards();
 }else if(page==='Insights'){
 const m=records.filter(r=>r.type==='mood'), chats=records.filter(r=>r.type==='chat'), j=records.filter(r=>r.type==='journal');
 c.innerHTML='<p class="page-intro">A look at your own check-ins and reflections on this device.</p><div class="stats">'+[['Mood check-ins',m.length],['Conversations',chats.length],['Journal entries',j.length]].map(([l,n])=>'<div class="panel stat"><strong>'+n+'</strong><span class="muted">'+l+'</span></div>').join('')+'</div><section class="panel"><h2>Recent moods</h2>'+(m.length?m.slice(0,14).map(r=>'<p style="margin-top:10px">'+esc(r.value)+' <small class="muted"> · '+dateStr(r.time)+'</small></p>').join(''):'<p class="muted">Complete a daily check-in to see your moods here.</p>')+'</section><section class="section"><div class="section-head"><h2>Journal history</h2></div><div class="entries">'+entries('journal')+'</div></section>';
 }else{
 c.innerHTML='<section class="panel compose"><h2>Privacy and settings</h2><p class="muted">Your check-ins, conversations, and journal entries are stored in this browser on this device. Clearing browser data may remove them. Microphone recognition may use your browser’s online speech service.</p><button class="secondary" id="install">Install Aura</button><button class="secondary" id="clear">Clear saved data</button><p class="muted">Aura offers local guided reflections and optional online replies. It does not monitor you or contact emergency services.</p></section>';
 if(window.AuraNative){$('#install').hidden=true}else{$('#install').onclick=installAura}
 $('#clear').onclick=()=>{showModal('Clear saved data','<p class="muted">This permanently removes Aura’s saved check-ins, conversations, and journal entries from this browser.</p><div class="modal-actions"><button class="secondary" id="cancel-clear">Cancel</button><button class="primary" id="confirm-clear">Clear data</button></div>');$('#cancel-clear').onclick=closeModal;$('#confirm-clear').onclick=()=>{records=[];save();closeModal();render();toast('Saved data cleared')}} 
 }
 bindTools();
}
function dateStr(t){return new Date(t).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}
function entries(type){const a=records.filter(r=>r.type===type);return a.length?a.map(r=>'<article class="entry"><small>'+dateStr(r.time)+'</small><p><b>You</b> · '+esc(r.value)+'</p>'+(r.reply?'<p><b>Aura</b> · '+esc(r.reply)+'</p>':'')+'</article>').join(''):'<div class="panel empty">Nothing saved here yet.</div>'}
function respond(s){
 const t=s.toLowerCase();
 if(/suicid|kill myself|end my life|hurt myself|self.harm|want to die/.test(t))return 'I’m sorry you’re hurting. If you might act on these thoughts or are in immediate danger, call your local emergency number now. If you can, reach out to someone you trust or a local crisis line and stay with another person. Are you safe right now?';
 if(/panic|anxious|anxiety|worried|worry|fear/.test(t))return 'That sounds unsettling. If it feels comfortable, place your feet on the floor and take one slow breath. What is the main thing you’re worried about right now?';
 if(/stress|overwhelm|pressure|too much|deadline|work/.test(t))return 'It sounds like you’re carrying a lot. Let’s take one piece at a time. What is one small thing you could do next, and what could wait?';
 if(/sad|lonely|depress|cry|grief|loss/.test(t))return 'I’m sorry things feel heavy right now. You deserve support. Would it help to name what feels hardest, or think of someone you could reach out to?';
 if(/angry|anger|frustrat|mad/.test(t))return 'That sounds frustrating. Give yourself a moment before deciding what to do. What happened, and what do you need most right now?';
 return 'Thank you for sharing that. Take a moment to notice how you’re feeling. What part of this would you like to explore, or what might make the next few minutes easier?';
}
function share(raw){const s=raw.trim();if(!s){toast('Write a message first');return}const reply=respond(s);records.unshift({type:'chat',value:s,reply,time:Date.now()});save();render();$('#reply').innerHTML='<div class="reply"><b>Aura</b><p>'+esc(reply)+'</p></div>';$('#reply').scrollIntoView({behavior:'smooth',block:'nearest'})}
let cleanup=()=>{};
function showModal(title,html){cleanup();cleanup=()=>{};const d=$('#modal');$('#modal-content').innerHTML='<div class="modal-top"><h2>'+title+'</h2><button class="close" aria-label="Close">'+icon('close')+'</button></div>'+html;$('.close').onclick=closeModal;if(!d.open)d.showModal()}
function closeModal(){$('#modal').close()}
$('#modal').addEventListener('close',()=>{cleanup();cleanup=()=>{}});
function voiceIntro(){
 if(window.AuraNative){nativeVoiceIntro();return}
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Speech){showModal('Microphone unavailable','<p class="muted">This browser does not support speech recognition. You can still type your message in Conversations.</p><div class="modal-actions"><button class="primary" id="voice-type">Type instead</button></div>');$('#voice-type').onclick=()=>{closeModal();navigate('Conversations');$('#message').focus()};return}
 showModal('Voice input','<p class="muted">Your browser may send audio to its speech recognition service. Start only if you’re comfortable with that. Review the transcript before sharing.</p><div class="modal-actions"><button class="primary" id="start-voice">'+icon('mic')+' Start microphone</button></div>');
 $('#start-voice').onclick=()=>{
 const rec=new Speech();rec.lang=(typeof prefs!=='undefined'&&prefs.language)||navigator.language||'en-US';rec.interimResults=true;rec.continuous=false;
 showModal('Listening','<p class="muted" id="voice-status">Speak when you’re ready…</p><textarea id="transcript" aria-label="Transcript" placeholder="Your transcript appears here"></textarea><div class="modal-actions"><button class="secondary" id="stop-voice">Stop</button><button class="primary" id="use-voice">Use transcript</button></div>');
 rec.onresult=e=>{$('#transcript').value=Array.from(e.results).map(r=>r[0].transcript).join(' ')};
 rec.onerror=e=>{if($('#voice-status'))$('#voice-status').textContent='Microphone unavailable or stopped (' + e.error + '). You can type instead.'};
 rec.onend=()=>{if($('#voice-status')&&$('#voice-status').textContent.startsWith('Speak'))$('#voice-status').textContent='Listening stopped. Review your transcript.'};
 cleanup=()=>{try{rec.abort()}catch{}};
 $('#stop-voice').onclick=()=>{try{rec.stop()}catch{}};
 $('#use-voice').onclick=()=>{const s=$('#transcript').value;closeModal();navigate('Conversations');$('#message').value=s;$('#message').focus()};
 try{rec.start()}catch{$('#voice-status').textContent='Could not start the microphone. You can type instead.'}
 };
}
function nativeVoiceIntro(){
 showModal('Voice input','<p class="muted">Your device’s speech service may process audio online. Review the transcript before sharing.</p><div class="modal-actions"><button class="primary" id="native-start">Start microphone</button></div>');
 $('#native-start').onclick=()=>{showModal('Listening','<p class="muted" id="voice-status">Listening when permission is granted…</p><textarea id="transcript" aria-label="Transcript" placeholder="Transcript"></textarea><div class="modal-actions"><button class="primary" id="use-voice">Use transcript</button></div>');
 $('#use-voice').onclick=()=>{const s=$('#transcript').value;closeModal();navigate('Conversations');$('#message').value=s;$('#message').focus()};
 cleanup=()=>{try{window.AuraNative.stopVoice()}catch{}};
 try{window.AuraNative.startVoice(prefs.language)}catch{$('#voice-status').textContent='Speech recognition could not start. You can type instead.'}
 };
}
window.auraNativeTranscript=function(value){if(!$('#transcript'))return;$('#transcript').value=value;$('#voice-status').textContent=value?'Review your transcript before sharing.':'No speech was captured. You can type instead.'};
window.auraBack=function(){if($('#modal').open){closeModal();return true}if(page!=='Dashboard'){navigate('Dashboard');return true}return false};
let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
window.addEventListener('appinstalled',()=>{installPrompt=null});
function installAura(){
 if(installPrompt){installPrompt.prompt();installPrompt.userChoice.then(()=>{installPrompt=null});return}
 showModal('Install Aura','<p class="muted">On Android, open this website in Chrome and use the browser menu’s Install app or Add to Home screen option. Installation requires an HTTPS address or localhost.</p>');
}
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}))}
function openTool(id){
 if(id==='breath'){
 showModal('Breathing space','<p class="muted">Breathe gently at a pace that feels comfortable. Stop if you feel dizzy or uncomfortable.</p><div class="breath-stage"><div class="breath-ball" id="ball"></div></div><div class="center"><h3 id="breath-label">Ready when you are</h3><p class="muted" id="cycle"></p></div><div class="modal-actions"><button class="primary" id="breath-start">Start practice</button></div>');
 let timer,step=0,running=false;const phases=[['Breathe in','inhale',4000],['Pause gently','hold',2000],['Breathe out','exhale',6000]];
 function advance(){if(!running)return;const [label,cls,ms]=phases[step%3];$('#ball').className='breath-ball '+cls;$('#breath-label').textContent=label;$('#cycle').textContent='Cycle '+(Math.floor(step/3)+1);step++;timer=setTimeout(advance,ms)}
 $('#breath-start').onclick=()=>{running=!running;if(running){$('#breath-start').textContent='Pause';advance()}else{clearTimeout(timer);$('#breath-start').textContent='Resume';$('#breath-label').textContent='Paused';$('#ball').className='breath-ball';step=Math.ceil(step/3)*3}};
 cleanup=()=>{running=false;clearTimeout(timer)};
 }else if(id==='ground'){
 const prompts=['5 things you can see','4 things you can feel','3 things you can hear','2 things you can smell','1 thing you can taste'];
 showModal('5–4–3–2–1 grounding','<p class="muted">Slowly notice each sense. Check each step when you’re ready.</p><div class="ground-list">'+prompts.map(p=>'<label><input type="checkbox"> '+p+'</label>').join('')+'</div><p class="muted" id="ground-status" style="margin-top:12px">Take your time.</p>');
 $('#modal-content').querySelectorAll('input').forEach(()=>{});$('#modal-content').onchange=()=>{const n=$('#modal-content').querySelectorAll('input:checked').length;$('#ground-status').textContent=n===5?'Practice complete. Notice how you feel now.':n+' of 5 senses completed'};
 }else if(id==='journal'){
 showModal('Reflective journal','<p class="muted">What happened today? What do you need right now?</p><textarea id="journal-text" placeholder="Write freely…" aria-label="Journal entry" style="margin-top:12px"></textarea><div class="modal-actions"><button class="primary" id="save-journal">Save locally</button></div>');
 $('#save-journal').onclick=()=>{const s=$('#journal-text').value.trim();if(!s){toast('Write an entry first');return}records.unshift({type:'journal',value:s,time:Date.now()});save();closeModal();toast('Journal entry saved')};
 }
}
function drawOrb(){
 const canvas=$('#orb');if(!canvas)return;
 const ctx=canvas.getContext('2d');let w=0,h=0,frame=0,last=0;
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function size(){const r=canvas.getBoundingClientRect();w=r.width;h=r.height;const d=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0)}
 const observer=new ResizeObserver(size);observer.observe(canvas);size();
 const stars=Array.from({length:42},(_,i)=>({x:((i*73+17)%101)/101,y:((i*47+29)%103)/103,a:.15+(i%5)*.09}));
 function paint(time){
 if(!canvas.isConnected){observer.disconnect();return}
 if(time-last<32&&!reduce){requestAnimationFrame(paint);return}last=time;
 if(!w||!h){requestAnimationFrame(paint);return}
 const t=reduce?0:time*.00013,cx=w*.50,cy=h*.49,r=Math.min(w*.37,h*.34);
 ctx.clearRect(0,0,w,h);
 let g=ctx.createRadialGradient(cx,cy,0,cx,cy,r*1.65);g.addColorStop(0,'rgba(95,91,242,.22)');g.addColorStop(.48,'rgba(85,80,225,.22)');g.addColorStop(.72,'rgba(82,78,210,.11)');g.addColorStop(1,'rgba(64,57,160,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 for(const s of stars){ctx.fillStyle='rgba(185,184,255,'+s.a+')';ctx.beginPath();ctx.arc(s.x*w,s.y*h,s.a*1.7,0,Math.PI*2);ctx.fill()}
 ctx.save();ctx.translate(cx,cy);
 for(let k=0;k<3;k++){ctx.save();ctx.rotate(-.32+k*.19);ctx.strokeStyle='rgba(146,144,255,'+(.27-k*.055)+')';ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(0,0,r*(1.28+k*.10),r*(.34+k*.08),0,0,Math.PI*2);ctx.stroke();ctx.restore()}
 g=ctx.createRadialGradient(-r*.32,-r*.36,r*.03,0,0,r);g.addColorStop(0,'#9b9cff');g.addColorStop(.24,'#5855c5');g.addColorStop(.63,'#292776');g.addColorStop(.88,'#151c56');g.addColorStop(1,'#414cba');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
 function project(lat,lon){
 let x=Math.cos(lat)*Math.cos(lon),y=Math.sin(lat),z=Math.cos(lat)*Math.sin(lon);
 let a=.48;let yy=y*Math.cos(a)-z*Math.sin(a),zz=y*Math.sin(a)+z*Math.cos(a);y=yy;z=zz;
 a=-.43;let xx=x*Math.cos(a)-y*Math.sin(a);yy=x*Math.sin(a)+y*Math.cos(a);
 return [xx*r,yy*r,z]
 }
 ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.clip();
 // Fine curved latitude and longitude lines give the sphere depth.
 for(let kind=0;kind<2;kind++){
 const count=kind?44:27;
 for(let i=1;i<count;i++){
 let drawing=false;
 ctx.beginPath();
 for(let j=0;j<=100;j++){
 let lat=kind?(-Math.PI/2+j/100*Math.PI):(-Math.PI/2+i/count*Math.PI);
 let lon=kind?(i/count*Math.PI*2+t+.34*Math.sin(lat*2)):(j/100*Math.PI*2+t);
 const p=project(lat,lon);
 if(p[2]>-.06){if(drawing)ctx.lineTo(p[0],p[1]);else ctx.moveTo(p[0],p[1]);drawing=true}else drawing=false
 }
 ctx.strokeStyle=kind?'rgba(150,164,255,.46)':'rgba(136,130,255,.43)';
 ctx.lineWidth=.65;ctx.stroke();
 }
 }
 // Luminous flowing bands across the surface.
 for(let k=0;k<4;k++){
 ctx.beginPath();let started=false;
 for(let j=0;j<=180;j++){
 const lon=j/180*Math.PI*2+t;const lat=-.72+k*.43+.13*Math.sin(lon*3+k);
 const p=project(lat,lon);
 if(p[2]>0){if(!started){ctx.moveTo(p[0],p[1]);started=true}else ctx.lineTo(p[0],p[1])}else started=false
 }
 ctx.shadowColor=k%2?'#738bff':'#b192ff';ctx.shadowBlur=13;ctx.strokeStyle=k%2?'rgba(144,174,255,.82)':'rgba(185,159,255,.8)';ctx.lineWidth=1.4;ctx.stroke();ctx.shadowBlur=0
 }
 g=ctx.createRadialGradient(-r*.38,-r*.42,0,-r*.38,-r*.42,r*.72);g.addColorStop(0,'rgba(220,215,255,.46)');g.addColorStop(1,'rgba(160,154,255,0)');ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);ctx.restore();
 ctx.shadowColor='#777aff';ctx.shadowBlur=16;ctx.strokeStyle='rgba(164,166,255,.83)';ctx.lineWidth=1.15;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;
 ctx.restore();if(!reduce)requestAnimationFrame(paint)
 }
 requestAnimationFrame(paint)
}
render();
