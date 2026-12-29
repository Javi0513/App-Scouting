const KEY='scouting-demo-v1';
let db;
try{db=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!db||!db.players)db=seedData();
if(db.club.color==='#1f4fb8')db.club.color='#99eb06';
let offline=!navigator.onLine;
const ui={q:'',mod:'',status:'',formation:'f11',slot:null,cmp:[1,2]};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){toast(L('No se ha podido guardar en este navegador','Could not save in this browser'))}};
const $=s=>document.querySelector(s);
const L=(es,en)=>db.lang==='en'?en:es;
const T=a=>a[db.lang==='en'?1:0];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STATUS={seguir:['Seguir','Monitor'],interesa:['Interesa','Interesting'],fichar:['Fichar','Sign'],descartado:['Descartado','Rejected']};
const YEAR=new Date().getFullYear();
const isMinor=p=>YEAR-p.born<18;
const player=id=>db.players.find(p=>p.id===+id);
const reportsOf=id=>db.reports.filter(r=>r.player===+id).sort((a,b)=>b.date.localeCompare(a.date));
const attrs=p=>p.pos==='POR'?ATTR.gk:ATTR.field[p.mod];
const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const profile=p=>{const r=reportsOf(p.id);return r.length?attrs(p).map((_,i)=>avg(r.map(x=>x.values[i]))):null};
const score=p=>{const v=profile(p);return v?avg(v):null};
const fmt=n=>n==null?'–':n.toLocaleString(db.lang,{maximumFractionDigits:1,minimumFractionDigits:1});
const day=d=>new Date(d+'T12:00').toLocaleDateString(db.lang,{weekday:'short',day:'numeric',month:'short'});
const tag=s=>`<span class="tag s-${esc(s)}">${esc(T(STATUS[s]||STATUS.seguir))}</span>`;
const opts=(o,sel,all)=>(all?`<option value="">${esc(all)}</option>`:'')+Object.entries(o).map(([k,v])=>`<option value="${k}"${k===sel?' selected':''}>${esc(Array.isArray(v)?T(v):v)}</option>`).join('');
let tt;function toast(m){$('#toast').textContent=m;clearTimeout(tt);tt=setTimeout(()=>$('#toast').textContent='',3500)}

const playerRow=p=>`<li><a class="row" href="#jugador-${p.id}"><span class="dorsal" aria-hidden="true">${esc(p.name.split(' ').map(w=>w[0]).join('').slice(0,2))}</span><span class="grow"><strong>${esc(p.name)}</strong><br><span class="sub">${esc(T(POS[p.mod][p.pos]))}, ${esc(p.team)} (${p.born})${isMinor(p)?', '+L('menor','minor'):''}</span></span>${tag(p.status)}<span class="score" title="${L('Nota media','Average rating')}">${fmt(score(p))}</span></a></li>`;

function radar(labels,series){
  const n=labels.length,c=[160,150],R=100,pt=(i,v)=>{const a=-Math.PI/2+i*2*Math.PI/n;return[c[0]+Math.cos(a)*R*v/10,c[1]+Math.sin(a)*R*v/10]};
  const poly=v=>v.map((x,i)=>pt(i,x).join()).join(' ');
  const styles=[['var(--accent)',''],['var(--ink)','7 4'],['var(--blue)','2 4']];
  return `<svg class="radar" viewBox="-35 0 390 300" role="img" aria-label="${esc(series.map(s=>s.name+': '+s.v.map((x,i)=>labels[i]+' '+fmt(x)).join(', ')).join('. '))}">
  ${[2.5,5,7.5,10].map(k=>`<polygon points="${poly(Array(n).fill(k))}" fill="none" stroke="var(--line)"/>`).join('')}
  ${series.map((s,j)=>`<polygon points="${poly(s.v)}" fill="${styles[j][0]}" fill-opacity=".12" stroke="${styles[j][0]}" stroke-width="2.5" stroke-dasharray="${styles[j][1]}"/>`).join('')}
  ${labels.map((l,i)=>{const[x,y]=pt(i,11.8);return`<text x="${x}" y="${y}" text-anchor="${Math.abs(x-160)<20?'middle':x>160?'start':'end'}">${esc(l)}</text>`}).join('')}</svg>
  ${series.length>1?`<div class="legend">${series.map((s,j)=>`<span><svg><line x1="0" y1="4" x2="28" y2="4" stroke="${styles[j][0]}" stroke-width="3" stroke-dasharray="${styles[j][1]}"/></svg>${esc(s.name)}</span>`).join('')}</div>`:''}`;
}

