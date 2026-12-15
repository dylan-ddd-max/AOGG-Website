(() => {
const cfg = window.AOGG_CONFIG || {};
const configured = cfg.SUPABASE_URL && !cfg.SUPABASE_URL.includes("PASTE_") &&
                   cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_ANON_KEY.includes("PASTE_");
const client = configured && window.supabase ? window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY) : null;
const $ = s => document.querySelector(s);
$("#year").textContent = new Date().getFullYear();
$("#menu-toggle").onclick=()=>document.querySelector("nav").classList.toggle("open");
document.querySelectorAll("nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector("nav").classList.remove("open")));
const msg=(el,text,error=false)=>{el.textContent=text;el.classList.toggle("error",error)};
$("#ticket-form").addEventListener("submit",async e=>{
 e.preventDefault();const button=$("#submit-ticket"),out=$("#ticket-message");
 if(!configured){msg(out,"The secure support inbox is not connected yet. Please use the AOGG Discord invitation below while setup is completed.",true);return}
 const data=Object.fromEntries(new FormData(e.target).entries());
 if(!data.ack){msg(out,"Please confirm the notice before submitting.",true);return}
 delete data.ack;button.disabled=true;button.textContent="Submitting…";msg(out,"");
 try{
   const {data:result,error}=await client.functions.invoke("create-ticket",{body:data});
   if(error)throw error;
   if(!result?.reference)throw new Error("The server did not return a ticket reference.");
   msg(out,"Ticket received. Your reference is "+result.reference+". Keep this reference for follow-up.");
   e.target.reset();
 }catch(err){msg(out,err.message||"Unable to submit right now. Please try again later.",true)}
 finally{button.disabled=false;button.textContent="Submit ticket"}
});
const loginPanel=$("#login-panel"),inbox=$("#inbox-panel");
function showLoggedOut(){loginPanel.hidden=false;inbox.hidden=true}
function showLoggedIn(user){loginPanel.hidden=true;inbox.hidden=false;$("#staff-email").textContent=(user.email||"Authorized staff")+" · "+(user.app_metadata?.aogg_role||"staff");loadTickets()}
async function loadTickets(){
 const host=$("#ticket-list");host.textContent="Loading tickets…";
 if(!client){host.textContent="Supabase is not configured.";return}
 const status=$("#status-filter").value;
 let q=client.from("tickets").select("id,reference,created_at,display_name,contact,platform,category,subject,details,status,assigned_to,internal_notes").order("created_at",{ascending:false}).limit(200);
 if(status!=="all")q=q.eq("status",status);
 const {data,error}=await q;if(error){host.textContent=error.message;return}
 host.replaceChildren();
 if(!data?.length){host.textContent="No tickets found.";return}
 for(const t of data){
  const card=document.createElement("article");card.className="ticket-card";
  const h=document.createElement("b");h.textContent=t.reference+" · "+t.subject;card.append(h);
  const meta=document.createElement("div");meta.className="ticket-meta";meta.textContent=new Date(t.created_at).toLocaleString()+" · "+t.category+" · "+t.platform;card.append(meta);
  const who=document.createElement("p");who.textContent="From: "+t.display_name+" · Reply contact: "+t.contact;card.append(who);
  const body=document.createElement("pre");body.textContent=t.details;card.append(body);
  const controls=document.createElement("div");controls.className="ticket-controls";
  const state=document.createElement("select");["Open","In review","Resolved","Closed"].forEach(s=>{const o=document.createElement("option");o.value=s;o.textContent=s;if(s===t.status)o.selected=true;state.append(o)});
  const note=document.createElement("textarea");note.placeholder="Internal staff note (not visible to submitter)";note.value=t.internal_notes||"";
  const save=document.createElement("button");save.className="button primary";save.textContent="Save";
  save.onclick=async()=>{save.disabled=true;const {error}=await client.from("tickets").update({status:state.value,internal_notes:note.value}).eq("id",t.id);save.disabled=false;if(error)alert(error.message);else loadTickets()};
  controls.append(state,note,save);card.append(controls);host.append(card);
 }
}
$("#login-form").addEventListener("submit",async e=>{e.preventDefault();const f=new FormData(e.target);const out=$("#login-message");if(!client){msg(out,"The staff inbox is not configured yet.",true);return}
 const {data,error}=await client.auth.signInWithPassword({email:f.get("email"),password:f.get("password")});
 if(error){msg(out,error.message,true);return}
 if(!["founder","admin","moderator"].includes(data.user?.app_metadata?.aogg_role)){await client.auth.signOut();msg(out,"This account is not authorized for the AOGG staff inbox.",true);return}
 msg(out,"");showLoggedIn(data.user)
});
$("#logout").onclick=async()=>{await client.auth.signOut();showLoggedOut()};
$("#refresh").onclick=loadTickets;$("#status-filter").onchange=loadTickets;
if(client){client.auth.getSession().then(async({data})=>{const user=data.session?.user;if(["founder","admin","moderator"].includes(user?.app_metadata?.aogg_role))showLoggedIn(user);else showLoggedOut()})}
else {$("#ticket-message").textContent="Secure ticket setup pending. Use the Discord invite for now."}
})();