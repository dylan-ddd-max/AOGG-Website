(() => {
const cfg = window.AOGG_CONFIG || {};
const configured = cfg.SUPABASE_URL && !cfg.SUPABASE_URL.includes("PASTE_") &&
                   cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_ANON_KEY.includes("PASTE_");
const client = configured && window.supabase ? window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY) : null;
const $ = s => document.querySelector(s);
let turnstileToken = "";
$("#year").textContent = new Date().getFullYear();
$("#menu-toggle").onclick=()=>document.querySelector("nav").classList.toggle("open");
document.querySelectorAll("nav a").forEach(a=>a.addEventListener("click",()=>document.querySelector("nav").classList.remove("open")));
const msg=(el,text,error=false)=>{el.textContent=text;el.classList.toggle("error",error)};
const ticketButton=$("#submit-ticket"),turnstileStatus=$("#turnstile-status");
if(cfg.TURNSTILE_SITE_KEY && !cfg.TURNSTILE_SITE_KEY.includes("REPLACE_")){
 const ts=document.createElement("script");ts.src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";ts.async=true;ts.defer=true;
 ts.onload=()=>{
  if(!window.turnstile){turnstileStatus.textContent="Security verification could not load. Please try again later.";return}
  window.turnstile.render("#ticket-turnstile",{sitekey:cfg.TURNSTILE_SITE_KEY,theme:"dark",size:"flexible",action:"aogg_ticket",
   callback:(token)=>{turnstileToken=token;ticketButton.disabled=false;const testBtn=$("#security-test-button");if(testBtn)testBtn.disabled=false;turnstileStatus.textContent="Security check complete."},
   "expired-callback":()=>{turnstileToken="";ticketButton.disabled=true;turnstileStatus.textContent="Security check expired. Please complete it again."},
   "error-callback":()=>{turnstileToken="";ticketButton.disabled=true;turnstileStatus.textContent="Security check could not load. Refresh the page and try again."}
  });
 };
 ts.onerror=()=>{turnstileStatus.textContent="Security verification could not load. Please try again later."};
 document.head.append(ts);
}else{
 ticketButton.disabled=true;
 turnstileStatus.textContent="Security verification is not configured yet. Public submissions are temporarily unavailable.";
}
$("#ticket-form").addEventListener("submit",async e=>{
 e.preventDefault();const button=$("#submit-ticket"),out=$("#ticket-message");
 if(!configured){msg(out,"The secure support inbox is not connected yet. Please use the AOGG Discord invitation below while setup is completed.",true);return}
 const data=Object.fromEntries(new FormData(e.target).entries());
 if(!turnstileToken){msg(out,"Please complete the security check before submitting.",true);return}
 data.turnstile_token=turnstileToken;
 if(!data.ack){msg(out,"Please confirm the notice before submitting.",true);return}
 delete data.ack;button.disabled=true;button.textContent="Submitting…";msg(out,"");
 try{
   const {data:result,error}=await client.functions.invoke("create-ticket",{body:data});
   if(error)throw error;
   if(!result?.reference)throw new Error("The server did not return a ticket reference.");
   msg(out,"Ticket received. Your reference is "+result.reference+". Keep this reference for follow-up.");
   e.target.reset();
 }catch(err){msg(out,err.message||"Unable to submit right now. Please try again later.",true)}
 finally{if(window.turnstile&&$("#ticket-turnstile").firstChild){turnstileToken="";window.turnstile.reset();const testBtn=$("#security-test-button");if(testBtn)testBtn.disabled=true;}button.disabled=true;turnstileStatus.textContent="Please complete the security check again before another submission.";button.textContent="Submit ticket"}
});
const loginPanel=$("#login-panel"),inbox=$("#inbox-panel"),staffPanel=$("#staff-management");
let currentUser=null;
function showLoggedOut(){currentUser=null;loginPanel.hidden=false;inbox.hidden=true;staffPanel.hidden=true;$("#login-form").hidden=false;$("#password-recovery-form").hidden=true}
function showLoggedIn(user){
 currentUser=user;loginPanel.hidden=true;inbox.hidden=false;$("#password-recovery-form").hidden=true;
 $("#staff-email").textContent=(user.email||"Authorized staff")+" · "+(user.app_metadata?.aogg_role||"staff");
 staffPanel.hidden=user.app_metadata?.aogg_role!=="founder";
 loadTickets();
 if(!staffPanel.hidden)loadStaff();
}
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
  let assignee=null;
  if(["founder","admin"].includes(currentUser?.app_metadata?.aogg_role)){
   assignee=document.createElement("input");assignee.placeholder="Assigned staff email (Admin only)";assignee.value=t.assigned_to||"";
   assignee.className="ticket-assignee";
  }
  const save=document.createElement("button");save.className="button primary";save.textContent="Save";
  save.onclick=async()=>{
   save.disabled=true;save.textContent="Saving…";
   const payload={id:t.id,status:state.value,internal_notes:note.value};
   if(assignee)payload.assigned_to=assignee.value;
   const {data:result,error}=await client.functions.invoke("update-ticket",{body:payload});
   save.disabled=false;save.textContent="Save";
   if(error||!result?.ok)alert(result?.error||error?.message||"Unable to save ticket.");else loadTickets();
  };
  if(assignee)controls.append(state,assignee,note,save);else controls.append(state,note,save);card.append(controls);host.append(card);
 }
}
$("#security-test-button").addEventListener("click",async()=>{
 const button=$("#security-test-button"),out=$("#security-test-message");
 if(!turnstileToken){msg(out,"Complete the Cloudflare security check in the public ticket form first.",true);return}
 button.disabled=true;msg(out,"Checking Cloudflare with Supabase…");
 try{
  const {data,error}=await client.functions.invoke("create-ticket",{body:{security_test:true,turnstile_token:turnstileToken}});
  if(error)throw error;
  if(!data?.ok||data.security_test!=="passed")throw new Error(data?.error||"The security check did not pass.");
  msg(out,"Success! Test ticket "+data.reference+" was saved. Discord notification: "+(data.discord_notified?"sent.":"not confirmed — please check the AOGG Discord channel."));
 }catch(err){msg(out,err.message||"Security test failed.",true)}
 finally{turnstileToken="";if(window.turnstile&&$("#ticket-turnstile").firstChild)window.turnstile.reset();button.disabled=true;ticketButton.disabled=true;turnstileStatus.textContent="Please complete the security check again before another test."}
});
async function manageStaff(payload){
 const {data,error}=await client.functions.invoke("manage-staff",{body:payload});
 if(error)throw new Error(error.message||"Staff management request failed.");
 if(data?.error)throw new Error(data.error);
 return data;
}
async function loadStaff(){
 const host=$("#staff-list");host.textContent="Loading staff…";
 try{
  const data=await manageStaff({action:"list"});host.replaceChildren();
  if(!data.staff?.length){host.textContent="No staff accounts found.";return}
  for(const person of data.staff){
   const row=document.createElement("div");row.className="staff-row";
   const details=document.createElement("div");
   const email=document.createElement("b");email.textContent=person.email||"Unknown email";
   const roleText=document.createElement("div");roleText.className="ticket-meta";roleText.textContent=person.role;
   details.append(email,roleText);row.append(details);
   if(person.role!=="founder"){
    const actions=document.createElement("div");actions.className="staff-actions";
    const role=document.createElement("select");
    [["admin","Admin"],["moderator","Moderator"]].forEach(([v,l])=>{const o=document.createElement("option");o.value=v;o.textContent=l;if(v===person.role)o.selected=true;role.append(o)});
    const save=document.createElement("button");save.className="button ghost";save.textContent="Update role";
    save.onclick=async()=>{save.disabled=true;try{const result=await manageStaff({action:"set_role",user_id:person.id,role:role.value});alert(result.message);loadStaff()}catch(err){alert(err.message)}finally{save.disabled=false}};
    const remove=document.createElement("button");remove.className="button ghost danger";remove.textContent="Remove";
    remove.onclick=async()=>{if(!confirm("Remove AOGG staff access for "+(person.email||"this account")+"?"))return;remove.disabled=true;try{const result=await manageStaff({action:"remove",user_id:person.id});alert(result.message);loadStaff()}catch(err){alert(err.message)}finally{remove.disabled=false}};
    actions.append(role,save,remove);row.append(actions);
   }
   host.append(row);
  }
 }catch(err){host.textContent=err.message}
}
$("#staff-invite-form").addEventListener("submit",async e=>{
 e.preventDefault();const button=$("#invite-staff-button"),out=$("#staff-message");
 const f=new FormData(e.target);button.disabled=true;msg(out,"Sending invitation…");
 try{const result=await manageStaff({action:"invite",email:f.get("email"),role:f.get("role")});msg(out,result.message);e.target.reset();loadStaff()}
 catch(err){msg(out,err.message,true)}
 finally{button.disabled=false}
});