const V={};
V.inicio=()=>{
  const pend=db.reports.filter(r=>!r.synced);
  const decide=db.players.filter(p=>p.status==='interesa').sort((a,b)=>score(b)-score(a));
  return `<h1>${db.role==='dir'?L('Dirección deportiva','Sporting direction'):L('Mi jornada','My matchday')}</h1>
  <div class="seg" role="group" aria-label="${L('Ver como','View as')}">${[['dir',L('Dirección','Director')],['scout','Scout A']].map(([k,n])=>`<button aria-pressed="${db.role===k}" data-role="${k}">${n}</button>`).join('')}</div>
  <div class="quick"><a class="btn" href="#jugadores">${L('Hacer un informe','Write a report')}</a><a class="btn alt" href="#nuevo">${L('Añadir jugador','Add player')}</a><a class="btn alt" href="#campograma">${L('Ver el campograma','Open the pitch')}</a></div>
  ${pend.length?`<div class="net">${pend.length} ${L('informe(s) pendiente(s) de sincronizar','report(s) waiting to sync')}</div>`:''}
  <div class="cols"><section class="panel"><h2>${L('Próximos partidos','Upcoming matches')}</h2><ul class="list">${db.matches.filter(m=>db.role==='dir'||m.scout==='Scout A').map(matchRow).join('')}</ul></section>
  <section class="panel"><h2>${db.role==='dir'?L('Pendientes de decisión','Awaiting decision'):L('Mis últimos informes','My latest reports')}</h2><ul class="list">${db.role==='dir'?decide.slice(0,5).map(playerRow).join(''):db.reports.filter(r=>r.scout==='Scout A').sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5).map(r=>playerRow(player(r.player))).join('')}</ul></section></div>`;
};
const matchRow=m=>`<li><div class="row"><span class="grow"><strong>${esc(m.home)} – ${esc(m.away)}</strong><br><span class="sub">${day(m.date)}, ${esc(m.time)}. ${esc(T(MOD[m.mod]))}. ${esc(m.place)}</span></span>${m.scout?`<span class="tag">${esc(m.scout)}</span>`:`<span class="tag s-seguir">${L('Sin ojeador','Unassigned')}</span>`}</div></li>`;

const filtered=()=>db.players.filter(p=>(!ui.mod||p.mod===ui.mod)&&(!ui.status||p.status===ui.status)&&(p.name+' '+p.team).toLowerCase().includes(ui.q.toLowerCase())).sort((a,b)=>(score(b)||0)-(score(a)||0));
const listHTML=()=>filtered().map(playerRow).join('')||`<li class="row sub">${L('Ningún jugador con estos filtros. Quita alguno o añade un jugador.','No players match. Remove a filter or add a player.')}</li>`;
V.jugadores=()=>`<h1>${L('Jugadores','Players')}</h1>
  <div class="fields"><div><label for="q">${L('Buscar por nombre o equipo','Search name or team')}</label><input id="q" type="search" value="${esc(ui.q)}"></div>
  <div><label for="fm">${L('Modalidad','Format')}</label><select id="fm">${opts(MOD,ui.mod,L('Todas','All'))}</select></div>
  <div><label for="fs">${L('Estado','Status')}</label><select id="fs">${opts(STATUS,ui.status,L('Todos','All'))}</select></div></div>
  <div class="actions"><a class="btn" href="#nuevo">${L('Añadir jugador','Add player')}</a><label class="btn alt" for="csv" style="margin:0">${L('Importar CSV','Import CSV')}</label><input id="csv" type="file" accept=".csv,text/csv" hidden></div>
  <p class="sub">${L('Columnas del CSV: nombre;modalidad (f11, f7, sala);posición;año;equipo','CSV columns: name;format (f11, f7, sala);position;year;team')}</p>
  <section class="panel"><ul class="list" id="plist">${listHTML()}</ul></section>`;

