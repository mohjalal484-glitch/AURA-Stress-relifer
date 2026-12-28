const nativePost=(name,value)=>window.AuraPlatform.post(name,value);
let prefs=Object.assign({language:'en-US',spoken:true,theme:'auto',mood:'okay',online:false,endpoint:'',onlineSince:0},window.auraInitialPrefs||{});
let healthSnapshot=null;
const healthName=window.AuraPlatform.healthName;
const languageNames={'en-US':'English','ml-IN':'മലയാളം'};
const originalRender=render, originalRespond=respond;
function savePrefs(){nativePost('auraPrefs',JSON.stringify(prefs))}
function setTheme(){
 const mood=prefs.theme==='auto'?prefs.mood:prefs.theme;
 document.documentElement.dataset.moodTheme=({stressed:'dusk',anxious:'dusk',calm:'sage',low:'warm',okay:'base'})[mood]||mood;
}
function moodFromText(text){
 const t=text.toLowerCase();
 if(/suicid|kill myself|end my life|hurt myself|want to die|ആത്മഹത്യ|ജീവിക്കേണ്ട|സ്വയം പരിക്ക/.test(t))return 'crisis';
 if(/anxious|anxiety|panic|worried|worry|fear|ഉത്കണ്ഠ|ആകുല|ഭയം|പേടി/.test(t))return 'anxious';
 if(/stress|overwhelm|pressure|deadline|സമ്മർദ്ദ|ടെൻഷൻ|വല്ലാത്ത ഭാരം/.test(t))return 'stressed';
 if(/sad|lonely|depress|grief|cry|ദുഃഖ|വിഷമ|സങ്കട|ഒറ്റപ്പെട/.test(t))return 'low';
 if(/calm|relaxed|peaceful|ശാന്ത|സമാധാന|ആശ്വാസ/.test(t))return 'calm';
 return null;
}
function guidedReply(text){
 const mood=moodFromText(text);
 if(prefs.language!=='ml-IN'){
  if(mood==='crisis')return 'I’m sorry you’re hurting. If you might act on these thoughts or are in immediate danger, call your local emergency number now. Reach out to someone you trust or a local crisis line. Are you safe right now?';
  return originalRespond(text);
 }
 const replies={
 crisis:'നിങ്ങൾ ഇപ്പോൾ വലിയ വേദനയിലൂടെ പോകുന്നതായി തോന്നുന്നു. ഉടൻ അപകടമുണ്ടെങ്കിൽ നിങ്ങളുടെ പ്രദേശത്തെ അടിയന്തര സേവനങ്ങളെ വിളിക്കുക. വിശ്വസിക്കുന്ന ഒരാളെ ഇപ്പോൾ സമീപിക്കുക. നിങ്ങൾ ഇപ്പോൾ സുരക്ഷിതമായ സ്ഥലത്താണോ?',
 anxious:'അത് ഭയപ്പെടുത്തുന്ന അനുഭവമായിരിക്കാം. സുഖകരമാണെങ്കിൽ കാലുകൾ നിലത്ത് വെച്ച് പതുക്കെ ശ്വസിക്കാം. ഇപ്പോൾ ഏറ്റവും കൂടുതൽ ആശങ്കപ്പെടുത്തുന്നത് എന്താണ്?',
 stressed:'ഒരുപാട് കാര്യങ്ങൾ ഒരുമിച്ച് കൈകാര്യം ചെയ്യേണ്ടിവരുന്നതുപോലെ തോന്നുന്നു. നമുക്ക് പതുക്കെ തുടങ്ങാം. ഇപ്പോൾ ചെയ്യാൻ കഴിയുന്ന ഒരു ചെറിയ കാര്യം എന്താണ്?',
 low:'ഇപ്പോൾ വിഷമം തോന്നുന്നത് കേൾക്കുന്നു. നിങ്ങൾക്ക് സംസാരിക്കാൻ ഞാൻ ഇവിടെ ഉണ്ട്. ഇന്ന് ഏറ്റവും ബുദ്ധിമുട്ടായി തോന്നിയ കാര്യം എന്താണ്?',
 calm:'ഇപ്പോൾ കുറച്ച് ശാന്തത അനുഭവപ്പെടുന്നത് നല്ലതാണ്. ഈ സമാധാനം കിട്ടാൻ എന്താണ് സഹായിച്ചതെന്ന് തോന്നുന്നു?'
 };
 return replies[mood]||'ഇത് എന്നോട് പങ്കുവെച്ചതിന് നന്ദി. ഇപ്പോൾ നിങ്ങൾക്ക് എങ്ങനെ തോന്നുന്നു? കൂടുതൽ പറയാൻ ആഗ്രഹിക്കുന്നുവെങ്കിൽ ഞാൻ കേൾക്കാം.';
}
respond=guidedReply;
function chooseLanguage(){
 showModal('Conversation language','<p class="muted">Choose the language for voice input and replies.</p><div class="modal-actions"><button class="secondary" id="lang-en">English</button><button class="primary" id="lang-ml">മലയാളം</button></div>');
 const choose=lang=>{prefs.language=lang;savePrefs();closeModal();render();toast('Language updated')};
 $('#lang-en').onclick=()=>choose('en-US');$('#lang-ml').onclick=()=>choose('ml-IN');
}
window.auraVoiceUnavailable=function(){toast("A voice for this language is unavailable on this device.")};
function speakReply(text){if(prefs.spoken)nativePost('auraSpeak',{text,language:prefs.language})}
let aiSequence=0;
const pendingAI=new Map();
window.auraAIResult=function(result){
 const pending=pendingAI.get(result.id);if(!pending)return;
 clearTimeout(pending.timer);pendingAI.delete(result.id);
 if(result.reply)pending.resolve(result.reply);else pending.reject(new Error(result.error||'Online reply unavailable'));
};
function askAI(body){
 return new Promise((resolve,reject)=>{
 const id=String(++aiSequence);
 const timer=setTimeout(()=>{pendingAI.delete(id);reject(new Error('Timed out'))},48000);
 pendingAI.set(id,{resolve,reject,timer});
 nativePost('auraAI',{id,endpoint:prefs.endpoint,body});
 });
}
share=async function(raw){
 const text=raw.trim();if(!text){toast('Write a message first');return}
 const button=$('#send');if(button)button.disabled=true;
 const mood=moodFromText(text);
 if(mood&&mood!=='crisis'){prefs.mood=mood;savePrefs();setTheme()}
 let reply=guidedReply(text), onlineUsed=false;
 if(prefs.online&&prefs.endpoint&&mood!=='crisis'){
   const recent=records.filter(r=>r.type==='chat'&&r.time>=prefs.onlineSince).slice(0,3).reverse();
   const messages=recent.flatMap(r=>[{role:'user',content:r.value},{role:'assistant',content:r.reply}]);
   messages.push({role:'user',content:text});
   if($('#reply'))$('#reply').innerHTML='<p class="muted">Aura is thinking…</p>';
   try{reply=await askAI({language:prefs.language,messages});onlineUsed=true}
   catch{toast('Online reply unavailable. Using a local reflection.')}
 }
 records.unshift({type:'chat',value:text,reply,time:Date.now()});save();
 if(page==='Conversations'){
   render();$('#reply').innerHTML='<div class="reply"><b>Aura</b><p>'+esc(reply)+'</p><small class="muted">'+(onlineUsed?'Online reply':'Local reflection')+'</small></div>';
   speakReply(reply);$('#reply').scrollIntoView({behavior:'smooth',block:'nearest'});
 }else if(button)button.disabled=false;
};
window.auraHealthResult=function(result){
 healthSnapshot=result;
 if(page==='Insights')render();
 else toast(result.error||'Apple Health readings are ready in Insights');
};
function healthPanel(){
 let details='<p class="muted">'+(healthName ? 'Read heart rate, heart rate variability and today’s steps from '+healthName+'. Your wearable must share data with that service.' : 'Import a simple CSV of wearable readings for this session. Browsers cannot read Apple Health or Health Connect directly.')+'</p>';
 if(healthSnapshot){
  if(healthSnapshot.error)details+='<p class="muted">'+esc(healthSnapshot.error)+'</p>';
  else{
   const lines=[['Heart rate','heart',' bpm'],['Heart rate variability','hrv',' ms'],['Steps today','steps','']];
   details+=lines.map(([label,key,unit])=>{const v=healthSnapshot[key];return '<p style="margin-top:8px"><b>'+label+'</b> · '+(v?Math.round(v.value)+unit+(v.date?' <small class="muted"> · '+dateStr(v.date)+'</small>':''):'No data available')+'</p>'}).join('');
   details+='<p class="muted" style="margin-top:10px">Readings can have different timestamps. They do not diagnose stress. How do you feel alongside these readings?</p><button class="secondary" id="health-checkin">Check in with yourself</button>';
  }
 }
 return '<section class="panel compose section"><h2>'+(healthName||'Wearables')+'</h2>'+details+(healthName?'<button class="secondary" id="health-read">'+(healthSnapshot?'Refresh readings':'Connect '+healthName)+'</button>':'<label>Import wearable CSV <input id="health-import" type="file" accept=".csv,text/csv"></label><p class="muted">Use columns timestamp,heart_bpm,hrv_ms,steps_today. The last row is displayed locally for this session.</p>')+'</section>';
}
function onlineSetup(){
 showModal('Enable online replies','<p class="muted">Your new messages and up to three recent exchanges after opting in will go to your service and OpenAI for a reply. This may incur API charges. Wearable readings are not added automatically.</p><label class="muted" for="endpoint">Your HTTPS service endpoint</label><input id="endpoint" type="url" placeholder="https://your-service.example/api/reply" value="'+esc(prefs.endpoint||window.AuraPlatform.defaultEndpoint||'')+'"><p class="muted" id="online-error"></p><div class="modal-actions"><button class="secondary" id="online-cancel">Cancel</button><button class="primary" id="online-enable">Enable online replies</button></div>');
 $('#online-cancel').onclick=closeModal;
 $('#online-enable').onclick=()=>{
   let url;try{url=new URL($('#endpoint').value.trim());if(!(url.protocol==='https:' || (window.AuraPlatform.isWeb && url.origin===location.origin && ['localhost','127.0.0.1'].includes(location.hostname)))||url.username||url.password)throw Error()}catch{$('#online-error').textContent='Enter a valid HTTPS endpoint or the website’s local address.';return}
   prefs.endpoint=url.href;prefs.online=true;prefs.onlineSince=Date.now();savePrefs();closeModal();render();toast('Online replies enabled');
 };
}
render=function(){
 originalRender();setTheme();
 if(page==='Dashboard'){
  const hero=$('.hero');
  hero.insertAdjacentHTML('afterend','<div class="companion-bar"><button class="secondary" id="language-choice">Language · '+languageNames[prefs.language]+'</button><span class="muted">Theme · '+(prefs.theme==='auto'?'Adaptive':'Manual')+'</span></div>');
  $('#language-choice').onclick=chooseLanguage;
  document.querySelectorAll('[data-mood]').forEach(b=>{
   const prior=b.onclick;b.onclick=e=>{prior(e);prefs.mood=({Calm:'calm',Okay:'okay',Anxious:'anxious',Stressed:'stressed'})[b.dataset.mood]||'okay';savePrefs();setTheme()};
  });
 }
 if(page==='Settings'){
  $('#content').insertAdjacentHTML('afterbegin','<section class="panel compose"><h2>Companion preferences</h2><label>Conversation language <select id="pref-language"><option value="en-US">English</option><option value="ml-IN">മലയാളം</option></select></label><label><input type="checkbox" id="pref-spoken"> Speak replies aloud</label><label>Theme <select id="pref-theme"><option value="auto">Adapt to mood</option><option value="base">Original lavender</option><option value="sage">Soft green</option><option value="dusk">Dusk purple</option><option value="warm">Warm peach</option></select></label><p class="muted">Adaptive themes use your check-ins and recognizable mood words in messages. You can choose a fixed theme anytime.</p><button class="secondary" id="online-toggle">'+(prefs.online?'Turn off online replies':'Set up online replies')+'</button><p class="muted">Online replies are '+(prefs.online?'on':'off')+'.</p></section>');
  $('#pref-language').value=prefs.language;$('#pref-spoken').checked=prefs.spoken;$('#pref-theme').value=prefs.theme;
  $('#pref-language').onchange=e=>{prefs.language=e.target.value;savePrefs()};
  $('#pref-spoken').onchange=e=>{prefs.spoken=e.target.checked;savePrefs();if(!prefs.spoken)nativePost('auraSpeak',{text:'',language:prefs.language})};
  $('#pref-theme').onchange=e=>{prefs.theme=e.target.value;savePrefs();setTheme()};
  $('#online-toggle').onclick=()=>{if(prefs.online){prefs.online=false;prefs.onlineSince=0;savePrefs();render();toast('Online replies disabled')}else onlineSetup()};
 }
 if(page==='Insights'){
  $('#content').insertAdjacentHTML('afterbegin',healthPanel());
  if(!healthName){
   $('#health-import').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    if(file.size>1000000){toast('CSV is too large.');return}
    try{
     const rows=(await file.text()).trim().split(/\r?\n/).filter(Boolean);
     const headers=rows.shift().split(',').map(x=>x.trim().toLowerCase());
     const values=rows.at(-1).split(',').map(x=>x.trim());
     const row=Object.fromEntries(headers.map((h,i)=>[h,values[i]]));
     const time=Date.parse(row.timestamp);
     if(!Number.isFinite(time))throw Error();
     const snapshot={};
     for(const [column,key] of [['heart_bpm','heart'],['hrv_ms','hrv'],['steps_today','steps']]){
      const n=Number(row[column]);if(row[column]&&Number.isFinite(n)&&n>=0)snapshot[key]={value:n,...(key==='steps'?{}:{date:time})};
     }
     if(!Object.keys(snapshot).length)throw Error();
     healthSnapshot=snapshot;render();toast('Wearable readings imported for this session');
    }catch{toast('Check the CSV headers and timestamp.')}
   };
  }
  if($('#health-checkin'))$('#health-checkin').onclick=()=>navigate('Dashboard');
  if(healthName)$('#health-read').onclick=()=>{if($('#health-read'))$('#health-read').textContent='Requesting access…';nativePost('auraHealth','read')};
 }
 if(page==='Conversations'){
  const message=$('#message');if(message&&prefs.language==='ml-IN')message.placeholder='ഇപ്പോൾ നിങ്ങൾക്ക് എങ്ങനെ തോന്നുന്നു?';
 }
};
render();
