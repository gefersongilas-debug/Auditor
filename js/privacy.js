// Optional analytics: no external tag is loaded until the visitor accepts.
(() => {
  const key='auditor_measurement_v1';let preference=null, loaded=false;
  try{preference=localStorage.getItem(key);}catch{}
  const allowed=()=>preference==='allow';
  window.auditorPrivacy={allowed};
  const load=()=>{if(!allowed()||loaded)return;loaded=true;window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtm.js?id=GTM-5BCJG4X7';document.head.append(script);};
  const panel=document.createElement('section');panel.className='privacy-panel';panel.hidden=true;panel.setAttribute('aria-label','Preferências de medição');
  panel.innerHTML='<p><strong>Privacidade e cookies</strong></p><p>Utilizamos recursos necessários ao site. Você pode autorizar ou recusar a medição opcional pelo Google Tag Manager. Sua escolha não impede o contato. <a href="/privacidade/">Saiba mais</a>.</p><div class="privacy-actions"><button type="button" data-choice="deny">Recusar opcionais</button><button type="button" data-choice="allow">Autorizar medição</button></div>';
  document.body.append(panel);
  const show=()=>{panel.hidden=false;panel.querySelector('button').focus({preventScroll:true});};
  document.querySelectorAll('[data-privacy-settings]').forEach(b=>{b.hidden=false;b.addEventListener('click',show);});
  panel.addEventListener('click',e=>{const choice=e.target.closest('[data-choice]')?.dataset.choice;if(!choice)return;const revoke=loaded&&choice==='deny';preference=choice;try{localStorage.setItem(key,choice);}catch{}panel.hidden=true;if(revoke){location.reload();return;}load();});
  if(preference!=='allow'&&preference!=='deny')panel.hidden=false;
  load();
})();
