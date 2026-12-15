const $=selector=>document.querySelector(selector)
const format=n=>n.toLocaleString('en-US')
const paths=[
'M3 10 12 3 21 10V21H14V14H10V21H3Z',
'M6 3 21 12 6 21Z',
'M14 14A6 6 0 1 0 10 10L2 18V22H6V19H9V17Z M16 8h.1',
'M4 20V14M11 20V5M18 20V10',
'M2 5H22V19H2ZM2 10H22',
'M10 2H14L15 5 18 4 21 7 20 10 23 11V14L20 15 21 18 18 21 15 20 14 22H10L9 20 6 21 3 18 4 15 1 14V11L4 10 3 7 6 4 9 5Z M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12'
]
document.querySelectorAll('nav>*').forEach((el,i)=>el.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg>'))
let state,days=[]
const dateLabel=d=>new Date(d).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
function draw(){
 if(!state)return
 days=state.days.slice(-Number($('select').value))
 const total=k=>format(days.reduce((n,d)=>n+d[k],0))
 $('#evaluations').textContent=total('evaluations')
 $('#requests').textContent=total('requests')
 const svg=$('#plot svg'),w=svg.clientWidth,h=svg.clientHeight
 if(!w||!h)return
 const peak=Math.max(4,...days.flatMap(d=>[d.requests,d.evaluations]))
 const unit=10**Math.floor(Math.log10(peak/4))
 const step=Math.max(1,Math.ceil(peak/4/unit)*unit)
 const left=step>100?55:32
 const x=i=>left+i*(w-left-26)/(days.length-1)
 const y=n=>h-27-n*(h-38)/(step*4)
 let html=''
 for(let i=0;i<=4;i++){
  const top=y(i*step)
  html+='<path stroke="#262626" d="M'+left+' '+top+'H'+w+'"/><text fill="#bbb" x="'+(left-8)+'" y="'+(top+4)+'" text-anchor="end">'+format(i*step)+'</text>'
 }
 const ticks=w<450?3:5
 for(let j=0;j<ticks;j++){
  const i=Math.floor(j*(days.length-1)/(ticks-1))
  html+='<text fill="#ccc" x="'+x(i)+'" y="'+(h-3)+'" text-anchor="middle">'+dateLabel(days[i].date)+'</text>'
 }
 const path=key=>days.map((d,i)=>(i?'L':'M')+x(i)+' '+y(d[key])).join('')
 const line=path('evaluations')
 html+='<defs><pattern id="dots" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".92" fill="#ff1047"/></pattern></defs>'
 html+='<path fill="url(#dots)" opacity=".68" d="'+line+'V'+y(0)+'H'+left+'Z"/>'
 html+='<path d="'+line+'" stroke="#ff1047" stroke-width="1.6"/><path d="'+path('requests')+'" stroke="#ece3d9" stroke-dasharray="2 4" stroke-width="1.2"/>'
 const focus=i=>'<path stroke="#777" stroke-dasharray="1 4" d="M'+x(i)+' 8V'+y(0)+'"/><circle cx="'+x(i)+'" cy="'+y(days[i].evaluations)+'" r="4" fill="#ff1047" stroke="white" stroke-width="1.8"/>'
 html+='<g id="focusday">'+focus(days.length-1)+'</g>'
 svg.innerHTML=html
 const tip=$('#tip')
 tip.hidden=true
 svg.onpointermove=e=>{
  const i=Math.min(days.length-1,Math.max(0,Math.round((e.clientX-svg.getBoundingClientRect().left-left)/(w-left-26)*(days.length-1))))
  $("#focusday").innerHTML=focus(i)
  const d=days[i]
  tip.hidden=false
  tip.textContent=dateLabel(d.date)+' UTC\n'+format(d.evaluations)+' evaluations\n'+format(d.requests)+' requests'
  tip.style.left=Math.max(0,Math.min(x(i),w-tip.offsetWidth))+'px'
 }
 svg.onpointerleave=()=>{tip.hidden=true;$("#focusday").innerHTML=focus(days.length-1)}
}
function render(data){
 state=data
 $('#username').textContent=data.name
 $('#avatar').textContent=data.name.slice(0,1).toUpperCase()
 $('#balance').textContent=format(data.balance)
 document.getElementById('balance').style.setProperty('--fit',Math.min(28,126/format(data.balance).length)+'cqw')
 $('#reserved').textContent=format(data.reserved)+' reserved'
 const body=$('tbody')
 body.replaceChildren()
 for(const row of data.recent){
  const tr=body.insertRow()
  tr.title=row.time+' UTC'
  for(const value of [row.time.slice(11,19),row.endpoint,row.source,row.status,row.latency+' ms',row.credits])tr.insertCell().textContent=value
 }
 if(!data.recent.length){
  const td=body.insertRow().insertCell()
  td.colSpan=6;td.className='empty';td.textContent='Your first API request will appear here.'
 }
 draw()
}
$('select').onchange=draw
new ResizeObserver(()=>{draw()}).observe($('#plot'))
const snippets=[
`curl "$PLUM_API_URL/v1/score" \\
  -H "Authorization: Bearer $PLUM_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"text":"The pacing is deliberate and effective."}'`,
`import os, requests
url = os.environ["PLUM_API_URL"] + "/v1/score"
headers = {"Authorization": "Bearer " + os.environ["PLUM_API_KEY"]}
response = requests.post(url, headers=headers, json={"text": "Only the kettle answered."}, timeout=30)
response.raise_for_status()
print(response.json()["score_100"])`,
`const { PLUM_API_URL, PLUM_API_KEY } = process.env;
const response = await fetch(PLUM_API_URL + "/v1/score", {
  method: "POST",
  headers: { Authorization: "Bearer " + PLUM_API_KEY, "Content-Type": "application/json" },
  body: JSON.stringify({ text: "Only the kettle answered." })
});
if (!response.ok) throw Error(await response.text());
console.log((await response.json()).score_100);`]
let snippet
const tabs=document.querySelectorAll('#langs button')
tabs.forEach((btn,i)=>btn.onclick=()=>{
 tabs.forEach(t=>t.setAttribute('aria-pressed',t===btn))
 snippet=snippets[i]
 $('pre').innerHTML=snippet.split('\n').map(line=>'<span>'+line.replace(/("[^"]*"|'[^']*')/g,'<em>$1</em>')+'</span>').join('')
})
tabs[0].click()
const icon=$('#copy').innerHTML
$('#copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(snippet);$('#copy').textContent='Copied'}
 catch{const field=document.createElement('textarea');field.value=snippet;document.body.append(field);field.select();$('#copy').textContent=document.execCommand('copy')?'Copied':'Select';field.remove()}
 setTimeout(()=>$('#copy').innerHTML=icon,1500)
}
const dialog=$('dialog')
const baseDays=structuredClone(window.PLUM_PREVIEW.days)
const meterUI=(()=>{
 const root=$('#meter'),find=s=>root.querySelector(s),range=find('select'),search=find('input')
 const fields={key_id:'API keys',source:'sources',endpoint:'endpoints',status:'statuses'}
 const metrics={evaluations:'Evaluations',requests:'Requests',credits:'Credits used'}
 let selectedDay='',metric='evaluations',page=0,seq=0,timer
 const filters={}
 const el=(parent,tag,text='')=>{const x=document.createElement(tag);x.textContent=text;parent.append(x);return x}
 const reload=()=>{page=0;loadUsage()}
 for(const [k,title] of Object.entries(fields)){
  const select=filters[k]=el(find('.ufilters'),'select')
  select.setAttribute('aria-label',title)
  select.onchange=reload
 }
 range.onchange=()=>{selectedDay='';reload()}
 find('.uread button').onclick=()=>{selectedDay='';reload()}
 search.oninput=()=>{clearTimeout(timer);timer=setTimeout(reload,250)}
 find('.ulog button').onclick=()=>{selectedDay='';search.value='';for(const f of Object.values(filters))f.value='';reload()}
 find('.upages button').onclick=()=>{page--;loadUsage()}
 find('.upages button:last-child').onclick=()=>{page++;loadUsage()}
 function sample(q){
  const options=[...window.demoRuns]
  for(const d of baseDays.slice(-q.days).reverse()){
   for(let i=0;i<d.requests;i++){
    const play=i%4===1,n=i?1:d.evaluations-d.requests+1
    options.push({id:'req_'+d.date.replaceAll('-','')+'_'+(8321-i*13),time:d.date+' '+String(18-i%18).padStart(2,'0')+':42:16',endpoint:n>1?'/v1/batch_score':i%3?'/v1/score':'/v1/analyze',source:play?'Playground':'API',key_id:play?null:i%3?'production':'training',status:200,latency:38+n*3+i*5,evaluations:n,credits:n,delta:-n})
   }
  }
  const rows=options.filter(r=>[...Object.keys(fields),'id'].every(k=>!q[k]||String(r[k])===q[k]))
  const daily={}
  for(const r of rows){
   const date=r.time.slice(0,10),d=daily[date]??={date,requests:0,evaluations:0,credits:0}
   d.requests++;d.evaluations+=r.evaluations;d.credits+=r.credits
  }
  return {daily:Object.values(daily),options,rows:rows.filter(r=>!q.date||r.time.startsWith(q.date)).slice(page*10,page*10+10)}
 }
 function plot(days){
  const totals=find('.umetrics'),bars=find('.ubars'),dates=find('.udates')
  const focusIndex=[...bars.children].indexOf(document.activeElement)
  for(const x of [totals,bars,dates])x.replaceChildren()
  for(const [k,label] of Object.entries(metrics)){
   const b=el(totals,'button',label)
   b.setAttribute('aria-pressed',k===metric)
   el(b,'strong',days.reduce((a,d)=>a+(d[k]||0),0).toLocaleString('en-US'))
   b.onclick=()=>{metric=k;plot(days)}
  }
  const peak=Math.max(1,...days.map(d=>d[metric]||0))
  const current=days.find(d=>d.date===selectedDay)||days.at(-1)
  const read=d=>{find('.uread code').textContent=dateLabel(d.date)+'  /  '+format(d[metric]||0)+' '+metrics[metric].toLowerCase()}
  read(current)
  find('.uread button').hidden=!selectedDay
  find('.ulogdate').textContent=selectedDay?dateLabel(selectedDay):''
  bars.onpointerleave=()=>read(current)
  bars.onfocusout=()=>read(current)
  days.forEach((d,i)=>{
   const b=el(bars,'button'),v=d[metric]||0
   b.setAttribute('aria-label',d.date+' · '+v+' '+metrics[metric].toLowerCase())
   b.setAttribute('aria-pressed',selectedDay===d.date)
   b.onpointerenter=b.onfocus=()=>read(d)
   b.onclick=()=>{selectedDay=selectedDay===d.date?'':d.date;reload()}
   b.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault()
     bars.children[i+(e.key==='ArrowLeft'?-1:1)]?.focus()
    }
   }
   el(b,'i').style.height=v?'max(3px, '+100*v/peak+'%)':'0'
  })
  bars.children[focusIndex]?.focus({preventScroll:true})
  for(let i=0;i<=4;i++)el(dates,'span',dateLabel(days[Math.round(i*(days.length-1)/4)].date))
 }
 return async()=>{
  const token=++seq,q={date:selectedDay,days:range.value,id:search.value.trim(),page}
  for(const k in filters)q[k]=filters[k].value
  const status=find('.upages span'),body=find('tbody')
  status.textContent='Loading…'
  try{
   const data=window.PLUM_PREVIEW?sample(q):await fetch('/api/usage?'+new URLSearchParams(q)).then(r=>{if(!r.ok)throw Error();return r.json()})
   if(token!==seq)return
   const {options,daily,rows}=data
   const keys=new Map(options.map(o=>[o.key_id,o.keyName?o.keyName+' · '+o.key_id.slice(-5):o.key_id]))
   for(const [k,f] of Object.entries(filters)){
    f.replaceChildren(new Option('All '+fields[k],''))
    for(const v of new Set(options.map(o=>o[k]).filter(Boolean)))f.add(new Option(k==='key_id'?keys.get(v):v,v))
    if(q[k]&&![...f.options].some(o=>o.value===q[k]))f.add(new Option(q[k],q[k]))
    f.value=q[k]
   }
   const end=window.PLUM_PREVIEW?Date.parse(window.PLUM_PREVIEW.days.at(-1).date):Date.now()
   const dates=Array.from({length:+q.days},(_,i)=>{
    const date=new Date(end-(q.days-i-1)*86400000).toISOString().slice(0,10)
    return daily.find(d=>d.date===date)||{date}
   })
   find('small').textContent=(window.PLUM_PREVIEW?'Sample data · ':'')+'UTC'
   plot(dates)
   body.replaceChildren()
   for(const r of rows){
    const tr=body.insertRow()
    const b=el(tr.insertCell(),'button',r.time.slice(5))
    for(const v of [r.endpoint,r.source,r.status,r.latency==null?'—':r.latency+' ms',r.evaluations,r.credits])tr.insertCell().textContent=v
    tr.onclick=()=>{
     $('dialog h2').textContent='Request details'
     const p=$('#panel');p.replaceChildren()
     for(const [label,v] of Object.entries({'Request ID':r.id,'Time (UTC)':r.time,Model:r.endpoint.endsWith('/analyze')?'plum-1 trajectory':'plum-1','API key':keys.get(r.key_id)||'—',Endpoint:r.endpoint,Status:r.status,Credits:r.credits,'Ledger delta':r.delta??'No matching entry'})){
      const line=el(p,'p');el(line,'span',label+'  ·  ').className='muted';el(line,'code',v)
     }
     dialog.showModal()
    }
    b.setAttribute('aria-label','Request details '+r.id)
   }
   const total=daily.filter(d=>!q.date||d.date===q.date).reduce((a,d)=>a+d.requests,0)
   status.textContent=total?(page*10+1)+'–'+(page*10+rows.length)+' of '+total:'No matching requests'
   find('.upages button').disabled=!page
   find('.upages button:last-child').disabled=(page+1)*10>=total
  }catch{if(token===seq){body.replaceChildren();status.textContent='Unable to load usage. Reset to retry.'}}
 }
})()
function loadUsage(){return meterUI()}
$('#close').onclick=()=>dialog.close()
document.querySelectorAll('[data-panel]').forEach(btn=>btn.onclick=()=>{
 const name=btn.dataset.panel
 if(name==='Usage'){location.hash='usage';return}
 if(name==='API Keys'){location.hash='keys';return}
 if(name==='Create API key'){openKey();return}
 if(name==='Playground'){location.hash='playground';return}
 if(name==='Settings')location.hash='settings'
 if(name==='Billing')billing()
})
if(window.PLUM_PREVIEW) render(window.PLUM_PREVIEW)
else fetch('/api/overview').then(r=>{
 if(r.status===401)location.replace('/login')
 if(!r.ok)throw Error()
 return r.json()
 }).then(data=>{render(data);showProfile();if(bill.open)billing()}).catch(()=>{const el=$('[role=alert]');el.hidden=false;el.textContent='Unable to load usage. Reload to retry.'})

const box=$('#keybox'), confirmKey=$('#kconfirm'), cancelKey=$('#kcancel')
const previewKeys=!!window.PLUM_PREVIEW
if(previewKeys) $(".keycheck p").textContent='Use a live API key for this check. Demo keys cannot authenticate.'
let keyItems=['production','training','local-test'].map((name,i)=>({
 id:String(i),name,mask:['plm_sk_4f9c2d••••••••e3b1','plm_sk_6a2cbb••••••••7c94','plm_sk_b8f79a••••••••a6d0'][i],
 created:Date.UTC(2026,10,24-i*6),lastUsed:i===2?null:Date.UTC(2026,11,14-i)
}))
if(!previewKeys)keyItems=[]
let revision=0, pending=false
const keyDate=n=>n?new Date(n).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}):'Never'
async function keyRequest(method='GET',item){
 const response=await fetch('/api/keys'+(method==='DELETE'?'/'+encodeURIComponent(item.id):''),{
  method,headers:{'Content-Type':'application/json'},body:method==='POST'?JSON.stringify({name:item}):undefined
 })
 if(!response.ok)throw Error(response.status===401?'Session expired. Sign in again.':'Unable to update keys. Refresh the page and try again.')
 if(method!=='DELETE')return response.json()
}
async function loadKeys(){
 const version=++revision
 try{
  const data=previewKeys?keyItems:await keyRequest()
  if(version!==revision)return
  keyItems=data
  renderKeys()
 }catch(e){$('#keynotice').textContent=e.message}
}
let activeKey
function renderKeys(){
 const list=$('#keylist')
 list.replaceChildren()
 $('#keycount').textContent=keyItems.length+' active key'+(keyItems.length===1?'':'s')
 $('#keynotice').textContent=previewKeys?'Demo keys · Changes reset on reload':'Dates in UTC'
 $('#nokeys').hidden=!!keyItems.length
 $('#keywork').hidden=!keyItems.length
 function inspect(item){
  activeKey=item.id
  for(const button of list.children)button.setAttribute('aria-pressed',button.dataset.id===item.id)
  $('#keyname').textContent=item.name
  $('#keymask').textContent=item.mask
  $('#kcreated').textContent=keyDate(item.created)
  $('#kused').textContent=keyDate(item.lastUsed)
  $('#krevoke').onclick=()=>keyDialog('Revoke key',item)
 }
 keyItems.forEach((item,i)=>{
  const b=document.createElement('button')
  b.dataset.id=item.id
  for(const [tag,text] of [['small',String(i+1).padStart(2,'0')],['span',item.name],['code','•••• '+item.mask.slice(-4)]]){
   const el=document.createElement(tag)
   el.textContent=text
   b.append(el)
  }
  b.onclick=()=>inspect(item)
  list.append(b)
 })
 if(keyItems.length)inspect(keyItems.find(k=>k.id===activeKey)||keyItems[0])
}
$('#copycheck').onclick=async e=>{
 const b=e.currentTarget
 try{await navigator.clipboard.writeText($('#checkcmd').textContent);b.textContent='Copied ✓'}
 catch{getSelection().selectAllChildren($('#checkcmd'));b.textContent='Select & copy'}
 setTimeout(()=>b.textContent='Copy cURL',1600)
}
function openKey(){keyDialog('Create API key')}
function keyDialog(title,item,secret){
 const body=$('#keybody')
 const create=!item, revoke=title==='Revoke key'
 body.replaceChildren()
 $('#ktitle').textContent=title
 $('#kerror').textContent=''
 confirmKey.classList.toggle('danger',revoke)
 confirmKey.textContent=create?'Create key':revoke?'Revoke key':secret?'Copy key':'Done'
 cancelKey.hidden=!create&&!revoke&&!secret
 cancelKey.textContent=secret?'Done':'Cancel'
 function add(tag,text){
  const node=document.createElement(tag)
  node.textContent=text
  body.append(node)
  return node
 }
 let input
 if(create){
  const label=add('label','Key name')
  input=document.createElement('input')
  input.placeholder='production'
  input.required=true; input.maxLength=60;input.autocomplete='off'
  label.append(input)
  add('p',previewKeys?'Preview only. This key cannot access the API.':'Keep this key on your server. It belongs to your account.')
 }else if(secret){
  add('p','Save this key now. You won’t be able to view it again.')
  input=add('textarea','')
  input.readOnly=true;input.rows=3;input.value=secret
  input.setAttribute('aria-label','New API key')
  input.onclick=()=>input.select()
  if(previewKeys)add('p','Preview only · This key cannot authenticate.')
 }else{
  add('h3',item.name)
  add('code',item.mask)
  add('p',revoke?'This key will stop working immediately. You cannot undo this action.':'Created '+keyDate(item.created)+' · Last used '+keyDate(item.lastUsed))
 }
 if(!box.open)box.showModal()
 ;(input||cancelKey.hidden&&confirmKey||cancelKey).focus()
 $('#keyform').onsubmit=async e=>{
  e.preventDefault()
  if(pending)return
  if(secret){
   try{await navigator.clipboard.writeText(input.value);confirmKey.textContent='Copied ✓'}
   catch{input.focus();input.select();confirmKey.textContent='Copy selected text'}
   return
  }
  if(!create&&!revoke)return box.close()
  const name=input?.value.trim()
  if(create&&!name){$('#kerror').textContent='Enter a key name.';return}
  pending=true
  confirmKey.disabled=cancelKey.disabled=$('#kx').disabled=true
  try{
   if(create){
    let data
    if(previewKeys){
     const key='demo_'+crypto.randomUUID()
     data={key,item:{id:crypto.randomUUID(),mask:key.slice(0,12)+'••••••••'+key.slice(-4),name,created:Date.now()}}
    }else data=await keyRequest('POST',name)
    revision++
    activeKey=data.item.id;keyItems.unshift(data.item)
    renderKeys()
    keyDialog('API key created',data.item,data.key)
   }else{
    if(!previewKeys)await keyRequest('DELETE',item)
    revision++
    keyItems=keyItems.filter(k=>k.id!==item.id)
    renderKeys()
    box.close()
   }
  }catch(error){$('#kerror').textContent=error.message}
  finally{pending=false;confirmKey.disabled=cancelKey.disabled=$('#kx').disabled=false}
 }
}
box.oncancel=e=>{if(pending)e.preventDefault()}
cancelKey.onclick=$('#kx').onclick=()=>box.close()
box.onclose=()=>{
 $('#keybody').replaceChildren()
 $('#keyform').onsubmit=null
}
window.addEventListener('pagehide',()=>{if(box.open)box.close()})

