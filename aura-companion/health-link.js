let pendingCheckin=null, checkinTimer=null;
const previousHealthRender=render;
const healthSource=typeof healthName!=='undefined'?healthName:'Apple Health';

function attachReadings(entry, data) {
  if(!prefs.linkHealth || !data || data.error)return;
  const now=Date.now(), linked={};
  for(const key of ['heart','hrv']){
    const v=data[key];
    if(v && Number.isFinite(v.value) && Number.isFinite(v.date) && Math.abs(now-v.date)<=15*60*1000)
      linked[key]={value:v.value,date:v.date};
  }
  const steps=data.steps;
  if(steps && Number.isFinite(steps.value))linked.steps={value:steps.value,date:now};
  if(Object.keys(linked).length){entry.health=linked;save();toast('Wearable readings linked to check-in')}
  else toast('No recent wearable readings were available to link.');
}
window.auraCheckinHealthResult=function(data){
  clearTimeout(checkinTimer);
  const entry=pendingCheckin;pendingCheckin=null;
  if(!entry||!prefs.linkHealth||!records.includes(entry))return;
  if(data?.error){toast('Wearable readings unavailable. Check Insights and permissions.');return}
  attachReadings(entry,data);
  if(page==='Insights')render();
};
function linkCheckin(entry){
  if(!prefs.linkHealth)return;
  if(!healthSource){attachReadings(entry,healthSnapshot);return}
  if(pendingCheckin){toast('A wearable reading is already being checked.');return}
  pendingCheckin=entry;
  checkinTimer=setTimeout(()=>{pendingCheckin=null},20000);
  nativePost('auraHealth','snapshot');
}
function healthConsent(){
  showModal('Link wearable readings to check-ins','<p class="muted">When you choose a mood, Aura can save available heart rate and HRV readings from the previous 15 minutes, plus today’s steps, beside that check-in on this device. This does not diagnose stress. Readings are not sent automatically to the AI service.</p><p class="muted" style="margin-top:10px">'+(healthSource?'First connect '+esc(healthSource)+' in Insights and grant the data types you want to share.':'On the website, import a CSV in Insights first. The imported readings last for this session.')+'</p><div class="modal-actions"><button class="secondary" id="link-cancel">Cancel</button><button class="primary" id="link-enable">Enable linking</button></div>');
  $('#link-cancel').onclick=closeModal;
  $('#link-enable').onclick=()=>{prefs.linkHealth=true;savePrefs();closeModal();render();toast('Wearable linking enabled')};
}
function linkedHistory(){
  const items=records.filter(r=>r.type==='mood'&&r.health).slice(0,12);
  const body=items.length?items.map(r=>{
    const h=r.health;
    const parts=[h.heart?Math.round(h.heart.value)+' bpm':null,h.hrv?Math.round(h.hrv.value)+' ms HRV':null,h.steps?Math.round(h.steps.value)+' steps today':null].filter(Boolean);
    return '<article class="entry"><b>'+esc(r.value)+'</b> · <small>'+dateStr(r.time)+'</small><p>'+esc(parts.join(' · '))+'</p></article>';
  }).join(''):'<p class="muted">No linked check-ins yet. Enable linking, then record a mood on the dashboard.</p>';
  return '<section class="panel compose section"><h2>Stress and wearable check-ins</h2><p class="muted">Your reported mood alongside readings available at check-in time. These are context, not a stress diagnosis.</p>'+body+'</section>';
}
render=function(){
  previousHealthRender();
  if(page==='Settings'){
    $('#content').insertAdjacentHTML('afterbegin','<section class="panel compose"><h2>Wearable check-in linking</h2><p class="muted">Link available readings to your self-reported mood on this device.</p><button class="secondary" id="link-health">'+(prefs.linkHealth?'Turn off linking':'Enable linking')+'</button></section>');
    $('#link-health').onclick=()=>{
      if(prefs.linkHealth){prefs.linkHealth=false;pendingCheckin=null;clearTimeout(checkinTimer);savePrefs();render();toast('Wearable linking turned off')}
      else healthConsent();
    };
  }
  if(page==='Dashboard'){
    document.querySelectorAll('[data-mood]').forEach(b=>{
      const old=b.onclick;
      b.onclick=e=>{const before=records[0];old(e);if(records[0]!==before&&records[0]?.type==='mood')linkCheckin(records[0])};
    });
  }
  if(page==='Insights')$('#content').insertAdjacentHTML('beforeend',linkedHistory());
};
render();