V.nuevo=()=>{const mod=ui.newMod||'f11';return `<h1>${L('Añadir jugador','Add player')}</h1><form class="panel" id="newp"><div class="fields">
  <div><label for="nn">${L('Nombre y apellidos','Full name')}</label><input id="nn" name="name" required></div>
  <div><label for="nm">${L('Modalidad','Format')}</label><select id="nm" name="mod">${opts(MOD,mod)}</select></div>
  <div><label for="np">${L('Posición','Position')}</label><select id="np" name="pos">${opts(POS[mod])}</select></div>
  <div><label for="nb">${L('Año de nacimiento','Birth year')}</label><input id="nb" name="born" type="number" min="1970" max="${YEAR-5}" required></div>
  <div><label for="nt">${L('Equipo actual','Current team')}</label><input id="nt" name="team" required></div>
  <div><label for="nf">${L('Pie dominante','Preferred foot')}</label><select id="nf" name="foot"><option value="D">${L('Derecho','Right')}</option><option value="I">${L('Izquierdo','Left')}</option></select></div></div>
  <button class="btn">${L('Guardar jugador','Save player')}</button></form>`};

V.jugador=id=>{const p=player(id);if(!p)return V.jugadores();const v=profile(p),rs=reportsOf(p.id),a=attrs(p);
  return `<h1>${esc(p.name)}</h1><p>${esc(T(MOD[p.mod]))}, ${esc(T(POS[p.mod][p.pos]))}. ${esc(p.team)}. ${L('Nacido en','Born')} ${p.born}. ${p.foot==='I'?L('Zurdo','Left-footed'):L('Diestro','Right-footed')}. ${tag(p.status)}</p>
  ${isMinor(p)?`<div class="net">${L('Menor de edad: no se guardan datos de contacto del jugador. Cualquier contacto se hace con la familia y a través de la dirección.','Minor: no player contact details are stored. Contact goes through the family and the sporting director.')}</div>`:''}
  <div class="actions"><a class="btn" href="#informe-${p.id}">${L('Nuevo informe','New report')}</a><a class="btn alt" href="#comparar" data-cmp="${p.id}">${L('Comparar','Compare')}</a>${window.self===window.top?`<button class="btn alt" data-act="print">${L('Guardar en PDF','Save as PDF')}</button>`:''}</div>
  ${db.role==='dir'?`<div class="fields"><div><label for="st">${L('Decisión de dirección','Director decision')}</label><select id="st" data-id="${p.id}">${opts(STATUS,p.status)}</select></div></div>`:''}
  <div class="cols"><section class="panel"><h2>${L('Perfil','Profile')}: ${fmt(score(p))}</h2>${v?radar(a.map(T),[{name:p.name,v}]):`<p>${L('Sin informes todavía.','No reports yet.')}</p>`}</section>
  <section class="panel"><h2>${L('Informes','Reports')}</h2><ul class="list">${rs.map(r=>`<li class="row"><span class="grow"><strong>${day(r.date)}, ${esc(r.scout)}</strong> ${tag(r.rec)}${r.synced?'':` <span class="tag s-seguir">${L('Sin sincronizar','Not synced')}</span>`}<br><span class="sub">${esc(r.notes)}<br>${L('Potencial','Potential')}: ${r.pot}/10</span></span><span class="score">${fmt(avg(r.values))}</span></li>`).join('')}</ul></section></div>`};