// Playground preview. No text leaves the browser or consumes credits.
;(()=>{
 const studio=$('#studio'),draft=$('#draft'),lines=$('#lines'),viz=$('#viz')
 const modes=[...document.querySelectorAll('#modes button')]
 const sample='The last train left at six.\nI stayed on the platform.\nSnow filled the space between the rails.\nYour scarf was still warm.\nI took the long way home.'
 const defaults=[sample,'The room was empty.\nOnly the kettle answered.\nSteam rose from the second cup.',sample]
 const texts=[...defaults]
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const num=i=>String(i+1).padStart(2,'0')
 let mode=2,result=null,units=[],selected=0,task=0,raw=false
 const split=text=>text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
 function parse(){
  const text=draft.value.trim()
  if(!text)return []
  if(mode===0)return [text]
  const parts=split(text)
  if(mode===1||parts.length>=3)return parts
  const sentences=text.replaceAll('\n',' ').split(/(?<=[.!?。！？])\s+/)
  return sentences.length>1?sentences:parts
 }
 function validate(){
  const n=mode===1?split(draft.value).length:Number(!!draft.value.trim())
  const err=n>64?'Maximum 64 texts':(mode===1?split(draft.value):[draft.value]).some(t=>[...t].length>20000)?'Maximum 20,000 characters per text':''
  $('#run').disabled=!n||!!err
  $('#cost').textContent=err||n+' credit'+(n===1?'':'s')
  $('#status').textContent='UI demo · No credits used'
  texts[mode]=draft.value
 }
 function edit(focus=true){
  task++
  studio.classList.remove('busy')
  result=null
  draft.hidden=false;draft.readOnly=false;lines.hidden=true
  $('#edit').hidden=true
  $('#current').textContent=$('#prediction').textContent='—'
  $('#run').textContent='Run ↵'
  $('#json').disabled=true
  showRaw(false)
  viz.textContent=mode===1?'One text per line · Up to 64 texts':'Run to preview sample scores.'
  validate()
  if(focus)draft.focus()
 }
 function setMode(i){
  mode=i
  modes.forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j))
  $('#model').textContent=mode===2?'plum-1 trajectory':'plum-1'
  $('#forecast').hidden=mode!==2
  $('#key').hidden=mode!==2
  $('#title').textContent=['Score','Batch results','Trajectory'][mode]
  draft.value=texts[i]
  edit(false)
 }
 const decimal=n=>n.toFixed(1)
 function select(i,follow=false){
  selected=i
  const p=result.trajectory?.[i]
  $('#current').textContent=decimal(p?.cumulative_score??result.results?.[i].score_100??result.score_100)
  if(p)$('#prediction').textContent=decimal(p.predicted_final_score)
  for(const el of lines.children)el.classList.toggle('active',el===lines.children[i])
  if(follow){
   const el=lines.children[i]
   const delta=el.getBoundingClientRect().top-lines.getBoundingClientRect().top
   if(delta<0||delta+el.offsetHeight>lines.clientHeight)lines.scrollTop+=delta
  }
  viz.querySelectorAll('circle').forEach((el,j)=>{
   el.setAttribute('stroke',j===i?'#fff4de':'none')
   el.setAttribute('r',j===i?6:3.7)
  })
 }
 function chart(animate){
  if(!result||raw||studio.hidden)return
  viz.replaceChildren()
  if(mode!==2){
   const values=result.results||[result]
   values.forEach(({score_100:n},i)=>{
    const bar=document.createElement('button')
    bar.className='bar'
    bar.innerHTML=num(i)+'<i><b style="width:'+n+'%;animation-delay:'+Math.min(i*50,600)+'ms"></b></i>'+decimal(n)
    bar.onclick=bar.onpointerenter=()=>select(i,true)
    viz.append(bar)
   })
   return
  }
  viz.innerHTML='<svg aria-label="Cumulative score and final forecast"></svg>'
  const svg=viz.firstChild,w=svg.clientWidth,h=svg.clientHeight
  const points=result.trajectory,n=points.length
  const values=points.flatMap(p=>[p.cumulative_score,p.predicted_final_score])
  const lo=Math.max(0,Math.floor((Math.min(...values)-4)/5)*5)
  const step=Math.max(5,Math.ceil((Math.max(...values)+4-lo)/25)*5)
  const x=i=>40+(w-62)*(i+.5)/n
  const y=v=>h-31-(v-lo)*(h-44)/(step*5)
  let markup=''
  for(let i=0;i<=5;i++){
   const v=lo+i*step
   markup+='<path stroke="#333" stroke-width="1" d="M36 '+y(v)+'H'+w+'"/><text x="1" y="'+(y(v)+4)+'">'+v+'</text>'
  }
  const coords=key=>points.map((p,i)=>x(i)+','+y(p[key])).join(' ')
  markup+='<polyline points="'+coords('predicted_final_score')+'" stroke="#c7c2be" stroke-dasharray="1 6" stroke-width="1.6"/><polyline class="'+(animate?'trace':'')+'" pathLength="1" points="'+coords('cumulative_score')+'" stroke="#ff1546" stroke-width="2"/>'
  points.forEach((p,i)=>{
   if(i%Math.ceil(n*40/w)===0)markup+='<text text-anchor="middle" x="'+x(i)+'" y="'+(h-5)+'">'+num(i)+'</text>'
   markup+='<circle cx="'+x(i)+'" cy="'+y(p.cumulative_score)+'" fill="#ff1749" stroke-width="3"/>'
   if(n===1)markup+='<rect x="'+(x(i)-3)+'" y="'+(y(p.predicted_final_score)-3)+'" width="6" height="6" fill="white"/>'
  })
  svg.innerHTML=markup
  svg.onpointermove=svg.onclick=e=>select(Math.max(0,Math.min(n-1,Math.floor((e.clientX-svg.getBoundingClientRect().left-40)*n/(w-62)))),true)
  select(selected)
 }
 function showRaw(show){
  raw=show
  $('#raw').hidden=!show;viz.hidden=show
  $('#json').setAttribute('aria-pressed',show)
  if(show)$('#raw pre').textContent=JSON.stringify(result,null,2)
  else chart(false)
 }
 function mockScore(text){
  let hash=17
  for(const ch of text)hash=(Math.imul(hash,31)+ch.codePointAt(0))>>>0
  return 50+(hash%450)/10
 }
 function preview(){
  const points=units.map((text,i)=>{
   const demo=draft.value===sample
   return {index:i+1,cumulative_score:demo?[70.8,74.1,78.4,80.2,82.1][i]:mockScore(text),
    predicted_final_score:demo?[75.2,76.4,82.6,83.3,84.5][i]:mockScore(text+' forecast')}
  })
  if(mode===0)return {score_100:mockScore(draft.value)}
  if(mode===1)return {results:points.map(p=>({score_100:p.cumulative_score}))}
  return {overall_score:points.at(-1).cumulative_score,predicted_final_score:points.at(-1).predicted_final_score,trajectory:points}
 }
 async function run(auto=false){
  if(studio.classList.contains('busy'))return edit()
  if($('#run').disabled)return
  const ticket=++task
  units=parse().slice(0,mode===2?48:64)
  draft.hidden=false;draft.readOnly=true;lines.hidden=true
  studio.classList.add('busy')
  $('#run').textContent='Cancel'
  $('#status').textContent='Previewing · '+$('#model').textContent
  $('#json').disabled=true
  result=null;showRaw(false);viz.replaceChildren()
  $('#current').textContent=$('#prediction').textContent='—'
  await new Promise(resolve=>setTimeout(resolve,(reduce.matches||document.body.classList.contains('still'))?0:620))
  if(ticket!==task)return
  result=preview()
  if(auto!==true){
   const data=window.PLUM_PREVIEW,d=data.days.at(-1),n=mode===1?units.length:1
   const r={id:'req_demo_'+(demoRuns.length+1),time:d.date+' '+new Date().toISOString().slice(11,19),endpoint:'/v1/'+['score','batch_score','analyze'][mode],source:'Playground',status:200,latency:620,evaluations:n,credits:0,delta:0}
   demoRuns.unshift(r);d.requests++;d.evaluations+=n
   data.recent=[r,...data.recent].slice(0,8)
   render(data)
  }
  selected=units.length-1
  lines.replaceChildren()
  units.forEach((text,i)=>{
   const line=document.createElement('button')
   line.className='line'
   const number=document.createElement('small')
   number.textContent=num(i)
   line.append(number,document.createTextNode(text))
   line.onclick=line.onfocus=line.onpointerenter=()=>{task++;select(i)}
   lines.append(line)
  })
  lines.hidden=false;draft.hidden=true
  studio.classList.remove('busy')
  $('#run').textContent='Replay ↵'
  $('#status').textContent='Sample scores · No credits used'+(mode===2&&parse().length>48?' · First 48 units':'')
  $('#edit').hidden=false
  $('#json').disabled=false
  chart(true)
  const start=performance.now()
  function tick(now){
   if(ticket!==task)return
   const progress=(reduce.matches||document.body.classList.contains('still'))?1:Math.min(1,(now-start)/1000)
   select(Math.round(progress*(units.length-1)),true)
   if(progress<1)requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
 }
 modes.forEach((btn,i)=>btn.onclick=()=>setMode(i))
 $('#run').onclick=run
 $('#edit').onclick=()=>edit()
 $('#example').onclick=()=>{draft.value=defaults[mode];edit()}
 $('#clear').onclick=()=>{draft.value='';edit()}
 draft.oninput=validate
 draft.onkeydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key==='Enter'){e.preventDefault();run()}}
 $('#json').onclick=()=>showRaw(!raw)
 $('#copyResult').onclick=async()=>{
  try{await navigator.clipboard.writeText($('#raw pre').textContent);$('#copyResult').textContent='Copied'}
  catch{const r=document.createRange();r.selectNodeContents($('#raw pre'));getSelection().removeAllRanges();getSelection().addRange(r);$('#copyResult').textContent='Selected'}
  setTimeout(()=>$('#copyResult').textContent='Copy',1200)
 }
 window.addEventListener('resize',()=>chart(false))
 let opened=false
 function route(){
  const play=location.hash==='#playground'||(!location.hash&&(window.OPEN_PLAY||location.pathname==='/dashboard/playground'))
  const keys=location.hash==='#keys'||(!location.hash&&(window.OPEN_KEYS||location.pathname==='/dashboard/keys'))
  const meter=location.hash==='#usage'||(!location.hash&&(window.OPEN_USAGE||location.pathname==='/dashboard/usage'))
  $("#meter").hidden=!meter
  $("nav [data-panel=Usage]").classList.toggle("selected",!!meter)
  if(meter){loadUsage(); const nav=$("nav"); nav.scrollLeft=nav.scrollWidth>nav.clientWidth?$("nav [data-panel=Usage]").offsetLeft-nav.clientWidth/2:0}
  $('#keys').hidden=!keys
  $('nav [data-panel="API Keys"]').classList.toggle('selected',!!keys)
  if(keys) loadKeys()
  studio.hidden=!play
  $('#overview').hidden=!!(play||keys||meter)
  $('nav a').classList.toggle('selected',!play&&!keys&&!meter)
  $('nav button').classList.toggle('selected',!!play)
  document.title=(meter?'Usage':keys?'API Keys':play?'Playground':'Overview')+' · Plum'
  if(play&&!opened){opened=true;setMode(2);run(true)}
  else if(play)chart(false)
  else if(state)draw()
  window.scrollTo(0,0)
 }
 addEventListener('hashchange',route)
 route()
})()

