(()=>{const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('es-BO',{style:'currency',currency:'BOB'}).format(Number(n)||0),today=()=>new Date().toISOString().slice(0,10);let db,user,data={entries:[],payments:[],trips:[],settings:{installments:55,monthly:3000,paidCount:24}},started=null,timer=null;
const cfg=window.PIYO_CONFIG||{};if(cfg.SUPABASE_URL&&cfg.SUPABASE_ANON_KEY&&!cfg.SUPABASE_ANON_KEY.includes('PEGA_AQUI'))db=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
const msg=(id,s)=>$(id).textContent=s||'',esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function save(){const {error}=await db.from('piyosrl_data').upsert({user_id:user.id,payload:data,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error)throw error}
async function load(){const {data:r,error}=await db.from('piyosrl_data').select('payload').eq('user_id',user.id).maybeSingle();if(error)throw error;if(r?.payload)data={...data,...r.payload,settings:{...data.settings,...r.payload.settings}};render()}
async function enter(){ $('login').classList.add('hidden');$('app').classList.remove('hidden');$('date').textContent=new Date().toLocaleDateString('es-BO');try{await load()}catch(e){alert(e.message)}}

// Recuperación de contraseña: Supabase envía un enlace al correo registrado.
$('forgotPassword').onclick=async()=>{
 if(!db){msg('loginMsg','Configura primero Supabase en config.js.');return}
 msg('loginMsg','Enviando enlace de recuperación...');
 const redirectTo=window.location.origin+window.location.pathname+'?reset=1';
 const {error}=await db.auth.resetPasswordForEmail($('email').value.trim(),{redirectTo});
 msg('loginMsg',error?'No se pudo enviar: '+error.message:'Te enviamos un correo para autorizar el cambio de contraseña. Revisa también Spam.');
};
if(new URLSearchParams(window.location.search).get('reset')==='1'){
 $('loginForm').classList.add('hidden');
 $('forgotPassword').classList.add('hidden');
 $('resetForm').classList.remove('hidden');
 msg('loginMsg','Abre el enlace que recibiste por correo y crea tu nueva contraseña aquí.');
}
$('resetForm').onsubmit=async e=>{
 e.preventDefault();
 const a=$('newPassword').value,b=$('confirmPassword').value;
 if(a.length<8){msg('loginMsg','Usa al menos 8 caracteres.');return}
 if(a!==b){msg('loginMsg','Las contraseñas no coinciden.');return}
 const {error}=await db.auth.updateUser({password:a});
 if(error){msg('loginMsg','No se pudo cambiar la contraseña: '+error.message);return}
 msg('loginMsg','Contraseña actualizada. Ya puedes ingresar.');
 $('resetForm').classList.add('hidden');$('loginForm').classList.remove('hidden');$('forgotPassword').classList.remove('hidden');
 history.replaceState({},document.title,window.location.pathname);
};

$('loginForm').onsubmit=async e=>{e.preventDefault();if(!db){msg('loginMsg','Configura config.js con la clave pública de Supabase.');return}msg('loginMsg','Conectando...');const {data:r,error}=await db.auth.signInWithPassword({email:$('email').value,password:$('password').value});if(error){msg('loginMsg',error.message);return}user=r.user;enter()};
db?.auth.getSession().then(({data:r})=>{if(r.session){user=r.session.user;enter()}});
$('logout').onclick=async()=>{await db.auth.signOut();location.reload()};$('menu').onclick=()=>$('side').classList.toggle('open');
function go(p){document.querySelectorAll('.page').forEach(x=>x.classList.add('hidden'));$(p).classList.remove('hidden');$('heading').textContent=({home:'Resumen',daily:'Control diario',car:'Pagar auto',meter:'Taxímetro',history:'Historial'})[p];$('side').classList.remove('open');render()}
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>go(b.dataset.page));document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
$('entryDate').value=$('payDate').value=today();$('month').value=today().slice(0,7);
$('entryForm').onsubmit=async e=>{e.preventDefault();data.entries.unshift({date:$('entryDate').value,type:$('type').value,title:$('title').value,amount:+$('amount').value,note:$('note').value});try{await save();e.target.reset();$('entryDate').value=today();msg('entryMsg','Movimiento guardado.');render()}catch(x){msg('entryMsg',x.message)}};
function stats(){let s=data.settings,total=s.installments*s.monthly,recorded=data.payments.reduce((a,p)=>a+p.amount,0),paid=Math.min(total,s.paidCount*s.monthly+recorded),balance=Math.max(0,total-paid);return{total,paid,balance,left:Math.ceil(balance/s.monthly),pct:total?Math.min(100,paid/total*100):0}}
$('paymentForm').onsubmit=async e=>{e.preventDefault();data.payments.unshift({date:$('payDate').value,amount:+$('payAmount').value,note:$('payNote').value});try{await save();msg('payMsg','Pago guardado.');$('payNote').value='';render()}catch(x){msg('payMsg',x.message)}};
$('editContract').onclick=()=>{$('installments').value=data.settings.installments;$('monthly').value=data.settings.monthly;$('paidCount').value=data.settings.paidCount;$('settings').showModal()};
$('closeSettings').onclick=()=>$('settings').close();$('settingsForm').onsubmit=async e=>{e.preventDefault();data.settings={installments:+$('installments').value,monthly:+$('monthly').value,paidCount:+$('paidCount').value};try{await save();$('settings').close();render()}catch(x){alert(x.message)}};
function updateMeter(){if(!started)return;let ms=Date.now()-started,s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),sec=s%60;$('elapsed').textContent=[h,m,sec].map(n=>String(n).padStart(2,'0')).join(':');$('fare').textContent=fmt(ms/3600000*(+$('rate').value||60))}
$('start').onclick=()=>{started=Date.now();$('meterStatus').textContent='SERVICIO EN CURSO';$('start').disabled=true;$('finish').disabled=false;$('rate').disabled=$('passenger').disabled=true;updateMeter();timer=setInterval(updateMeter,500)};
$('finish').onclick=async()=>{clearInterval(timer);let end=Date.now(),amount=(end-started)/3600000*(+$('rate').value||60);data.trips.unshift({passenger:$('passenger').value||'Sin nombre',rate:+$('rate').value||60,start:new Date(started).toISOString(),seconds:Math.round((end-started)/1000),amount});started=null;$('start').disabled=false;$('finish').disabled=true;$('rate').disabled=$('passenger').disabled=false;$('meterStatus').textContent='SERVICIO FINALIZADO';try{await save();msg('meterMsg','Servicio guardado: '+fmt(amount));render()}catch(x){msg('meterMsg',x.message)}};
$('export').onclick=()=>{let rows=[['Fecha','Tipo','Concepto','Monto','Nota'],...data.entries.map(x=>[x.date,x.type,x.title,x.amount,x.note])],csv=rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(';')).join('\\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\\ufeff'+csv],{type:'text/csv'}));a.download='piyoSRL.csv';a.click()};
function table(items,heads){if(!items.length)return'<p>No hay registros.</p>';return'<table><thead><tr>'+heads.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+items.join('')+'</tbody></table>'}
function render(){if(!user)return;let month=$('month').value||today().slice(0,7),es=data.entries.filter(x=>x.date.startsWith(month)),sum=t=>es.filter(x=>x.type===t).reduce((a,x)=>a+x.amount,0),i=sum('income'),ex=sum('expense'),r=sum('reserve');$('income').textContent=fmt(i);$('expense').textContent=fmt(ex);$('reserve').textContent=fmt(r);$('net').textContent=fmt(i-ex-r);$('monthTotals').textContent=`Ingresos ${fmt(i)} · Gastos ${fmt(ex)} · Reservas ${fmt(r)}`;
let c=stats();$('carTotal').textContent=fmt(c.total);$('carPaid').textContent=fmt(c.paid);$('carBalance').textContent=$('homeBalance').textContent=fmt(c.balance);$('carLeft').textContent=c.left;$('homeCarText').textContent=`${Math.floor(c.paid/data.settings.monthly)} de ${data.settings.installments} cuotas equivalentes pagadas`;
$('recent').innerHTML=table(data.entries.slice(0,5).map(x=>`<tr><td>${x.date}</td><td>${esc(x.title)}</td><td>${fmt(x.amount)}</td></tr>`),['Fecha','Concepto','Monto']);
$('payments').innerHTML=table(data.payments.map(x=>`<tr><td>${x.date}</td><td>${fmt(x.amount)}</td><td>${esc(x.note)}</td></tr>`),['Fecha','Pago','Nota']);
$('entries').innerHTML=table(data.entries.map(x=>`<tr><td>${x.date}</td><td>${esc(x.type)}</td><td>${esc(x.title)}</td><td>${fmt(x.amount)}</td><td>${esc(x.note)}</td></tr>`),['Fecha','Tipo','Concepto','Monto','Nota']);
$('trips').innerHTML=table(data.trips.map(x=>`<tr><td>${new Date(x.start).toLocaleString('es-BO')}</td><td>${esc(x.passenger)}</td><td>${(x.seconds/3600).toFixed(2)} h</td><td>${fmt(x.amount)}</td></tr>`),['Inicio','Pasajero','Tiempo','Cobro'])}
$('month').onchange=render;
})();