const draftKey=id=>KEY+'-draft-'+id;
V.informe=id=>{const p=player(id);if(!p)return V.jugadores();let d={};try{d=JSON.parse(localStorage.getItem(draftKey(p.id)))||{}}catch(e){}
  const a=attrs(p),groups=[['Técnica','Technique'],['Táctica','Tactics'],['Físico','Physical'],['Mentalidad','Mentality']];
  if(p.pos==='POR')groups.splice(0,4,['Bajo palos y pies','Goal and feet'],['Juego de área','Area control'],['Físico','Physical'],['Mentalidad','Mentality']);
  const range=(n,label,val)=>`<div class="rate"><div class="rate-head"><label for="${n}">${esc(label)}</label><b><output for="${n}">${val}</output></b></div><input type="range" min="1" max="10" id="${n}" name="${n}" value="${val}"></div>`;
  return `<h1>${L('Informe de','Report on')} ${esc(p.name)}</h1>
  ${offline?`<div class="net">${L('Sin conexión: el informe se guarda en el dispositivo y se envía al recuperar la red.','Offline: the report is kept on this device and sent when you reconnect.')}</div>`:''}
  <form class="panel" id="rep" data-id="${p.id}">${groups.map((g,i)=>`<fieldset><legend>${esc(T(g))}</legend>${[0,1].map(k=>range('v'+(i*2+k),T(a[i*2+k]),d['v'+(i*2+k)]||5)).join('')}</fieldset>`).join('')}
  <fieldset><legend>${L('Conclusión','Verdict')}</legend>${range('pot',L('Potencial','Potential'),d.pot||5)}
  <div class="fields"><div><label for="rec">${L('Recomendación','Recommendation')}</label><select id="rec" name="rec">${opts(STATUS,d.rec||p.status)}</select></div></div>
  <label for="notes">${L('Observaciones del partido','Match notes')}</label><textarea id="notes" name="notes" rows="4" required>${esc(d.notes||'')}</textarea></fieldset>
  <button class="btn">${L('Guardar informe','Save report')}</button></form>`};

V.campograma=()=>{const m=ui.formation,f=FORMATIONS[m],used={};
  const cand=pos=>db.players.filter(p=>p.mod===m&&p.pos===pos&&p.status!=='descartado').sort((a,b)=>score(b)-score(a));
  const slots=f.map(([pos,x,y],i)=>{const c=cand(pos),n=used[pos]=(used[pos]??-1)+1,p=c[n];
    return`<button class="slot" style="left:${x}%;top:${y}%" data-slot="${i}" aria-pressed="${ui.slot===i}"><b>${pos}</b>${p?esc(p.name.split(' ').slice(-1)[0])+' '+fmt(score(p)):L('Sin candidato','No one yet')}</button>`}).join('');
  const sel=ui.slot!=null?f[ui.slot][0]:null;
  return `<h1>${L('Plantilla sombra','Shadow squad')}</h1><div class="actions" role="group" aria-label="${L('Modalidad','Format')}">${Object.keys(MOD).map(k=>`<button class="btn ${k===m?'':'alt'}" aria-pressed="${k===m}" data-form="${k}">${T(MOD[k])}</button>`).join('')}</div>
  <div class="cols"><div class="pitch"><svg viewBox="0 0 200 300" preserveAspectRatio="none" aria-hidden="true"><path d="M8 8H192V292H8ZM8 150H192"/><circle cx="100" cy="150" r="28"/>${m==='sala'?'<path d="M55 8Q60 55 100 55T145 8M55 292Q60 245 100 245T145 292"/>':'<path d="M50 8V52H150V8M50 292V248H150V292"/>'}</svg>${slots}</div>
  <section class="panel" aria-live="polite"><h2>${sel?esc(T(POS[m][sel])):L('Elige una posición','Pick a position')}</h2>${sel?`<ul class="list">${cand(sel).map(playerRow).join('')||`<li class="row sub">${L('Nadie en seguimiento. Es un puesto a cubrir.','Nobody monitored. This is a gap to fill.')}</li>`}</ul>`:`<p class="sub">${L('Toca un puesto para ver todos los candidatos ordenados por nota.','Tap a position to see every candidate ranked by rating.')}</p>`}</section></div>`};

