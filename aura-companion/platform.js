(function(){
 const android=!!window.AuraNative;
 const key='aura-companion-prefs-v1';
 let saved={};
 try{saved=JSON.parse(android?window.AuraNative.getPrefs():localStorage.getItem(key)||'{}')}catch{}
 if(!saved.language)saved.language=navigator.language?.startsWith('ml')?'ml-IN':'en-US';
 window.auraInitialPrefs=saved;
 window.AuraPlatform={
  isWeb:!android,healthName:android?'Health Connect':null,
  defaultEndpoint:android?'':location.origin+'/api/reply',
  post(name,value){
   if(android){window.AuraNative.post(name,JSON.stringify(value));return}
   if(name==='auraPrefs'){try{localStorage.setItem(key,value)}catch{};return}
   if(name==='auraSpeak'){
    if(!('speechSynthesis' in window))return;
    speechSynthesis.cancel();
    if(value.text){const utterance=new SpeechSynthesisUtterance(value.text);utterance.lang=value.language;speechSynthesis.speak(utterance)}
    return
   }
   if(name==='auraAI'){
    fetch(value.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(value.body)})
     .then(r=>{if(!r.ok)throw Error();return r.json()})
     .then(r=>window.auraAIResult({id:value.id,...r}))
     .catch(()=>window.auraAIResult({id:value.id,error:'Online reply unavailable.'}));
   }
  }
 };
})();
