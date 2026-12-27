(() => {
  const form=document.querySelector('form');
  const input=form.querySelector('input');
  const status=form.querySelector('p');
  const button=form.querySelector('button');
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(button.disabled) return;
    button.disabled=true;
    button.textContent='Odblokowywanie…';
    status.textContent='';
    let stage='fetch';
    try {
      const result=await fetch('./data.bin');
      if(!result.ok) throw Error();
      const data=new Uint8Array(await result.arrayBuffer());
      const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(input.value.trim()),'PBKDF2',false,['deriveKey']);
      const key=await crypto.subtle.deriveKey({
        name:'PBKDF2',hash:'SHA-256',salt:data.slice(0,16),iterations:600000
      },base,{name:'AES-GCM',length:256},false,['decrypt']);
      stage='decrypt';
      const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(16,28)},key,data.slice(28));
      stage='load';
      const app=JSON.parse(new TextDecoder().decode(plain));
      const src=URL.createObjectURL(new Blob([app.js],{type:'text/javascript'}));
      const script=document.createElement('script');
      script.src=src;
      script.onload=()=>URL.revokeObjectURL(src);
      input.value='';
      document.title=app.title;
      document.getElementById('theme').textContent=app.css;
      document.body.innerHTML=app.body;
      document.body.append(script);
      window.addEventListener('pageshow',ev=>{if(ev.persisted) location.reload()});
    } catch {
      status.textContent=stage==='decrypt'?'Błędne hasło lub uszkodzony plik.':'Nie udało się otworzyć. Sprawdź połączenie.';
      button.disabled=false;
      button.textContent='Odblokuj';
      input.select();
    }
  });
  if('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(()=>status.textContent='Tryb offline niedostępny.');
  }
})();
