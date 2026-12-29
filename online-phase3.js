/* Phase 3: isolated, unranked Firebase multiplayer. No economy rewards. */
function samplePlays4(pool,random=Math.random){let copy=pool.slice();for(let i=copy.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}return copy.slice(0,3)}
function recommend4(choices,best,dist,def){if(choices.some(p=>p[0]===best))return best;const order=def?(dist>80?['prevent','zone','man','blitz','runstop']:['runstop','blitz','man','zone','prevent']):dist>80?['deep','medium','action','hail','short','screen','scramble','outside','rush']:['short','rush','outside','screen','scramble','medium','action','deep','hail'];return order.find(k=>choices.some(p=>p[0]===k))||choices[0][0]}
function freshNet4(){return {uid:null,refs:[],friends:{},requests:{},invites:{},room:null,state:null,profiles:{},message:'',busy:false,queue:false,connected:null,offset:0,queueAt:0,stage:'',pairing:false,starting:false,search:null}}
let net4=freshNet4();
const serverNow4=()=>Date.now()+(Number(net4.offset)||0);
function searchStatus4(stage,message){net4.stage=stage;net4.message=message;const el=document.querySelector('#matchStatus4');if(el)el.textContent=message;const st=document.querySelector('#matchStage4');if(st)st.textContent=stage;const notice=document.querySelector('.netnotice4');if(notice)notice.textContent=message;}
function elapsed4(){const sec=Math.max(0,Math.floor((Date.now()-(net4.queueAt||Date.now()))/1000));return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}
function activeSearch4(ctx,token,uid){return net4===ctx&&ctx.search===token&&ctx.queue&&me4()===uid&&!ctx.room}
const root4=()=>firebase.database().ref('velocityOnline4');const me4=()=>account?.uid;const valid4=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
function roster4(){return s.deck.map(owned).filter(Boolean).slice(0,5).map(o=>({id:o.id,mutation:o.mutation}))}
function profile4(){return {name:String(s.teamName||'DYNASTY').slice(0,32),roster:roster4(),color:/^#[0-9a-f]{6}$/i.test(s.teamColor||'')?s.teamColor:'#2563eb',updated:firebase.database.ServerValue.TIMESTAMP}}
function watch4(ref,cb){ref.on('value',cb,e=>{net4.message='Online access unavailable: '+e.message;refresh4()});net4.refs.push([ref,cb])}
function stopOnline4(){for(const [r,c] of net4.refs)r.off('value',c);if(net4.uid&&window.firebase){root4().child('presence/'+net4.uid).remove().catch(()=>{});if(net4.queue)root4().child('queue/'+net4.uid).remove().catch(()=>{})}net4=freshNet4()}
async function startOnline4(){let uid=me4();if(!uid||!accountReady)return;if(net4.uid===uid)return;net4.uid=uid;let r=root4();watch4(firebase.database().ref('.info/serverTimeOffset'),snap=>{if(me4()===uid)net4.offset=Number(snap.val())||0});watch4(firebase.database().ref('.info/connected'),async snap=>{if(me4()!==uid)return;net4.connected=!!snap.val();if(!net4.connected){if(net4.queue)searchStatus4('RECONNECTING','Connection lost. Waiting to reconnect…');return}try{let p=r.child('presence/'+uid);await p.onDisconnect().remove();await p.set({status:net4.room?'in match':'lobby',at:firebase.database.ServerValue.TIMESTAMP});await r.child('profiles/'+uid).set(profile4());}catch(e){net4.message=e.message;refresh4()}});for(const k of ['friends','requests','invites'])watch4(r.child(k+'/'+uid),snap=>{net4[k]=snap.val()||{};refresh4()});watch4(r.child('assignments/'+uid),snap=>{let id=snap.val()?.room;if(valid4(id)&&id!==net4.room&&!net4.room&&!running)joinRoom4(id).catch(err4)});}
function err4(e){net4.message=String(e?.message||e);refresh4()}
function refresh4(){if(document.activeElement?.tagName==='INPUT')return;if(running)return;const old=document.activeElement,attrs=old?.dataset?{...old.dataset}:{};if(tab==='social')social4();if(tab==='online')online4();if(Object.keys(attrs).length){const next=[...main.querySelectorAll('button')].find(b=>Object.keys(attrs).every(k=>b.dataset[k]===attrs[k]));next?.focus({preventScroll:true})}}
function onlineReady4(){return !!(me4()&&accountReady&&window.firebase)}
function shell4(title,inner){main.innerHTML=`<section class="screen4 online4 ${net4.state?'arena5':''}"><div class="screenhead"><div><small>VELOCITY / ONLINE ALPHA</small><h2>${title}</h2></div><button data-go="home">Back</button></div>${inner}<p role="status" class="netnotice4">${esc(net4.message)}</p></section>`}
function social4(){if(!onlineReady4()){shell4('SOCIAL','<p>Sign in to add friends and play online.</p>');return}let list=Object.keys(net4.friends).filter(valid4);shell4('SOCIAL',`<div class="socialhero4 identity5"><div class="socialintro5"><small>YOUR NETWORK / SEASON 02</small><h2>BUILD YOUR<br>RIVALRY.</h2><p>Bring your starting five. Challenge your friends.</p></div><div class="socialform5"><h3>YOUR DYNASTY ID</h3><input readonly value="${esc(me4())}" aria-label="Your Dynasty ID"><button data-net4="copy">Copy ID</button><h3>ADD A FRIEND</h3><input id="friendCode4" placeholder="Enter their Dynasty ID" maxlength="128"><button data-net4="request">Send request</button></div></div><h3>FRIEND REQUESTS</h3>${Object.entries(net4.requests).map(([id,v])=>`<article class="socialrow4"><div><b>${esc(v.name||'Player')}</b><small>ID …${esc(id.slice(-6))}</small></div><button data-net4="accept" data-peer4="${esc(id)}">Accept</button><button data-net4="decline" data-peer4="${esc(id)}">Decline</button></article>`).join('')||'<p>No requests.</p>'}<h3>FRIENDS · ${list.length}</h3>${list.map(id=>`<article class="socialrow4"><div><b>${esc(net4.profiles[id]?.name||net4.friends[id]?.name||'Player')}</b><small>${esc(net4.profiles[id]?.status||'Unknown')}</small></div><button data-net4="inspect" data-peer4="${esc(id)}">Profile</button><button data-net4="invite" data-peer4="${esc(id)}">Challenge</button><button data-net4="remove" data-peer4="${esc(id)}">Remove</button></article>`).join('')||'<p>Add a friend to start.</p>'}<button data-go="online">Online PvP →</button>`);for(let id of list){if(net4.profiles[id]?.watching)continue;net4.profiles[id]={watching:true};watch4(root4().child('profiles/'+id),snap=>{if(!net4.profiles[id])return;net4.profiles[id].name=snap.val()?.name;refresh4()});watch4(root4().child('presence/'+id),snap=>{if(!net4.profiles[id])return;net4.profiles[id].status=snap.exists()?snap.val().status:'offline';refresh4()})}}
async function action4(a,id){let uid=me4(),r=root4();if(!onlineReady4())throw Error('Sign in first');if(a==='copy'){await navigator.clipboard.writeText(uid);net4.message='Dynasty ID copied';return}if(a==='request'){id=document.querySelector('#friendCode4')?.value.trim();if(!valid4(id)||id===uid)throw Error('Enter a valid friend ID');let p=(await r.child('profiles/'+id).once('value')).val();if(!p)throw Error('Player not found');await r.child('requests/'+id+'/'+uid).set({name:profile4().name});net4.message='Request sent';return}if(a==='find'){await queue4();return}if(a==='cancel'){if(net4.pairing){searchStatus4('CONNECTING','A rival has been found. Connecting to the match…');return}net4.queue=false;net4.search=null;net4.stage='';await r.child('queue/'+uid).remove();net4.message='Search cancelled';return}if(a==='leave'){await leaveRoom4();return}if(!valid4(id))throw Error('Invalid player');if(a==='accept'){let p=net4.requests[id];if(!p)return;await r.update({['friends/'+uid+'/'+id]:{name:p.name},['friends/'+id+'/'+uid]:{name:profile4().name},['requests/'+uid+'/'+id]:null});}if(a==='decline')await r.child('requests/'+uid+'/'+id).remove();if(a==='remove')await r.update({['friends/'+uid+'/'+id]:null,['friends/'+id+'/'+uid]:null});if(a==='inspect'){let p=(await r.child('profiles/'+id).once('value')).val();if(!p)throw Error('Profile unavailable');let d=document.createElement('dialog');d.className='career-dialog3';d.innerHTML=`<h2>${esc(p.name)}</h2><p>${(p.roster||[]).map(o=>esc(base(o.id)?.name||'Unknown')+' · '+esc(o.mutation)).join('<br>')}</p><button>Close</button>`;document.body.append(d);d.querySelector('button').onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal();}if(a==='invite'){if(net4.room)throw Error('Leave the current match first');await r.child('profiles/'+uid).set(profile4());if(!net4.friends[id])throw Error('Friends only');await r.child('invites/'+id+'/'+uid).set({name:profile4().name,at:firebase.database.ServerValue.TIMESTAMP});net4.message='Challenge sent';}if(a==='reject')await r.child('invites/'+uid+'/'+id).remove();if(a==='join'){if(!net4.invites[id]||Date.now()-Number(net4.invites[id].at)>600000)throw Error('Invitation expired. Ask your friend to send another.');await createRoom4(id);await r.child('invites/'+uid+'/'+id).remove();}}
function random4(seed){let n=2166136261;for(const c of String(seed))n=Math.imul(n^c.charCodeAt(0),16777619);return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function options4(room,role){return samplePlays4(role==='offense'?offensePlays3:defensePlays3,random4(room.seed+':'+room.turn+':'+role))}
function newRoom4(uid,id,a,b,seed){return {members:{[uid]:true,[id]:true},a:uid,b:id,teams:{[uid]:a,[id]:b},seed,turn:0,offense:uid,down:1,yard:20,line:30,scoreA:0,scoreB:0,phase:'playing',created:Date.now()}}
// Matchmaking hotfix: server-guarded writes rather than a transaction that can abort
// on a cold Firebase local cache. Existing rules authorize only an unclaimed rival
// with the same queue timestamp, and require the claiming player to be queued.
async function createRoom4(id,guard=null){
  const uid=me4(),r=root4(),ctx=net4;
  if(uid===id||ctx.room)throw Error('Already in a match');
  const check=()=>{if(me4()!==uid||net4!==ctx||guard&&!guard())throw Error('Search cancelled or account changed')};
  check();
  const other=(await r.child('profiles/'+id).once('value')).val();
  check();
  const otherRoster=Object.values(other?.roster||{}),ownRoster=roster4();
  if(!other||otherRoster.length!==5||ownRoster.length!==5)throw Error('Both players need five athletes');
  const ref=r.child('rooms').push(),room=newRoom4(uid,id,profile4(),{...other,roster:otherRoster},ref.key);
  room.created=serverNow4();delete room.teams[uid].updated;delete room.teams[id].updated;
  let created=false,assigned=false;
  try{
    await ref.set(room);created=true;check();
    // Atomic assignment after the room is committed. Existing rules verify membership.
    await r.update({['assignments/'+uid]:{room:ref.key},['assignments/'+id]:{room:ref.key},['queue/'+uid]:null});assigned=true;
    if(net4!==ctx||me4()!==uid)return;
    ctx.queue=false;ctx.search=null;searchStatus4('MATCH STARTING','Rival found. Entering the match…');
    await joinRoom4(ref.key);
  }catch(e){
    if(created&&!assigned)await ref.update({phase:'abandoned',left:uid}).catch(()=>{});
    if(assigned){if(net4===ctx){ctx.queue=false;ctx.search=null;searchStatus4('MATCH STARTING','Match created. Reconnecting to the room…');}return;}
    throw e;
  }
}
async function registerQueue4(ctx,token,uid){
  const q=root4().child('queue/'+uid);
  await q.onDisconnect().remove();
  if(!activeSearch4(ctx,token,uid))return false;
  await q.set({at:firebase.database.ServerValue.TIMESTAMP});
  if(!activeSearch4(ctx,token,uid)){
    // Never remove a subsequent search's queue registration.
    if(net4===ctx&&!ctx.queue&&me4()===uid)await q.remove().catch(()=>{});
    return false;
  }
  return true;
}
async function queue4(){
  const ctx=net4,uid=me4(),r=root4();
  if(ctx.room)throw Error('Leave the current match first');
  if(ctx.queue||ctx.starting||ctx.busy)return;
  if(roster4().length!==5)throw Error('Equip five athletes first');
  if(ctx.connected===false)throw Error('Not connected to Firebase. Check your connection and try again.');
  ctx.starting=true;
  try{
    await r.child('profiles/'+uid).set(profile4());
    if(net4!==ctx||me4()!==uid||ctx.room)return;
    const token={};ctx.search=token;ctx.queue=true;ctx.queueAt=Date.now();
    searchStatus4('SEARCHING','Searching for an online rival…');refresh4();
    if(!await registerQueue4(ctx,token,uid))return;
    ctx.starting=false;await tryQueue4();
  }catch(e){if(net4===ctx){ctx.queue=false;ctx.search=null;await r.child('queue/'+uid).remove().catch(()=>{});searchStatus4('SEARCH FAILED','Could not join the queue: '+(e.code||e.message));}throw e;}
  finally{ctx.starting=false;refresh4()}
}
function queueOrder4(all,now){return Object.keys(all||{}).filter(k=>valid4(k)&&all[k]&&Number.isFinite(all[k].at)&&now-all[k].at<120000&&all[k].at<=now+30000&&!all[k].claimed).sort((a,b)=>all[a].at-all[b].at||(a<b?-1:a>b?1:0))}
async function releaseClaim4(r,id,uid,at){
  try{const current=(await r.child('queue/'+id).once('value')).val();if(current?.claimed===uid&&current.at===at)await r.child('queue/'+id).set({at});}catch(e){console.warn('Could not release rival claim',e)}
}
async function tryQueue4(){
  const ctx=net4,uid=me4(),token=ctx.search;
  if(!activeSearch4(ctx,token,uid)||!uid||ctx.busy||ctx.starting)return;
  if(ctx.connected===false){searchStatus4('RECONNECTING','Connection lost. Waiting to reconnect…');return}
  ctx.busy=true;const r=root4(),active=()=>activeSearch4(ctx,token,uid);
  let candidate=null,entry=null,claimed=false,success=false;
  try{
    // Read own assignment before trying to claim somebody else; this also recovers
    // a room if the assignment listener was interrupted or the join was delayed.
    const assignment=(await r.child('assignments/'+uid).once('value')).val();
    if(!active())return;
    if(valid4(assignment?.room)){await joinRoom4(assignment.room);if(!active())return;}
    if(Date.now()-ctx.queueAt>120000){ctx.queue=false;ctx.search=null;await r.child('queue/'+uid).remove();searchStatus4('SEARCH ENDED','No match connected within 2 minutes. Try again.');return}
    const all=(await r.child('queue').once('value')).val()||{};
    if(!active())return;
    const own=all[uid];
    if(!own){searchStatus4('RECONNECTING','Restoring your queue entry…');await registerQueue4(ctx,token,uid);return}
    if(own.claimed){
      // A disconnected creator's queue is removed by onDisconnect. Recover our
      // own entry without granting any broader cross-account write permission.
      const claimant=all[own.claimed];
      if(!claimant||serverNow4()-claimant.at>=120000){
        // Re-read assignment before clearing a stale claim.
        const pending=(await r.child('assignments/'+uid).once('value')).val();
        if(!active())return;
        if(valid4(pending?.room)){await joinRoom4(pending.room);return}
        await r.child('queue/'+uid).set({at:firebase.database.ServerValue.TIMESTAMP});
        searchStatus4('SEARCHING','Rival disconnected. Searching again…');return;
      }
      searchStatus4('RIVAL FOUND','Your rival is creating the match…');return;
    }
    const order=queueOrder4(all,serverNow4());
    // Oldest waiting player initiates the next pair. Late arrivals cannot jump
    // ahead merely because their random account ID sorts earlier.
    if(order.length<2||order[0]!==uid){if(ctx.stage!=='RETRYING')searchStatus4(order.length>=2?'PAIRING':'SEARCHING',order.length>=2?'Rival available. Waiting for pairing…':'Searching for an online rival…');return}
    candidate=order[1];entry=all[candidate];ctx.pairing=true;searchStatus4('RIVAL FOUND','Rival found. Reserving match…');refresh4();
    // This write is conditional on the CURRENT server data via existing rules.
    // Unlike the old transaction it cannot silently abort on an empty local cache.
    await r.child('queue/'+candidate).set({at:entry.at,claimed:uid});claimed=true;
    if(!active())return;
    searchStatus4('CONNECTING','Rival reserved. Creating the match…');
    await createRoom4(candidate,active);success=true;
  }catch(e){if(active()){const detail=[e?.code,e?.message].filter(Boolean).join(': ');searchStatus4('RETRYING','Match connection failed: '+(detail||'Unknown error')+'. Retrying…');console.warn('Matchmaking stage failed',e)}}
  finally{
    if(claimed&&!success&&candidate)await releaseClaim4(r,candidate,uid,entry.at);
    ctx.busy=false;ctx.pairing=false;if(net4===ctx)refresh4();
  }
}
setInterval(()=>{if(net4.queue&&me4()&&!running)tryQueue4()},1500);
setInterval(()=>{const el=document.querySelector('#matchElapsed4');if(el&&net4.queue)el.textContent=elapsed4()},1000);
let roomListener4=null;
async function joinRoom4(id){
  if(net4.room||running||!valid4(id))return;
  const uid=me4(),ctx=net4,r=root4(),ref=r.child('rooms/'+id);
  const initial=(await ref.once('value')).val();
  if(net4!==ctx||me4()!==uid||ctx.room||!initial?.members?.[uid])return;
  if(initial.phase==='finished'||initial.phase==='abandoned'){
    if(initial.phase==='finished')recordPvp4(id,initial);
    const current=(await r.child('assignments/'+uid).once('value')).val();
    if(current?.room===id)await r.child('assignments/'+uid).remove().catch(()=>{});return;
  }
  if(roomListener4)roomListener4[0].off('value',roomListener4[1]);
  ctx.room=id;ctx.state=initial;ctx.queue=false;ctx.search=null;ctx.message='';ctx.stage='';
  const callback=snap=>{if(net4!==ctx||ctx.room!==id||me4()!==uid)return;const v=snap.val();if(!v)return;ctx.state=v;if(v.phase==='finished')recordPvp4(id,v);refresh4()};
  ref.on('value',callback,err4);roomListener4=[ref,callback];ctx.refs.push(roomListener4);
  show('online');
  await Promise.allSettled([r.child('queue/'+uid).remove(),r.child('presence/'+uid).set({status:'in match',at:firebase.database.ServerValue.TIMESTAMP})]);
}
function resolveTurn4(room){const off=room.offense,def=off===room.a?room.b:room.a,op=room.picks?.[off],dp=room.picks?.[def];if(!op||!dp)return room;const rand=random4(room.seed+':result:'+room.turn),run=isRun3(op),roster=Object.values(room.teams[off].roster||{}),other=Object.values(room.teams[def].roster||{});function average(list,stat){let vals=list.filter(o=>base(o.id)).map(o=>stats(o)[stat]);return vals.reduce((a,b)=>a+b,0)/Math.max(1,vals.length)}let edge=(average(roster,run?'speed':'catching')-average(other,'tackling'))/100;let counter=run?(dp==='runstop'||dp==='blitz'):(dp==='prevent'&&['hail','deep'].includes(op)||dp==='man');let chance=Math.max(.2,Math.min(.95,(run?.91:op==='hail'?.48:op==='deep'?.68:.83)+edge-(counter?.17:0)));let success=rand()<chance,gain=success?Math.max(1,Math.round(({rush:7,outside:9,scramble:8,short:8,medium:14,deep:25,screen:9,action:17,hail:43}[op]||7)*(.5+rand())+edge*10)):0;gain=Math.min(gain,100-room.yard);let td=room.yard+gain>=100,turnover=!run&&!success&&rand()<.15;room.last={offense:off,op,dp,gain,td,turnover,start:room.yard,turn:room.turn};if(td){if(off===room.a)room.scoreA+=7;else room.scoreB+=7}room.yard+=gain;if(td||turnover||room.down===4&&room.yard<room.line){room.offense=def;room.yard=20;room.line=30;room.down=1}else if(room.yard>=room.line){room.down=1;room.line=Math.min(100,room.yard+10)}else room.down++;room.turn++;if(room.turn===8){room.offense=room.b;room.yard=20;room.line=30;room.down=1}delete room.picks;if(room.turn>=16)room.phase='finished';return room}
async function submit4(play,turn){const id=net4.room,uid=me4();if(!id||!uid)return;let ref=root4().child('rooms/'+id);await ref.transaction(room=>{if(!room||room.phase!=='playing'||!room.members?.[uid]||room.turn!==turn||room.picks?.[uid])return;let role=room.offense===uid?'offense':'defense';if(!options4(room,role).some(p=>p[0]===play))return;room.picks??={};room.picks[uid]=play;return resolveTurn4(room)});}
function recordPvp4(id,v){if(!accountReady||!v.members?.[me4()])return;s.pvp4??={wins:0,losses:0,draws:0,seen:{}};s.pvp4.seen??={};if(s.pvp4.seen[id])return;let own=v.a===me4()?v.scoreA:v.scoreB,other=v.a===me4()?v.scoreB:v.scoreA;s.pvp4[own===other?'draws':own>other?'wins':'losses']++;s.pvp4.seen[id]=true;save()}
async function leaveRoom4(){let uid=me4(),id=net4.room,r=root4();if(id){if(net4.state?.phase==='playing')await r.child('rooms/'+id).transaction(v=>v?.phase==='playing'?{...v,phase:'abandoned',left:uid}:undefined);if(roomListener4)roomListener4[0].off('value',roomListener4[1]);roomListener4=null;net4.room=null;net4.state=null;await r.child('assignments/'+uid).remove();await r.child('presence/'+uid).set({status:'lobby',at:firebase.database.ServerValue.TIMESTAMP});}net4.message='Returned to online lobby'}
function online4(){if(!onlineReady4()){shell4('ONLINE PVP','<p>Sign in to play with friends or find a rival.</p>');return}let v=net4.state,uid=me4();if(!v){root4().child('assignments/'+uid).once('value').then(snap=>{const id=snap.val()?.room;if(valid4(id)&&!net4.room&&!running)joinRoom4(id).catch(err4)}).catch(()=>{});shell4('ONLINE PVP',`<div class="socialhero4 matchhero5 ${net4.queue?'searching5':''}"><div class="matchart5" aria-hidden="true"><i></i><i></i><i></i><strong>${net4.queue?'◎':'VS'}</strong></div><small>VELOCITY / CROSS-PLATFORM</small><h2>${net4.queue?'SEARCHING FOR A RIVAL':'TAKE ON THE WORLD'}</h2><p>Unranked online alpha · no FDC, XP or ranked rewards.</p>${net4.queue?`<div class="matchstatus6"><div><strong id="matchStage4">${esc(net4.stage||'SEARCHING')}</strong><time id="matchElapsed4">${elapsed4()}</time></div><p id="matchStatus4" role="status" aria-live="polite">${esc(net4.message)}</p></div>`:net4.message?`<p class="matchstatus6" role="status">${esc(net4.message)}</p>`:''}<button class="primary" data-net4="${net4.queue?'cancel':'find'}" ${net4.pairing?'disabled':''}>${net4.queue?'Cancel matchmaking':'Find a match'}</button><button data-go="social">Challenge a friend</button></div><h3>INVITATIONS</h3>${Object.entries(net4.invites).map(([id,o])=>`<article class="socialrow4"><b>${esc(o.name||'Player')}</b><button data-net4="join" data-peer4="${esc(id)}">Accept</button><button data-net4="reject" data-peer4="${esc(id)}">Decline</button></article>`).join('')||'<p>No invitations.</p>'}`);return}let role=v.offense===uid?'offense':'defense',choices=options4(v,role),team=roster4(),rec=team.length===5?recommend4(choices,quickPlay3(team,role==='defense',v.down,(v.line-v.yard)*8,'zone'),(v.line-v.yard)*8,role==='defense'):choices[0][0];let last=v.last?`${esc(v.teams[v.last.offense]?.name)} · ${esc(v.last.op)} vs ${esc(v.last.dp)} · ${v.last.td?'TOUCHDOWN!':v.last.turnover?'INTERCEPTION!':v.last.gain+' yards'}`:'Kickoff';shell4(v.phase==='finished'?'FINAL SCORE':v.phase==='abandoned'?'MATCH ENDED':'LIVE ONLINE',`<div class="score4"><div>${esc(v.teams[v.a].name)}<strong>${v.scoreA}</strong></div><div class="versus5"><strong>VS</strong><small>PLAY ${Math.min(16,v.turn+1)} / 16</small></div><div>${esc(v.teams[v.b].name)}<strong>${v.scoreB}</strong></div></div><div class="onlinepitch4"><canvas id="onlineField4" width="800" height="400" aria-label="Online match field"></canvas><div class="onlinereplay4" hidden>LAST PLAY</div></div><p>${last}</p>${v.phase==='playing'?`<h3>${role.toUpperCase()} · DOWN ${v.down} & ${Math.max(1,v.line-v.yard)}</h3>${v.picks?.[uid]?'<p>Play locked. Waiting for opponent…</p>':`<div class="playbook181 playbook3">${choices.map(([k,n,d])=>`<button data-netplay4="${k}" data-turn4="${v.turn}" class="${s.quickPlays3&&k===rec?'recommended3':''}">${diagram181(k)}<b>${n}</b><small>${d}</small>${s.quickPlays3&&k===rec?'<em>QUICK PLAY</em>':''}</button>`).join('')}</div>`}`:'<p>No economy rewards or ranked progression were changed.</p>'}<button data-net4="leave">${v.phase==='playing'?'Leave match':'Return to lobby'}</button>`);paintOnline4(v)}
document.addEventListener('click',async e=>{let b=e.target.closest('[data-net4],[data-netplay4]');if(!b)return;b.disabled=true;try{if(b.dataset.netplay4)await submit4(b.dataset.netplay4,Number(b.dataset.turn4));else await action4(b.dataset.net4,b.dataset.peer4);refresh4()}catch(e){err4(e)}finally{b.disabled=false}});

// Shared visual replay; local rendering has no effect on the synchronized result.
function paintOnline4(v){const c=document.querySelector('#onlineField4');if(!c)return;const g=c.getContext('2d'),key=net4.room+':'+v.turn;const old=net4.visualKey;net4.visualKey=key;const last=v.last,animate=!!last&&old!==key&&!tdReduced184();const start=performance.now(),own=me4();const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));const sideColor=(id)=>{const value=v.teams[id]?.color;return /^#[0-9a-f]{6}$/i.test(value||'')?value:id===own?'#2563eb':'#e23e39'};function tick(now){if(!c.isConnected)return;let t=(now-start)/1000,f=animate?Math.min(1,t/1.6):1,playing=animate&&f<1,scene=playing?last.offense:v.offense,yard=playing?(last.start||20):v.yard,dir=scene===own?1:-1,los=dir===1?60+yard*6.8:740-yard*6.8;g.clearRect(0,0,800,400);g.fillStyle='#20583b';g.fillRect(0,0,800,400);for(let i=0;i<10;i++){g.fillStyle=i%2?'#fff0':'#fff1';g.fillRect(i*80,0,80,400);g.strokeStyle='#ffffff77';g.beginPath();g.moveTo(i*80,0);g.lineTo(i*80,400);g.stroke();g.font='bold 13px system-ui';g.fillStyle='#ffffffaa';g.textAlign='center';if(i)g.fillText(Math.min(i,10-i)*10,i*80,24)}g.fillStyle=fieldColor(sideColor(own));g.fillRect(0,0,55,400);g.fillStyle=fieldColor(sideColor(own===v.a?v.b:v.a));g.fillRect(745,0,55,400);const list=[];for(let id of [v.a,v.b]){let ownTeam=id===own,attack=id===scene,roster=Object.values(v.teams[id]?.roster||{}).slice(0,5);for(let j=0;j<roster.length;j++){const o=roster[j],p=base(o.id);if(!p)continue;let u=VField.uniform(o,j,ownTeam),travel=playing&&attack?(last.gain||0)*6.8*VField.smooth(f)*(j===1?1:.45):playing?Math.min(45,f*60):0;let X=clamp(los+(attack?-dir*22:dir*52)+(attack?dir:-dir)*travel,18,782),Y=70+j*65+(playing&&attack&&j===1?Math.sin(f*Math.PI)*22:0);list.push({...u,team:sideColor(id),X,Y,j,own:ownTeam,label:p.pos,name:p.name,rarity:p.rarity,facing:attack?dir:-dir,walk:playing?.9:0,stride:t*10+j,carrying:attack&&j===(playing?1:0)})}}VField.display(g,list,now/1000,tdReduced184());const badge=c.parentElement.querySelector('.onlinereplay4');if(badge)badge.hidden=!playing;if(!document.hidden)requestAnimationFrame(tick);else setTimeout(()=>requestAnimationFrame(tick),300)}requestAnimationFrame(tick)}
