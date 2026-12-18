// Optional analytics: no external tag is loaded until the visitor accepts.
(() => {
  const key='auditor_measurement_v2';let preference=null, loaded=false;
  try{preference=localStorage.getItem(key);}catch{}
  const allowed=()=>preference==='allow';
  // Keep only expected campaign fields; discard unexpected query values before any optional tag loads.
  const campaignKeys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','fbclid','gbraid','wbraid','dclid','gad_source','gad_campaignid'];
  const url=new URL(location.href), clean=new URLSearchParams();
  for(const k of campaignKeys){const value=url.searchParams.get(k)||'';const clickId=['gclid','fbclid','gbraid','wbraid','dclid','gad_source','gad_campaignid'].includes(k);if(clickId?/^[A-Za-z0-9_-]{1,256}$/.test(value):/^[\p{L}\p{N} _.,+\-~]{1,256}$/u.test(value)&&!/(?:\d[\s().+-]*){10,}/.test(value))clean.set(k,value);}
  if(url.searchParams.toString()!==clean.toString()){url.search=clean.toString();history.replaceState(history.state,'',url.pathname+url.search+url.hash);}
  window.auditorPrivacy={allowed};
  const load=()=>{
    if(!allowed()||loaded)return;
    loaded=true;window.dataLayer=window.dataLayer||[];
    function consent(){window.dataLayer.push(arguments);}
    consent('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    consent('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});
    const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtm.js?id=GTM-5BCJG4X7';document.head.append(script);
  };
  const panel=document.createElement('section');panel.className='privacy-panel';panel.hidden=true;panel.setAttribute('aria-label','Preferências de medição');
  panel.innerHTML='<p><strong>Privacidade e cookies</strong></p><p>Você pode autorizar ou recusar a medição opcional pelo Google Tag Manager. A autorização não inclui publicidade personalizada ou mensagens promocionais, e sua escolha não impede o contato. <a href="/privacidade/">Saiba mais</a>.</p><div class="privacy-actions"><button type="button" data-choice="deny">Recusar opcionais</button><button type="button" data-choice="allow">Autorizar medição</button></div>';
  document.body.append(panel);
  const show=()=>{panel.hidden=false;panel.querySelector('button').focus({preventScroll:true});};
  document.querySelectorAll('[data-privacy-settings]').forEach(b=>{b.hidden=false;b.addEventListener('click',show);});
  panel.addEventListener('click',e=>{const choice=e.target.closest('[data-choice]')?.dataset.choice;if(!choice)return;const revoke=loaded&&choice==='deny';preference=choice;try{localStorage.setItem(key,choice);}catch{}panel.hidden=true;if(revoke){function consent(){window.dataLayer?.push(arguments);}consent('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});location.reload();return;}load();});
  if(preference!=='allow'&&preference!=='deny')panel.hidden=false;
  load();
})();