V.partidos=()=>`<h1>${L('Partidos','Matches')}</h1><section class="panel"><ul class="list">${db.matches.slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).map(m=>`${matchRow(m)}${db.role==='dir'?`<li class="row" style="border:0"><label for="as${m.id}" style="margin:0">${L('Asignar a','Assign to')}</label><select id="as${m.id}" data-match="${m.id}" style="max-width:220px">${opts({'':L('Nadie','Nobody'),'Scout A':'Scout A','Scout B':'Scout B'},m.scout)}</select></li>`:''}`).join('')}</ul></section>
  ${db.role==='dir'?`<form class="panel" id="newm"><h2>${L('Añadir partido','Add match')}</h2><div class="fields">
  <div><label for="mh">${L('Local','Home')}</label><input id="mh" name="home" required></div><div><label for="ma">${L('Visitante','Away')}</label><input id="ma" name="away" required></div>
  <div><label for="md">${L('Fecha','Date')}</label><input id="md" name="date" type="date" required></div><div><label for="mt">${L('Hora','Time')}</label><input id="mt" name="time" type="time" required></div>
  <div><label for="mm">${L('Modalidad','Format')}</label><select id="mm" name="mod">${opts(MOD,'f11')}</select></div><div><label for="mp">${L('Campo','Venue')}</label><input id="mp" name="place" required></div></div><button class="btn">${L('Añadir partido','Add match')}</button></form>`:''}`;

V.comparar=()=>{let sel=ui.cmp.map(player).filter(Boolean);if(!sel.length)sel=[db.players[0]];const first=sel[0],gk=first.pos==='POR';
  const pool=db.players.filter(p=>p.mod===first.mod&&(p.pos==='POR')===gk);sel=sel.filter(p=>pool.includes(p));
  const names=Object.fromEntries(db.players.map(p=>[p.id,p.name])),a=attrs(first);
  const select=i=>`<div><label for="c${i}">${L('Jugador','Player')} ${i+1}</label><select id="c${i}" data-c="${i}">${i?`<option value="">${L('Ninguno','None')}</option>`:''}${(i?pool:db.players).map(p=>`<option value="${p.id}"${sel[i]?.id===p.id?' selected':''}>${esc(names[p.id])} (${esc(T(MOD[p.mod]))}, ${p.pos})</option>`).join('')}</select></div>`;
  const s=sel.filter(profile).map(p=>({name:p.name,v:profile(p)}));
  return `<h1>${L('Comparar','Compare')}</h1><div class="fields">${[0,1,2].map(select).join('')}</div><p class="sub">${L('Solo se comparan jugadores de la misma modalidad, y porteros con porteros.','Only same format can be compared, and goalkeepers with goalkeepers.')}</p>
  <section class="panel">${s.length?radar(a.map(T),s):`<p>${L('Estos jugadores aún no tienen informes.','These players have no reports yet.')}</p>`}</section>
  <section class="panel scroll"><table><thead><tr><th>${L('Atributo','Attribute')}</th>${s.map(x=>`<th>${esc(x.name)}</th>`).join('')}</tr></thead><tbody>${a.map((l,i)=>`<tr><th scope="row">${esc(T(l))}</th>${s.map(x=>`<td>${fmt(x.v[i])}</td>`).join('')}</tr>`).join('')}</tbody></table></section>`};

V.ajustes=()=>`<h1>${L('Ajustes','Settings')}</h1><section class="panel"><div class="fields">
  <div><label for="lg">${L('Idioma','Language')}</label><select id="lg">${opts({es:'Español',en:'English'},db.lang)}</select></div>
  <div><label for="th">${L('Apariencia','Appearance')}</label><select id="th">${opts({dark:L('Oscuro','Dark'),light:L('Claro, para el campo','Light, for the pitch')},db.theme||'dark')}</select></div>
  <div><label for="cn">${L('Nombre del club','Club name')}</label><input id="cn" value="${esc(db.club.name)}"></div>
  <div><label for="cc">${L('Color principal','Main colour')}</label><input id="cc" type="color" value="${esc(db.club.color)}"></div>
  <div><label for="ce">${L('Escudo (imagen)','Crest (image)')}</label><input id="ce" type="file" accept="image/png,image/jpeg,image/webp"></div></div>
  <button class="btn alt" data-act="reset">${L('Restaurar datos de ejemplo','Restore sample data')}</button></section>
  <p class="sub">${L('Demo con datos ficticios. Lo que escribas se guarda solo en este navegador.','Demo with fictional data. What you type stays in this browser only.')}</p>`;

