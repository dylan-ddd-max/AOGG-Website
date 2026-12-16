(() => {
  if (window.__AOGG_SUPPORT_WIDGET__) return;
  window.__AOGG_SUPPORT_WIDGET__ = true;
  const cfg = window.AOGG_CONFIG || {};
  const ready = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase;
  const client = ready ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  const style = document.createElement("style");
  style.textContent = \`
  #aogg-support-launch{position:fixed;right:18px;bottom:18px;z-index:9998;border:0;border-radius:999px;padding:14px 19px;background:linear-gradient(120deg,#76aaff,#70dedb);color:#071321;font:700 14px "DM Sans",sans-serif;box-shadow:0 10px 35px #0008;cursor:pointer}
  #aogg-support-panel{position:fixed;right:18px;bottom:78px;z-index:9999;width:min(380px,calc(100vw - 28px));height:min(590px,calc(100dvh - 110px));display:none;flex-direction:column;background:#0d1929;border:1px solid #36516d;border-radius:16px;box-shadow:0 18px 60px #000b;overflow:hidden;color:#edf4ff;font:14px/1.5 "DM Sans",sans-serif}
  #aogg-support-panel.open{display:flex}#aogg-support-panel *{box-sizing:border-box}
  .as-head{padding:14px 16px;background:#14253a;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #ffffff18}
  .as-head strong{font:600 17px "Space Grotesk",sans-serif}.as-head small{display:block;color:#9db2ca;font-size:11px}
  .as-close{background:transparent;border:0;color:#dbe8f7;font-size:22px;cursor:pointer}
  .as-tabs{display:flex;gap:8px;padding:10px 12px;border-bottom:1px solid #ffffff18}
  .as-tabs button,.as-chip{border:1px solid #314a66;background:#172a40;color:#dce8f5;border-radius:999px;padding:8px 11px;font:600 12px "DM Sans",sans-serif;cursor:pointer}
  .as-tabs button.active{background:#d0eaff;color:#0b1a2a;border-color:#d0eaff}
  .as-view{display:none;flex:1;min-height:0;flex-direction:column}.as-view.active{display:flex}
  .as-note{margin:10px 12px;padding:10px 11px;border:1px solid #344a63;border-radius:9px;color:#b7c8dc;background:#101f31;font-size:11px}
  .as-quick{display:flex;flex-wrap:wrap;gap:7px;padding:0 12px 10px}
  .as-log{flex:1;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:9px}
  .as-bubble{max-width:90%;padding:10px 12px;border-radius:12px;background:#192d43;color:#e7f1fc;white-space:pre-wrap;overflow-wrap:anywhere}
  .as-bubble.visitor{align-self:flex-end;background:#28435e}.as-bubble.staff{align-self:flex-start;background:#1b3c43}
  .as-meta{font-size:10px;color:#9eb1c7;margin-top:4px}
  .as-compose{display:flex;gap:7px;padding:10px;border-top:1px solid #ffffff18}
  .as-compose input{min-width:0;flex:1;background:#081321;color:white;border:1px solid #354d67;border-radius:9px;padding:10px;font:13px "DM Sans",sans-serif}
  .as-compose button{border:0;border-radius:9px;padding:0 13px;background:#9bd7ef;color:#071321;font-weight:700}
  .as-field{display:grid;gap:5px;padding:0 12px 8px;color:#b9c9db;font-size:11px}
  .as-field input{background:#081321;color:white;border:1px solid #354d67;border-radius:8px;padding:9px;font:13px "DM Sans",sans-serif}
  .as-status{padding:0 12px 9px;color:#a9bad0;font-size:11px}
  @media(max-width:520px){#aogg-support-launch{right:12px;bottom:12px}#aogg-support-panel{right:8px;bottom:68px;width:calc(100vw - 16px);height:min(620px,calc(100dvh - 82px))}}
  \`;
  document.head.append(style);
  const launch = document.createElement("button");
  launch.id = "aogg-support-launch"; launch.type = "button"; launch.textContent = "AOGG Support";
  const panel = document.createElement("section");
  panel.id = "aogg-support-panel"; panel.setAttribute("aria-label","AOGG Support");
  panel.innerHTML = \`
    <div class="as-head"><div><strong>AOGG Support</strong><small>Automated answers · Human support when available</small></div><button class="as-close" type="button" aria-label="Close">×</button></div>
    <div class="as-tabs"><button type="button" class="active" data-tab="bot">Quick answers</button><button type="button" data-tab="human">Talk to staff</button></div>
    <div class="as-view active" data-view="bot">
      <div class="as-note">This is an automated FAQ helper, not a live person. It can guide you to AOGG resources. Do not share passwords, login codes, private images, or sensitive personal details here.</div>
      <div class="as-quick">
        <button class="as-chip" data-question="What is AOGG?">What is AOGG?</button><button class="as-chip" data-question="How do I submit a report?">Submit a report</button><button class="as-chip" data-question="Can AOGG ban someone from VRChat?">AOGG authority</button><button class="as-chip" data-question="How do I join the team?">Join the team</button><button class="as-chip" data-question="How do I stay safe on VRChat?">VRChat safety</button>
      </div>
      <div class="as-log" id="as-bot-log" aria-live="polite"><div class="as-bubble">Hi! I’m the AOGG Support assistant. Ask a general question or choose a topic above. For a private report, use the secure ticket form.</div></div>
      <form class="as-compose" id="as-bot-form"><input id="as-bot-input" maxlength="300" placeholder="Ask a general question…" aria-label="Ask AOGG Support"><button>Ask</button></form>
    </div>
    <div class="as-view" data-view="human">
      <div class="as-note">Send a message to the AOGG team. Staff may not be online immediately. This chat is for general support only—not reports, appeals, emergencies, or sensitive safeguarding details. Use the <a href="index.html#ticket" style="color:#a8d8ff">private ticket form</a> for those.</div>
      <label class="as-field">Display name (optional)<input id="as-name" maxlength="60" autocomplete="nickname" placeholder="Name or VRChat display name"></label>
      <div class="as-log" id="as-human-log" aria-live="polite"><div class="as-bubble">Start a chat to contact staff. Please keep messages general and do not include passwords, login codes, addresses, or sensitive images.</div></div>
      <div class="as-status" id="as-human-status">Staff replies depend on availability. Chat sessions expire after 24 hours.</div>
      <form class="as-compose" id="as-human-form"><input id="as-human-input" maxlength="1500" placeholder="Message AOGG Support…" aria-label="Message AOGG Support"><button id="as-human-send">Start</button></form>
    </div>\`;
  document.body.append(launch,panel);
  const $ = s => panel.querySelector(s);
  let sessionId = sessionStorage.getItem("aogg_chat_session") || "";
  let visitorToken = sessionStorage.getItem("aogg_chat_token") || "";
  let poller = null;
  function tab(name){panel.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));panel.querySelectorAll("[data-view]").forEach(v=>v.classList.toggle("active",v.dataset.view===name));}
  launch.onclick=()=>panel.classList.toggle("open");
  $(".as-close").onclick=()=>panel.classList.remove("open");
  panel.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>tab(b.dataset.tab));
  function bubble(host,text,kind){const d=document.createElement("div");d.className="as-bubble "+(kind||"");d.textContent=text;host.append(d);host.scrollTop=host.scrollHeight;}
  function answer(q){
    const s=q.toLowerCase();
    if(/what is aogg|about aogg|who are you/.test(s)) return "AOGG is an independent, community-led VRChat safety and support initiative. It is not affiliated with or endorsed by VRChat, Inc.";
    if(/report|ticket|appeal|incident/.test(s)) return "For a private moderation report, safety concern, appeal, or support request, use the secure ticket form on the website. You’ll receive a reference after successful submission. Do not put sensitive details in this public chat.";
    if(/ban|kick|authority|official|vrchat trust|platform wide/.test(s)) return "AOGG cannot issue platform-wide VRChat bans, access private VRChat account data, or act as VRChat Trust & Safety. We can assist only in communities or instances where the owner has authorized our team.";
    if(/join|volunteer|moderator|application|staff/.test(s)) return "Interested in volunteering? Visit the Join the Team page and follow the application instructions. Selection is not guaranteed, and staff access is granted only after review and training.";
    if(/partner|partnership|group owner/.test(s)) return "For a community partnership, visit the Partnerships page. AOGG only provides moderation support when the relevant community owner has authorized it.";
    if(/safe|security|account|password|scam|phish|block|mute/.test(s)) return "Protect your account with a unique password and MFA where available. Never share passwords, login codes, or session tokens. Use VRChat’s in-app block, mute, and report tools when appropriate, and visit the VRChat Safety Guide for more information.";
    if(/privacy|confidential|data|delete/.test(s)) return "Please share only what is needed. AOGG limits staff access, but cannot promise absolute confidentiality where safety or legal duties require escalation. Do not send sensitive identity details or private images in chat.";
    if(/time|when.*reply|response|online|available/.test(s)) return "AOGG does not promise a response time or continuous live staffing. Leave a general message for the team, or use the ticket form for a request that needs a reference.";
    if(/emergency|danger|threat|hurt|suicide|self harm/.test(s)) return "This chat is not monitored as an emergency service. If someone is in immediate danger in the United States, call 911. For urgent online safety concerns, use the platform’s official reporting tools and tell a trusted adult when appropriate.";
    return "I don’t have a reliable answer for that yet. Try asking about AOGG, reports, staff applications, partnerships, privacy, or VRChat safety—or switch to Talk to staff for general help.";
  }
  function askBot(q){if(!q.trim())return;const log=$("#as-bot-log");bubble(log,q,"visitor");bubble(log,answer(q),"");}
  $("#as-bot-form").onsubmit=e=>{e.preventDefault();const input=$("#as-bot-input");askBot(input.value);input.value="";};
  panel.querySelectorAll("[data-question]").forEach(b=>b.onclick=()=>askBot(b.dataset.question));
  async function call(action,extra={}){if(!client)throw new Error("Support chat is not configured. Please use the support ticket form.");const {data,error}=await client.functions.invoke("support-chat",{body:{action,...extra}});if(error)throw new Error(error.message||"Support chat request failed.");if(data?.error)throw new Error(data.error);return data;}
  function renderMessages(messages){const log=$("#as-human-log");log.replaceChildren();if(!messages?.length)bubble(log,"Your message is sent. A staff member will reply here when available.","");for(const m of messages||[])bubble(log,m.body,m.sender_type==="visitor"?"visitor":"staff");}
  async function startOrSend(message){
    if(!visitorToken){const bytes=new Uint8Array(32);crypto.getRandomValues(bytes);visitorToken=btoa(String.fromCharCode(...bytes)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");sessionStorage.setItem("aogg_chat_token",visitorToken);}
    if(!sessionId){const created=await call("create_session",{visitor_token:visitorToken,visitor_name:$("#as-name").value});sessionId=created.session.id;sessionStorage.setItem("aogg_chat_session",sessionId);}
    if(message)await call("visitor_send",{session_id:sessionId,visitor_token:visitorToken,message});
    const data=await call("visitor_poll",{session_id:sessionId,visitor_token:visitorToken});renderMessages(data.messages);$("#as-human-status").textContent=data.session.status==="active"?"A staff member has joined.":"Message sent. Staff will reply when available.";
    $("#as-human-send").textContent="Send";
    if(!poller)poller=setInterval(async()=>{try{const fresh=await call("visitor_poll",{session_id:sessionId,visitor_token:visitorToken});renderMessages(fresh.messages);if(fresh.session.status==="closed"){$("#as-human-status").textContent="This chat was closed. Start a new chat if you still need help.";clearInterval(poller);poller=null;sessionId="";visitorToken="";sessionStorage.removeItem("aogg_chat_session");sessionStorage.removeItem("aogg_chat_token");$("#as-human-send").textContent="Start";}}catch(err){$("#as-human-status").textContent=err.message;clearInterval(poller);poller=null;sessionId="";visitorToken="";sessionStorage.removeItem("aogg_chat_session");sessionStorage.removeItem("aogg_chat_token");$("#as-human-send").textContent="Start";}},5000);
  }
  $("#as-human-form").onsubmit=async e=>{e.preventDefault();const input=$("#as-human-input"),value=input.value.trim();if(!value)return;$("#as-human-send").disabled=true;$("#as-human-status").textContent="Sending…";try{await startOrSend(value);input.value="";}catch(err){$("#as-human-status").textContent=err.message;}finally{$("#as-human-send").disabled=false;}};
  if(sessionId&&visitorToken){tab("human");startOrSend("").catch(err=>{$("#as-human-status").textContent=err.message;sessionId="";visitorToken="";sessionStorage.removeItem("aogg_chat_session");sessionStorage.removeItem("aogg_chat_token");});}
})();