// Vercel serverless function. Configure MAKE_WEBHOOK_URL in the environment.
const fields = ['nome','empresa','cargo','faturamento','regime','segmento','telefone','email','exporta','origem','url_pagina','referrer','data_envio','utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','fbclid'];
const allowed = new Set([...fields, 'website', 'measurement_consent']);
const limits = {nome:120,empresa:160,telefone:15,email:254};
const optionalCampaign = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','gclid','fbclid'];
module.exports = async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  const type=String(req.headers?.['content-type']||'').split(';')[0].trim().toLowerCase();
  const native=type==='application/x-www-form-urlencoded';
  const fail=(status,message)=>{
    if(native){res.setHeader('Content-Type','text/html; charset=utf-8');return res.status(status).send('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Envio não confirmado | Auditor</title><h1>Não foi possível confirmar o envio.</h1><p>'+message+'</p><p><a href="/#contato">Voltar ao formulário</a> ou <a href="tel:+554933283344">ligar para a Auditor</a>.</p></html>');}
    return res.status(status).json({ok:false,error:message});
  };
  if(req.method!=='POST'){res.setHeader('Allow','POST');return fail(405,'Método não permitido.');}
  if(type!=='application/json'&&!native)return fail(415,'Formato de envio inválido.');
  const origin=req.headers?.origin, host=req.headers?.host;
  if(req.headers?.['sec-fetch-site']==='cross-site')return fail(403,'Origem não permitida.');
  if(origin){try{if(new URL(origin).host!==host||new URL(origin).protocol!=='https:' && !/^localhost(?::\d+)?$/.test(host||''))return fail(403,'Origem não permitida.');}catch{return fail(403,'Origem não permitida.');}}
  if(Number(req.headers?.['content-length']||0)>12000)return fail(413,'Envio excede o limite permitido.');
  let data=req.body;
  try{if(typeof data==='string'){if(Buffer.byteLength(data)>12000)return fail(413,'Envio excede o limite permitido.');data=native?Object.fromEntries(new URLSearchParams(data)):JSON.parse(data);}if(!data||typeof data!=='object'||Array.isArray(data)||Buffer.byteLength(JSON.stringify(data))>12000)return fail(400,'Dados inválidos.');}catch{return fail(400,'Dados inválidos.');}
  if(Object.keys(data).some(k=>!allowed.has(k)||typeof data[k]!=='string'))return fail(400,'Dados inválidos.');
  if(data.website?.trim())return fail(400,'Envio inválido.');
  const lead=Object.fromEntries(fields.map(k=>[k,'']));
  for(const k of Object.keys(limits)){lead[k]=(data[k]||'').trim();if(!lead[k]||lead[k].length>limits[k]||/[\x00-\x1f\x7f]/.test(lead[k]))return fail(400,'Confira os campos obrigatórios.');}
  if(!/^[\d() +.-]+$/.test(lead.telefone)||!/^\d{10,11}$/.test(lead.telefone.replace(/\D/g,''))||!/^\S+@[^\s@]+\.[^\s@]+$/.test(lead.email)||lead.email.split('@').length!==2)return fail(400,'Confira o telefone e e-mail.');
  lead.origem='Landing Page Auditor Consultores';
  lead.url_pagina='https://lp.auditorconsultores.com.br/';
  lead.data_envio=new Date().toISOString();
  if(!native && data.measurement_consent==='allow'){
    for(const k of optionalCampaign){
      const value=(data[k]||'').trim().slice(0,256);
      // Do not forward obvious personal identifiers or arbitrary URL payloads.
      const clickId=k==='gclid'||k==='fbclid';
      if(clickId?/^[A-Za-z0-9_-]{1,256}$/.test(value):/^[\p{L}\p{N} _.,+\-~]{1,256}$/u.test(value)&&!/(?:\d[\s().+-]*){10,}/.test(value))lead[k]=value;
    }
    try{const r=new URL(data.referrer||'');if(/^https?:$/.test(r.protocol)&&!r.username&&!r.password)lead.referrer=r.origin;}catch{}
  }
  let target;
  try{target=new URL(process.env.MAKE_WEBHOOK_URL||'');if(target.protocol!=='https:'||!/^hook\.[a-z0-9.-]+\.(?:make\.com|make\.celonis\.com|integromat\.com)$/.test(target.hostname)||target.username||target.password||target.port)throw Error();}catch{console.error('MAKE_WEBHOOK_URL ausente ou inválida.');return fail(503,'Serviço de envio temporariamente indisponível.');}
  try{
    const response=await fetch(target,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(lead),signal:AbortSignal.timeout(12000),redirect:'error'});
    if(!response.ok){console.error('Make não confirmou o envio. HTTP:',response.status);return fail(502,'Serviço de envio temporariamente indisponível.');}
    if(native){res.setHeader('Location','/obrigado/');return res.status(303).end();}
    return res.status(200).json({ok:true});
  }catch{console.error('Falha no encaminhamento ao Make.');return fail(502,'Serviço de envio temporariamente indisponível.');}
};