const ICON={inicio:'M3 11 12 3l9 8M5 10v10h14V10',jugadores:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21c0-4 3-7 7-7s7 3 7 7M17 4a4 4 0 0 1 0 7M19 15c2 1 3 3 3 6',campograma:'M4 3h16v18H4zM4 12h16M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',partidos:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',comparar:'M12 3l9 7-3 10H6L3 10zM12 8l4 4-2 4h-4l-2-4z'};
const NAV={inicio:['Inicio','Home'],jugadores:['Jugadores','Players'],campograma:['Campograma','Pitch'],partidos:['Partidos','Matches'],comparar:['Comparar','Compare']};

const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const lum=c=>{const[r,g,b]=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b};
const ink=h=>lum(rgb(h))>.179?'#000000':'#ffffff';
// Ajusta el color del club hasta que se lea sobre el fondo del tema (4,5:1 en oscuro, 7:1 al sol).
function readable(h,light){let c=rgb(h);const bg=lum(rgb(light?'#ffffff':'#15171b')),ratio=()=>{const a=lum(c);return(Math.max(a,bg)+.05)/(Math.min(a,bg)+.05)};
  while(ratio()<(light?7:4.5))c=c.map(v=>light?Math.floor(v*.9):Math.min(255,Math.round(v+(255-v)*.1+1)));return`rgb(${c})`}
function route(){const[v,id]=(location.hash.slice(1)||'inicio').split('-');return[V[v]?v:'inicio',id]}
function chrome(view){
  const c=db.club;document.documentElement.lang=db.lang;
  const st=document.documentElement.style;st.setProperty('--club',c.color);st.setProperty('--on-club',ink(c.color));const light=db.theme==='light';st.setProperty('--accent',readable(c.color,light));
  document.documentElement.dataset.theme=light?'light':'dark';document.querySelector('meta[name=theme-color]')?.setAttribute('content',light?'#ffffff':'#0a0b0d');
  $('#skip').textContent=L('Saltar al contenido','Skip to content');
  $('#top').innerHTML=`<span class="crest"><img src="${c.crest.startsWith('data:image/')?esc(c.crest):'mark.png'}" alt=""></span><span class="brand">${esc(c.name)} Scouting<small>by JAVI AI</small></span>
  <button class="pill" id="net" aria-pressed="${offline}" title="${L('Pulsa para simular la falta de cobertura','Tap to simulate losing signal')}"><i></i><span>${offline?L('Sin red','Offline'):L('En línea','Online')}</span></button>
  <button class="icon" id="theme" aria-pressed="${light}" aria-label="${L('Modo claro para el campo','Light mode for the pitch')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${light?'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z':'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5'}"/></svg></button>
  <button class="icon" id="help" aria-label="${L('Guía de uso','How to use')}">?</button>
  <button class="icon" id="cfg" aria-label="${L('Ajustes','Settings')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6"/></svg></button>`;
  $('#nav').innerHTML=Object.entries(NAV).map(([k,n])=>`<a href="#${k}"${view===k?' aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>${T(n)}</a>`).join('');
}
function render(){const[v,id]=route();chrome(v==='jugador'||v==='informe'||v==='nuevo'?'jugadores':v);$('#main').innerHTML=V[v](id)}
function setOffline(x){offline=x;if(!x){const n=db.reports.filter(r=>!r.synced);n.forEach(r=>r.synced=true);if(n.length){save();toast(L('Informes sincronizados','Reports synced'))}}render()}