const guest=!!window.PLUM_PREVIEW
const packs=[[100000,3],[1000000,19],[10000000,99],[100000000,499]]
let prefs={},orders=[],pack=Math.max(0,packs.findIndex(p=>p[0]===Number(new URLSearchParams(location.search).get('credits'))))
try{
 prefs=JSON.parse(localStorage.getItem('plum.ui.v1')||'{}')
 if(guest){
  orders=JSON.parse(sessionStorage.getItem('plum.orders')||'[]')
  state.name=sessionStorage.getItem('plum.name')||state.name
  state.balance+=orders.reduce((n,o)=>n+packs[o.pack][0],0)
  render(state)
 }
}catch{}
function applyPrefs(){
 const range=String(prefs.days||30)
 $('#period').value=$('#meter header select').value=$('#overview select').value=range
 $('#language').selectedIndex=prefs.lang||0
 tabs[prefs.lang||0]?.click()
 $('#motion').checked=!!prefs.motion
 document.body.classList.toggle('still',!!prefs.motion)
 draw()
}
applyPrefs()
if(location.hash==='#usage')loadUsage()
function showProfile(){
 if(!state)return
 $('#nickname').value=$('#display').textContent=state.name
 $('#identity').textContent=guest?'Demo workspace':state.email
 $('#sessiontype').textContent=guest?'Guest session':'Signed in'
 $('#sessionhelp').textContent=guest?'Exiting clears your demo profile and top-ups.':'Sign out of Plum on this device.'
 $('#leave').textContent=guest?'Exit demo':'Sign out'
}
$('#saveprefs').onclick=async()=>{
 const name=$('#nickname').value.trim(),message=$('#saved')
 if(!state||!name){message.textContent='Enter a display name.';$('#nickname').focus();return}
 const save=$('#saveprefs')
 save.disabled=true
 try{
  if(guest)sessionStorage.setItem('plum.name',name)
  else if(name!==state.name){
   const r=await fetch('/api/auth/update-user',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name})})
   if(!r.ok)throw Error()
  }
  prefs={days:$('#period').value,lang:$('#language').selectedIndex,motion:$('#motion').checked}
  localStorage.setItem('plum.ui.v1',JSON.stringify(prefs))
  state.name=name;render(state);showProfile();applyPrefs()
  message.textContent='Changes saved'
  save.textContent='Saved ✓'
  setTimeout(()=>{save.textContent='Save changes';message.textContent=''},2100)
 }catch{message.textContent='Could not save changes. Check your session and browser storage.'}
 finally{save.disabled=false}
}
$('#leave').onclick=()=>{
 $('dialog h2').textContent=guest?'Exit demo?':'Sign out?'
 $('#panel').innerHTML='<p></p><div class="kactions"><button>Cancel</button><button class="primary"></button></div>'
 $('#panel p').textContent=$('#sessionhelp').textContent
 $('#panel button').onclick=()=>dialog.close()
 const go=$('#panel .primary')
 go.textContent=$('#leave').textContent
 go.onclick=async()=>{
  try{
   if(guest){
    for(const k of ['plum.demo','plum.name','plum.orders'])sessionStorage.removeItem(k)
   }else if(!(await fetch('/api/auth/sign-out',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).ok)throw Error()
   location.replace(guest?'./':'/')
  }catch{$('#panel p').textContent='Unable to sign out. Please try again.'}
 }
 dialog.showModal()
}
const bill=$('#bill')
$('#bclose').onclick=()=>bill.close()
bill.onclose=()=>{if(location.hash==='#billing')history.replaceState(null,'',location.pathname+'#overview')}
function billing(view='packs',order){
 if(!bill.open)bill.showModal()
 const body=$('#bcontent')
 body.replaceChildren()
 const add=(parent,tag,label,cls,click)=>{
  const n=document.createElement(tag);n.textContent=label;n.className=cls||''
  if(click)n.onclick=click
  parent.append(n);return n
 }
 if(!state){add(body,'p','Loading balance…');return}
 const [amount,price]=packs[order?.pack??pack]
 const total=state.balance
 const receipt=view==='receipt',review=view==='review'
 $('#billtitle').textContent=receipt?'Demo receipt':review?'Review top-up':'Billing'
 const top=add(body,'div','','btop')
 add(top,'span',receipt?'Credits added':review?'Balance after top-up':'Available credits','muted')
 add(top,'strong',format(receipt?amount:total+(review?amount:0)))
 const art=add(top,'div','','bprint')
 art.setAttribute('aria-hidden','true')
 for(let i=0;i<52;i++){
  const tick=add(art,'i','')
  tick.style.height='100%'
  tick.style.opacity=.3+.7*Math.abs(Math.sin(i*3.91))
 }
 if(!receipt&&!review){
  const bar=add(body,'div','','btabs')
  for(const [id,label] of [['packs','Add credits'],['history','History']]){
   add(bar,'button',label,'',()=>billing(id)).setAttribute('aria-pressed',view===id)
  }
 }
 if(view==='history'){
  if(!guest){add(body,'p','Checkout is not connected yet.','muted');return}
  for(const o of orders){
   const [n,c]=packs[o.pack]
   const r=add(body,'button','','bline',()=>billing('receipt',o))
   add(r,'span',new Date(o.time).toLocaleDateString('en-US')+' · Demo')
   add(r,'span','+'+format(n));add(r,'span','$'+c+' ↗')
  }
  for(const [label,value] of [['Sample usage','−784'],['Welcome credits','+5,000']]){
   const row=add(body,'div','','bline');add(row,'span',label);add(row,'span',value)
  }
  return
 }
 if(view==='packs'){
  const list=add(body,'div','','packlist')
  packs.forEach(([n,c],i)=>{
   const row=add(list,'button','','bline',()=>{pack=i;choose()})
   add(row,'span',format(n)+' credits')
   add(row,'small','$'+(c*1000000/n).toFixed(2)+' / 1M')
   add(row,'strong','$'+c)
  })
  const foot=add(body,'div','','bfoot')
  add(foot,'span',guest?'Demo only · No charge':'Checkout unavailable','muted')
  const next=add(foot,'button','','primary',()=>billing('review'))
  next.disabled=!guest
  function choose(){
   Array.from(list.children).forEach((r,i)=>r.setAttribute('aria-pressed',pack===i))
   next.textContent='Review · $'+packs[pack][1]+' →'
  }
  choose();return
 }
 const details=receipt?[['Reference',order.id],['Date',new Date(order.time).toLocaleString('en-US')],['Pack price','$'+price+' USD'],['Charged','$0.00']]:[['Current balance',format(total)],['Credits to add','+'+format(amount)],['Pack price','$'+price+' USD']]
 for(const [label,v] of details){
  const row=add(body,'div','','bline')
  add(row,'span',label,'muted');add(row,'span',v)
 }
 add(body,'p','Simulation only. No payment will be taken.','muted')
 const foot=add(body,'div','','bfoot')
 add(foot,'button',receipt?'View history':'← Back','',()=>billing(receipt?'history':'packs'))
 add(foot,'button',receipt?'Done':'Confirm demo top-up','primary',()=>{
  if(receipt)return bill.close()
  if(!guest||!foot.isConnected)return
  const o={pack,time:Date.now(),id:'DEMO-'+String(orders.length+1).padStart(4,'0')}
  try{sessionStorage.setItem('plum.orders',JSON.stringify([o,...orders]))}
  catch{add(body,'p','Enable session storage to continue.');return}
  orders.unshift(o);state.balance+=amount;render(state);billing('receipt',o)
 })
}
function accountRoute(){
 const settings=location.hash==='#settings'
 $('#prefs').hidden=!settings
 if(!settings && location.hash==='#overview')$('nav').scrollLeft=0
 $('nav [data-panel=Settings]').classList.toggle('selected',settings)
 if(settings){
  $('#overview').hidden=true
  $('nav a').classList.remove('selected')
  document.title='Settings · Plum'
  showProfile()
  $('nav [data-panel=Settings]').scrollIntoView({block:'nearest',inline:'nearest'})
 }
 if(location.hash==='#billing')billing()
 else if(bill.open)bill.close()
}
addEventListener('hashchange',accountRoute)
accountRoute()