$("#forgot-password").addEventListener("click",async()=>{
 const email=$("#login-form").elements.email.value.trim(),out=$("#login-message");
 if(!client){msg(out,"Password recovery is not configured yet.",true);return}
 if(!email){msg(out,"Enter your staff email address first.",true);return}
 const button=$("#forgot-password");button.disabled=true;msg(out,"Requesting a password-reset email…");
 try{
  const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+window.location.pathname+"#staff"});
  if(error)throw error;
  msg(out,"If that address belongs to an account, a password-reset email has been requested. Check your inbox and spam folder.");
 }catch(err){msg(out,err.message||"Could not request a reset email.",true)}
 finally{button.disabled=false}
});
$("#password-recovery-form").addEventListener("submit",async e=>{
 e.preventDefault();const f=new FormData(e.target),password=String(f.get("new_password")||""),confirm=String(f.get("confirm_password")||""),out=$("#login-message");
 if(password.length<12){msg(out,"Use at least 12 characters for your new password.",true);return}
 if(password!==confirm){msg(out,"The passwords do not match.",true);return}
 const button=e.target.querySelector("button[type=submit]");button.disabled=true;msg(out,"Updating password…");
 try{
  const {error}=await client.auth.updateUser({password});
  if(error)throw error;
  await client.auth.signOut();
  e.target.reset();showLoggedOut();
  msg(out,"Password updated. Sign in using your new password.");
 }catch(err){msg(out,err.message||"Could not update the password.",true)}
 finally{button.disabled=false}
});
if(client){
 client.auth.onAuthStateChange((event)=>{
  if(event==="PASSWORD_RECOVERY"){
   loginPanel.hidden=false;inbox.hidden=true;staffPanel.hidden=true;
   $("#login-form").hidden=true;$("#password-recovery-form").hidden=false;
   msg($("#login-message"),"Enter and confirm your new password.");
  }
 });
}

$("#login-form").addEventListener("submit",async e=>{
 e.preventDefault();const f=new FormData(e.target);const out=$("#login-message");
 if(!client){msg(out,"The staff inbox is not configured yet.",true);return}
 const {data,error}=await client.auth.signInWithPassword({email:f.get("email"),password:f.get("password")});
 if(error){msg(out,error.message,true);return}
 if(!["founder","admin","moderator"].includes(data.user?.app_metadata?.aogg_role)){await client.auth.signOut();msg(out,"This account is not authorized for the AOGG staff inbox.",true);return}
 msg(out,"");showLoggedIn(data.user)
});
$("#logout").onclick=async()=>{await client.auth.signOut();showLoggedOut()};
$("#refresh").onclick=loadTickets;$("#status-filter").onchange=loadTickets;
$("#refresh-staff").onclick=loadStaff;
if(client){client.auth.getSession().then(async({data})=>{const user=data.session?.user;if(window.location.hash.includes("type=recovery"))return;if(["founder","admin","moderator"].includes(user?.app_metadata?.aogg_role))showLoggedIn(user);else showLoggedOut()})}
else {$("#ticket-message").textContent="Secure ticket setup pending. Use the Discord invite for now."}
})();