addEventListener('hashchange',()=>{render();scrollTo(0,0);$('#main').focus({preventScroll:true})});
addEventListener('online',()=>setOffline(false));addEventListener('offline',()=>setOffline(true));
document.addEventListener('click',e=>{const el=e.target.closest('button,[data-cmp]');if(!el)return;const d=el.dataset;
  if(el.id==='theme'){db.theme=db.theme==='light'?'dark':'light';save();chrome(route()[0]==='jugador'||route()[0]==='informe'||route()[0]==='nuevo'?'jugadores':route()[0]);const s=$('#th');if(s)s.value=db.theme;$('#theme').focus()}
  else if(el.id==='help')guide(0);
  else if(d.g){if(d.g==='skip')endGuide();else if(d.g==='back')guide(step-1);else step===steps().length-1?endGuide():guide(step+1)}
  else if(d.role){db.role=d.role;save();render()}
  else if(el.id==='net')setOffline(!offline);
  else if(el.id==='cfg')location.hash='ajustes';
  else if(d.form){ui.formation=d.form;ui.slot=null;render()}
  else if(d.slot){ui.slot=+d.slot;render();document.querySelector(`[data-slot="${d.slot}"]`).focus()}
  else if(d.cmp)ui.cmp=[+d.cmp];
  else if(d.act==='print')print();
  else if(d.act==='reset'){const{lang,role}=db;db=Object.assign(seedData(),{lang,role,guided:true});save();render();toast(L('Datos restaurados','Data restored'))}
});
document.addEventListener('input',e=>{const t=e.target,f=t.form;
  if(t.id==='q'){ui.q=t.value;$('#plist').innerHTML=listHTML()}
  if(f?.id==='rep'){if(t.type==='range')f.querySelector(`output[for="${t.id}"]`).value=t.value;
    try{localStorage.setItem(draftKey(f.dataset.id),JSON.stringify(Object.fromEntries(new FormData(f))))}catch(err){}}
});
document.addEventListener('change',e=>{const t=e.target;
  if(t.id==='lg'){db.lang=t.value;save();render()}
  else if(t.id==='th'){db.theme=t.value;save();chrome('ajustes')}
  else if(t.id==='fm'||t.id==='fs'){ui[t.id==='fm'?'mod':'status']=t.value;$('#plist').innerHTML=listHTML()}
  else if(t.id==='nm'){ui.newMod=t.value;$('#np').innerHTML=opts(POS[t.value])}
  else if(t.id==='st'&&db.role==='dir'){player(t.dataset.id).status=t.value;save();render();toast(L('Decisión guardada','Decision saved'))}
  else if(t.dataset.match){db.matches.find(m=>m.id===+t.dataset.match).scout=t.value;save();render();toast(L('Partido asignado','Match assigned'))}
  else if(t.dataset.c){const i=+t.dataset.c;if(i===0)ui.cmp=[+t.value];else{ui.cmp[i]=+t.value;ui.cmp=ui.cmp.filter(Boolean)}render()}
  else if(t.id==='cn'){db.club.name=t.value.trim()||'Tu Club';save();chrome('ajustes')}
  else if(t.id==='cc'){db.club.color=t.value;save();chrome('ajustes')}
  else if(t.id==='ce'&&t.files[0]){if(t.files[0].size>300000)return toast(L('El escudo debe pesar menos de 300 KB','Crest must be under 300 KB'));const r=new FileReader();r.onload=()=>{db.club.crest=r.result;save();chrome('ajustes')};r.readAsDataURL(t.files[0])}
  else if(t.id==='csv'&&t.files[0])t.files[0].text().then(importCSV);
});
const nextId=a=>Math.max(0,...a.map(x=>x.id))+1;
function importCSV(text){let ok=0,bad=0;
  text.replace(/^\uFEFF/,'').split(/\r?\n/).filter(l=>l.trim()).forEach((l,i)=>{
    const[name,mod,pos,born,team]=l.split(/[;,]/).map(s=>(s||'').trim()),m=(mod||'').toLowerCase(),po=(pos||'').toUpperCase(),y=+born;
    if(name&&Object.hasOwn(MOD,m)&&Object.hasOwn(POS[m],po)&&y>1970&&y<YEAR){db.players.push({id:nextId(db.players),name,mod:m,pos:po,born:y,team:team||'',foot:'D',status:'seguir'});ok++}
    else if(i>0)bad++});
  save();render();toast(L(`${ok} jugadores importados, ${bad} filas con errores`,`${ok} players imported, ${bad} rows with errors`))}
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f));
  if(f.id==='newp'){const p={...d,id:nextId(db.players),born:+d.born,status:'seguir'};db.players.push(p);save();location.hash='jugador-'+p.id}
  if(f.id==='newm'){db.matches.push({...d,id:nextId(db.matches),scout:''});save();render();toast(L('Partido añadido','Match added'))}
  if(f.id==='rep'){const id=+f.dataset.id;db.reports.push({id:'r'+Date.now(),player:id,scout:db.role==='dir'?L('Dirección','Director'):'Scout A',date:new Date().toISOString().slice(0,10),values:Array.from({length:8},(_,i)=>+d['v'+i]),pot:+d.pot,rec:d.rec,notes:d.notes,synced:!offline});
    save();try{localStorage.removeItem(draftKey(id))}catch(err){}location.hash='jugador-'+id;toast(offline?L('Informe guardado en el dispositivo','Report saved on this device'):L('Informe guardado','Report saved'))}
});

