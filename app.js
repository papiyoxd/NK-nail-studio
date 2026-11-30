import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.0";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, STUDIO_WHATSAPP } from "./config.js";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const $ = (id) => document.getElementById(id);
let services = [];
let busyTimes = [];

const money = (n) => `Bs ${Number(n).toFixed(0)}`;
const dateLocal = (d) => {
  const y=d.getFullYear(), m=String(d.getMonth()+1).padStart(2,"0"), day=String(d.getDate()).padStart(2,"0");
  return `${y}-${m}-${day}`;
};
const setFeedback = (el, message, type="") => { el.textContent=message; el.className=`feedback ${type}`; };

async function loadServices(){
  const {data,error}=await supabase.from("services").select("*").eq("active",true).order("sort_order");
  if(error){$("serviceGrid").innerHTML='<p class="admin-error">No se pudieron cargar los servicios. Revisa la configuración de Supabase.</p>';return;}
  services=data||[];
  $("serviceGrid").innerHTML=services.map((s,i)=>`<article class="service-card"><span class="service-index">0${i+1} / NK</span><h3>${escapeHtml(s.name)}</h3><p>${escapeHtml(s.description||"Servicio personalizado en NK Nail Studio.")}</p><div class="service-bottom"><span class="service-price">${money(s.price)}</span><span class="service-duration">${s.duration_minutes} min aprox.</span></div></article>`).join("");
  $("serviceChoices").innerHTML=services.map(s=>`<label class="choice"><input type="checkbox" name="service" value="${s.id}"><span><b>${escapeHtml(s.name)}</b><small>${money(s.price)} · ${s.duration_minutes} min</small></span></label>`).join("");
  document.querySelectorAll('input[name="service"]').forEach(x=>x.addEventListener("change",updateTotal));
}
function escapeHtml(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function selectedServices(){const ids=[...document.querySelectorAll('input[name="service"]:checked')].map(x=>x.value);return services.filter(s=>ids.includes(s.id));}
function updateTotal(){$("totalPrice").textContent=money(selectedServices().reduce((a,s)=>a+Number(s.price),0));}

async function loadSchedule(){
  const date=$("bookingDate").value;
  if(!date)return;
  const {data,error}=await supabase.from("schedule_blocks").select("block_time,label").eq("block_date",date);
  if(error){$("scheduleMessage").textContent="No se pudo consultar la agenda.";return;}
  busyTimes=(data||[]).map(x=>x.block_time.slice(0,5));
  const times=["09:00","10:00","11:00","12:00","14:00","15:00","16:00","17:00"];
  $("bookingTime").innerHTML='<option value="">Selecciona una hora</option>'+times.map(t=>`<option value="${t}">${t}${busyTimes.includes(t)?" · OCUPADO":""}</option>`).join("");
  $("timeLegend").innerHTML=times.map(t=>`<span class="time-pill ${busyTimes.includes(t)?"busy":""}">${t} ${busyTimes.includes(t)?"· Ocupado":"· Disponible"}</span>`).join("");
  $("scheduleMessage").textContent=busyTimes.length?`${busyTimes.length} horario(s) marcado(s) como ocupado(s) para esta fecha. Para esta demostración no se bloquea automáticamente la solicitud; el estudio coordina la confirmación.`:"No hay bloqueos de demostración para esta fecha.";
}
$("bookingDate").min=dateLocal(new Date());
$("bookingDate").value="2026-12-02";
$("bookingDate").addEventListener("change",loadSchedule);

$("bookingForm").addEventListener("submit",async(e)=>{
  e.preventDefault();
  const chosen=selectedServices(), date=$("bookingDate").value, time=$("bookingTime").value;
  if(!chosen.length){setFeedback($("bookingFeedback"),"Selecciona al menos un servicio.","error");return;}
  if(!date||!time){setFeedback($("bookingFeedback"),"Selecciona fecha y horario.","error");return;}
  const btn=$("submitBooking");btn.disabled=true;btn.textContent="Enviando…";
  const payload={customer_name:$("customerName").value.trim(),customer_phone:$("customerPhone").value.trim(),service_ids:chosen.map(s=>s.id),requested_date:date,requested_time:time,note:$("customerNote").value.trim(),status:"pending"};
  const {error}=await supabase.from("bookings").insert(payload);
  btn.disabled=false;btn.innerHTML='Enviar solicitud <span>↗</span>';
  if(error){setFeedback($("bookingFeedback"),"No se pudo enviar la solicitud. Comprueba la conexión e inténtalo de nuevo.","error");return;}
  setFeedback($("bookingFeedback"),"¡Solicitud recibida! NK Nail Studio revisará tu pedido y se comunicará contigo para confirmar la cita.","success");
  $("bookingForm").reset();$("bookingDate").value=dateLocal(new Date());await loadSchedule();updateTotal();
});

$("openAdmin").addEventListener("click",()=>{$("adminModal").hidden=false;});
$("closeAdmin").addEventListener("click",()=>{$("adminModal").hidden=true;});
$("adminModal").addEventListener("click",e=>{if(e.target===$("adminModal"))$("adminModal").hidden=true;});
$("loginForm").addEventListener("submit",async e=>{
  e.preventDefault();setFeedback($("loginFeedback"),"Verificando acceso…");
  const {error}=await supabase.auth.signInWithPassword({email:$("adminEmail").value.trim(),password:$("adminPassword").value});
  if(error){setFeedback($("loginFeedback"),"No se pudo iniciar sesión. Verifica tus datos y que tu correo esté autorizado en la base de datos.","error");return;}
  await showDashboard();
});
$("logoutButton").addEventListener("click",async()=>{await supabase.auth.signOut();$("adminDashboard").hidden=true;$("adminLogin").hidden=false;});
$("refreshAdmin").addEventListener("click",loadAdminBookings);
$("adminDate").addEventListener("change",loadAdminBookings);

async function showDashboard(){
  const {data:{user}}=await supabase.auth.getUser();
  const {data:admin}=await supabase.from("admin_users").select("user_id").eq("user_id",user.id).maybeSingle();
  if(!admin){await supabase.auth.signOut();setFeedback($("loginFeedback"),"Tu usuario todavía no está autorizado. El administrador debe agregarte a la tabla admin_users.","error");return;}
  $("adminLogin").hidden=true;$("adminDashboard").hidden=false;
  $("adminDate").value="";await loadAdminBookings();
}
async function loadAdminBookings(){
  const {data,error}=await supabase.from("bookings").select("*").order("requested_date",{ascending:true}).order("requested_time",{ascending:true});
  if(error){$("adminBookings").innerHTML='<p class="admin-error">No fue posible consultar las reservas.</p>';return;}
  const rows=data||[];
  $("pendingCount").textContent=rows.filter(x=>x.status==="pending").length;
  $("confirmedCount").textContent=rows.filter(x=>x.status==="confirmed").length;
  $("allCount").textContent=rows.length;
  const filter=$("adminDate").value;
  const filtered=filter?rows.filter(x=>x.requested_date===filter):rows;
  if(!filtered.length){$("adminBookings").innerHTML='<p class="muted">No hay reservas para mostrar.</p>';return;}
  $("adminBookings").innerHTML=filtered.map(b=>{
    const names=(b.service_ids||[]).map(id=>services.find(s=>s.id===id)?.name||"Servicio").join(", ");
    const date=new Date(`${b.requested_date}T12:00:00`).toLocaleDateString("es-BO",{day:"2-digit",month:"long",year:"numeric"});
    const phone=b.customer_phone.replace(/\D/g,"");
    const msg=encodeURIComponent(`Hola ${b.customer_name}, te contactamos de NK Nail Studio por tu solicitud para el ${date} a las ${b.requested_time.slice(0,5)}. Queremos coordinar tu cita.`);
    const wa=phone?`https://wa.me/${phone}?text=${msg}`:"#";
    return `<article class="booking-row"><div class="booking-row-head"><div><h4>${escapeHtml(b.customer_name)} · ${date} · ${b.requested_time.slice(0,5)}</h4><p>${escapeHtml(names)}<br>WhatsApp: ${escapeHtml(b.customer_phone)}${b.note?`<br>Nota: ${escapeHtml(b.note)}`:""}</p></div><span class="service-index">NK / CITA</span></div><div class="booking-actions"><a class="whatsapp-link" href="${wa}" target="_blank" rel="noopener">Contactar por WhatsApp ↗</a><select class="status-select" data-id="${b.id}"><option value="pending" ${b.status==="pending"?"selected":""}>Pendiente</option><option value="confirmed" ${b.status==="confirmed"?"selected":""}>Confirmada</option><option value="cancelled" ${b.status==="cancelled"?"selected":""}>Cancelada</option><option value="completed" ${b.status==="completed"?"selected":""}>Completada</option></select></div></article>`;
  }).join("");
  document.querySelectorAll(".status-select").forEach(sel=>sel.addEventListener("change",async()=>{
    const {error}=await supabase.from("bookings").update({status:sel.value}).eq("id",sel.dataset.id);
    if(error)alert("No se pudo actualizar el estado.");else await loadAdminBookings();
  }));
}
supabase.auth.onAuthStateChange(async(event,session)=>{if(event==="SIGNED_IN"&&session){/* login form invokes dashboard */}});
await loadServices();
await loadSchedule();
updateTotal();