// Guía de uso inicial: se abre la primera vez y desde el botón «?».
let step=0;
const steps=()=>[
  {v:'inicio',t:L('Bienvenido','Welcome'),p:L('En un minuto verás cómo funciona. Puedes saltarlo y abrirlo cuando quieras con el botón «?».','One minute to see how it works. Skip it and reopen it any time with the “?” button.')},
  {v:'jugadores',t:L('1. Busca o añade al jugador','1. Find or add the player'),p:L('Filtra por modalidad y estado. Si no está, pulsa «Añadir jugador» o importa un CSV.','Filter by format and status. If the player is missing, add them or import a CSV.')},
  {v:'jugadores',t:L('2. Haz el informe','2. Write the report'),p:L('Abre su ficha, pulsa «Nuevo informe» y puntúa de 1 a 10. El borrador se guarda solo, aunque no haya red. Si da el sol, pulsa el botón del sol.','Open the profile, tap “New report” and rate from 1 to 10. The draft saves itself, even offline. In bright sun, tap the sun button.')},
  {v:'campograma',t:L('3. Mira el campograma','3. Check the pitch'),p:L('Cada puesto muestra el mejor candidato. Tócalo para ver a todos y detectar huecos.','Each position shows the top candidate. Tap it to see them all and spot gaps.')},
  {v:'partidos',t:L('4. Organiza los partidos','4. Plan the matches'),p:db.role==='dir'?L('Añade partidos y asigna un ojeador a cada uno.','Add matches and assign a scout to each.'):L('Aquí ves qué partidos tienes que cubrir.','See which matches you have to cover.')},
  {v:'comparar',t:L('5. Compara y decide','5. Compare and decide'),p:db.role==='dir'?L('Compara hasta tres jugadores y marca la decisión en la ficha: seguir, interesa, fichar o descartar.','Compare up to three players and set the decision on the profile.'):L('Compara hasta tres jugadores. La decisión final la marca la dirección.','Compare up to three players. The director makes the final call.')}
];
function guide(i){const all=steps(),s=all[step=i],d=$('#guide'),last=i===all.length-1;
  if(location.hash.slice(1)!==s.v){history.replaceState(null,'','#'+s.v);render()}
  d.innerHTML=`${i?'':'<img src="logo.png" alt="JAVI AI">'}<h2 id="gt">${s.t}</h2><p>${s.p}</p><div class="dots" role="img" aria-label="${L('Paso','Step')} ${i+1}/${all.length}">${all.map((_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('')}</div>
  <div class="foot"><button class="btn alt" data-g="${i?'back':'skip'}">${i?L('Atrás','Back'):L('Saltar','Skip')}</button><button class="btn" data-g="next" autofocus>${last?L('Empezar a usarla','Start using it'):i?L('Siguiente','Next'):L('Ver la guía','Show me')}</button></div>`;
  document.querySelectorAll('.nav a').forEach(a=>a.classList.toggle('hint',i>0&&a.hash==='#'+s.v));
  if(!d.open)d.showModal();d.querySelector('[data-g=next]').focus()}
function endGuide(){db.guided=true;save();if($('#guide').open)$('#guide').close();history.replaceState(null,'','#inicio');render()}
$('#guide').addEventListener('cancel',e=>{e.preventDefault();endGuide()});
render();
if(!db.guided&&route()[0]==='inicio')guide(0);
