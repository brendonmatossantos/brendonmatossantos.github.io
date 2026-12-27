{
const {A,B,C,K,MARCAS,PRIOS,PRIOM,AGES}=window.DATA;
const PB={blue:'#118DFF',navy:'#12239E',dark:'#0B1452',orange:'#E66C37',purple:'#6B007B',pink:'#E044A7',violet:'#744EC2',gold:'#D9B300',red:'#D64550',green:'#1AAB40',gray:'#A6A6A6',lb:'#5B9BD5',cobalt:'#0A2BF5'};
const PAL=[PB.blue,PB.navy,PB.orange,PB.purple,PB.pink,PB.violet,PB.gold];
const FONT="'Segoe UI',Inter,system-ui,sans-serif";
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('pt-BR');
const pct=(n,d=2)=>(n*100).toFixed(d).replace('.',',')+'%';
const hms=m=>{const s=Math.round(m*60);return[s/3600|0,(s%3600)/60|0,s%60].map(x=>String(x).padStart(2,'0')).join(':')};
const cnt=(rows,k)=>{const m=new Map;for(const r of rows){const v=typeof k=='function'?k(r):r[k];m.set(v,(m.get(v)||0)+1)}return m};
const topN=(m,n)=>[...m].sort((a,b)=>b[1]-a[1]).slice(0,n);
const by=(rows,cats,k,f)=>cats.map(c=>f(rows.filter(r=>r[k]===c)));
const sum=a=>a.reduce((x,y)=>x+(y||0),0);
let S=1;
const f=n=>Math.max(n<8?1:8,Math.round(n*S));

/* ---------- construtores de visuais no estilo Power BI ---------- */
function bars(o){
  const hz=!!o.hz,cats=o.cats,ser=o.s,y2=ser.some(x=>x.y2);
  const stacks={};cats.forEach((_,i)=>{for(const x of ser){if(x.y2||x.t==='line')continue;const k=x.stack||x.n;stacks[k]=stacks[k]||[];stacks[k][i]=(stacks[k][i]||0)+(x.d[i]||0)}});
  let mx=1;for(const k in stacks)for(const v of stacks[k])mx=Math.max(mx,v||0);
  for(const x of ser)if(x.t==='line'&&!x.y2)for(const v of x.d)mx=Math.max(mx,v||0);
  const tot=cats.map((_,i)=>sum(ser.filter(x=>x.stack&&!x.y2).map(x=>x.d[i])));
  const L2=ser.filter(x=>x.t==='line'&&x.y2&&x.lab!==false);
  const lpos=(x,i)=>{const v=x.d[i],vs=L2.map(s=>s.d[i]).filter(z=>z!=null).sort((a,b)=>b-a),k=vs.indexOf(v);
    if(vs.length<2||k===0)return'top';if(k===vs.length-1)return'bottom';return vs[k-1]-v>v-vs[k+1]?'top':'bottom'};
  const series=ser.map(x=>{
    const L=x.t==='line';
    return{name:x.n,type:L?'line':'bar',stack:x.stack,[hz?'xAxisIndex':'yAxisIndex']:x.y2?1:0,
      data:x.d.map((v,i)=>({value:v,itemStyle:o.sel!=null&&cats[i]!==o.sel?{opacity:.28}:undefined,...(o.lsep&&L2.includes(x)?{label:{position:lpos(x,i)}}:{})})),
      itemStyle:{color:x.c},lineStyle:{color:x.c,width:x.dash?2.4:x.thin?2:3,type:x.dash?'dotted':'solid'},
      ...(x.area?{areaStyle:{color:x.c,opacity:.3}}:{}),...(x.bd?{itemStyle:{color:x.c,borderColor:'#C8C8C8',borderWidth:1}}:{}),
      symbol:L?(x.sym||'circle'):'none',symbolSize:L&&x.dash&&!x.mk?(x.lab===false?0.01:1):f(x.ss||(x.mk?6:5)),smooth:false,
      barMaxWidth:f(o.bw||110),barGap:o.bgap||'0%',barCategoryGap:o.gap||'32%',
      label:{show:x.lab!==false,position:x.lpos||(L?(x.lp||'top'):x.stack?'inside':hz?'right':'top'),distance:x.ld!=null?x.ld:f(L?6:3),
        color:L?(x.lc||PB.dark):x.stack||x.lpos==='inside'?'#fff':'#333',fontWeight:'bold',fontSize:f(x.lfs||o.lf||11),
        ...(x.box?{backgroundColor:x.box[0],color:x.box[1],borderRadius:Math.max(2,Math.round(3*S)),padding:(x.bpad||[2,4]).map(n=>Math.max(1,Math.round(n*S)))}:{}),
        formatter:p=>{const v=p.value;if(v==null||(!L&&!v))return'';if(!L&&x.stack&&v<mx*(o.minLab??.025))return'';if(x.endOnly&&p.dataIndex!==x.d.length-1)return'';return x.fmt?x.fmt(v):fmt(v)}},
      z:L?5:2};
  });
  if(o.total&&ser.some(x=>x.stack))series.push({name:'_t',type:'bar',stack:ser.find(x=>x.stack).stack,data:cats.map(()=>0),
    label:{show:true,position:hz?'right':'top',color:'#333',fontWeight:'bold',fontSize:f(o.lf||11),formatter:p=>tot[p.dataIndex]?fmt(tot[p.dataIndex]):''},tooltip:{show:false}});
  const cat={type:'category',data:cats,inverse:hz,axisTick:{show:false},axisLine:{show:!hz&&!o.noaxis,lineStyle:{color:'#bbb'}},
    axisLabel:{color:o.axc||'#444',fontWeight:o.axw||'bold',fontSize:f(o.af||11),width:hz||o.lw?f(o.lw||150):undefined,overflow:hz||o.lw?(o.wrap?'break':'truncate'):'none',interval:0,margin:f(6),lineHeight:f((o.af||11)*1.15)},
    name:o.xname,nameLocation:'middle',nameGap:f(22),nameTextStyle:{color:'#444',fontWeight:'bold',fontSize:f(11)}};
  const val={type:'value',show:false,min:o.ymin??0,max:mx*(o.ymul||(y2?1.45:o.total&&hz?1.14:1.14))};
  const v2={type:'value',show:false,min:o.y2min??-1.25,max:o.y2max??1.06};
  return{animationDuration:350,textStyle:{fontFamily:FONT},
    legend:{show:o.legend!==false,top:o.lb?null:0,bottom:o.lb?0:null,left:o.lb||o.lc?'center':f(2),icon:o.lgf?'rect':'circle',itemWidth:f(o.lgf?o.lgf*.9:8),itemHeight:f(o.lgf?o.lgf*.9:8),itemGap:f(o.lgf?18:8),
      textStyle:{color:o.lgf?'#222':'#555',fontSize:f(o.lgf||11)},data:ser.filter(x=>!x.noLeg).map(x=>x.n),...(o.ltitle?{formatter:n=>n}:{})},
    tooltip:{trigger:'axis',axisPointer:{type:'shadow'},confine:true,textStyle:{fontSize:13},
      valueFormatter:v=>typeof v=='number'?(Math.abs(v)<=1.2&&!Number.isInteger(v)?pct(v):fmt(v)):v},
    grid:{left:f(6),right:f(hz?40:10),top:o.lb?f(16):f(o.legend===false?12:28)+(hz?0:f(6)),bottom:(o.lb?f(o.xname?44:24):f(o.xname?24:4))+(hz?0:f((o.af||11)*(o.wrap?2.7:1.3)+8)),containLabel:hz},
    [hz?'yAxis':'xAxis']:cat,[hz?'xAxis':'yAxis']:y2?[val,v2]:val,series};
}
function pie(o){
  return{animationDuration:350,textStyle:{fontFamily:FONT},tooltip:{trigger:'item',confine:true},
    legend:{show:o.legend!==false,bottom:0,icon:'circle',itemWidth:f(8),itemHeight:f(8),textStyle:{color:'#555',fontSize:f(11)}},
    series:[{type:'pie',radius:o.donut?['50%','76%']:(o.r||'72%'),center:['50%',o.legend===false?'52%':'46%'],startAngle:90,minAngle:2,
      data:o.d.map(x=>({name:x.n,value:x.v,itemStyle:{color:x.c,opacity:o.sel!=null&&x.n!==o.sel?.3:1}})),
      label:{color:'#444',fontWeight:'bold',fontSize:f(o.lf||11),lineHeight:f((o.lf||11)*1.25),formatter:p=>o.one?`${p.name} ${fmt(p.value)} (${p.percent.toFixed(2).replace('.',',').replace(/0+$/,'').replace(/,$/,'')}%)`:`${p.name}\n${fmt(p.value)} (${p.percent.toFixed(2).replace('.',',')}%)`},
      labelLine:{length:f(8),length2:f(10)}}]};
}
function gaugeZ(v){
  return{series:[{type:'gauge',startAngle:180,endAngle:0,min:0,max:1,radius:'98%',center:['50%','74%'],
    axisLine:{lineStyle:{width:f(62),color:[[.5,'#D24B4B'],[.8,'#F2D33C'],[1,'#1E7A30']]}},
    pointer:{width:f(4),length:'80%',offsetCenter:[0,0],itemStyle:{color:'#1E5A2A'}},
    anchor:{show:true,showAbove:true,size:f(40),itemStyle:{color:'#fff',borderColor:'#2E3A40',borderWidth:f(6)}},
    axisTick:{show:false},splitLine:{show:false},axisLabel:{show:false},
    detail:{offsetCenter:[0,'34%'],formatter:x=>(x*100).toFixed(2)+'%',fontSize:f(19),color:'#222',fontFamily:FONT,fontWeight:400},
    title:{show:false},data:[{value:v}]}]};
}
/* tacômetro no estilo do visual Tachometer do Power BI */
function gaugeT(v){
  return{series:[{type:'gauge',startAngle:200,endAngle:-20,min:0,max:1,radius:'78%',center:['50%','56%'],splitNumber:1,
    axisLine:{lineStyle:{width:f(46),color:[[.5,'#D14343'],[.9,'#F6D22D'],[1,'#15731F']]}},
    pointer:{width:f(4),length:'92%',offsetCenter:[0,0],itemStyle:{color:'#9E9E9E'}},
    anchor:{show:true,showAbove:true,size:f(30),itemStyle:{color:'#fff',borderColor:'#2E3A40',borderWidth:f(6)}},
    axisTick:{show:false},splitLine:{show:false},
    axisLabel:{show:true,distance:-f(66),color:'#333',fontSize:f(10.5),formatter:x=>x===0?'0.00%':x===1?'100.00%':''},
    detail:{offsetCenter:[0,'78%'],formatter:x=>(x*100).toFixed(2)+'%',fontSize:f(22),color:'#222',fontFamily:FONT,fontWeight:400},
    title:{show:false},data:[{value:v||0}]}]};
}
const band=(a,k=3,t=.3)=>{const v=a.filter(x=>x!=null),lo=Math.min(...v),hi=Math.max(...v),r=Math.max(hi-lo,hi*.12,1);return{y2min:lo-r*k,y2max:hi+r*t}};
function gauge(v,meta){
  return{series:[{type:'gauge',startAngle:180,endAngle:0,min:.5,max:1,radius:'118%',center:['50%','82%'],
    axisLine:{lineStyle:{width:f(24),color:[[.6,PB.red],[(meta-.5)/.5,PB.gold],[1,PB.green]]}},pointer:{width:f(5),length:'60%',itemStyle:{color:PB.dark}},
    axisTick:{show:false},splitLine:{show:false},axisLabel:{show:false},anchor:{show:true,size:f(10),itemStyle:{color:PB.dark}},
    detail:{offsetCenter:[0,'-28%'],formatter:x=>pct(x,1),fontSize:f(28),fontWeight:'bold',color:PB.dark,fontFamily:FONT},
    title:{show:false},data:[{value:v}]}]};
}
const card=(t,v,sub)=>({k:'card',t,v,sub});

/* ---------- Relatórios: posições copiadas dos .pbix originais (canvas 1280x720) ---------- */
const FD='Rede de food service',FA='Rede de farmácias';
const okp=rows=>rows.length?rows.filter(r=>r.prazo==='Dentro do Prazo'||r.ok===true).length/rows.length:null;
const LB=['#E6E6E6','#333'];
const C3={blue:'#118DFF',navy:'#12239E',orange:'#E66C37',purple:'#6B007B',dpur:'#3A2761',vio:'#580565',org2:'#D46737',gray:'#A6A6A6',black:'#111111',red:'#E81123',ind:'#3E4BC5'};
const hdr=(t,cli,o={})=>[{k:'lg',x:0,y:0,w:o.lw||220,h:56},{k:'title',x:o.tx??260,y:o.ty??4,w:o.tw??760,h:o.th??70,text:t},{k:'tag',x:o.cx??1060,y:6,w:o.cw??210,h:44,text:cli}];
const ln=(x,y,w,h)=>({k:'ln',x,y,w,h});
const ck=(t,v,x,y,w,h,sub,cls)=>({k:'card',sq:1,t,v,sub,x,y,w,h,cls});
const rk=(t,v,x,y,w,h)=>({k:'card',t,v,x,y,w,h,cls:'rk'});
const kc=(v,t,x,y,w,h,col)=>({k:'kc',v,t,x,y,w,h,col});
const ch=(x,y,w,h,t,o,e={})=>({k:'chart',plain:1,x,y,w,h,t,o,...e});
const tbl=(x,y,w,h,head,rows,e={})=>({k:'table',plain:1,hd:'pb',x,y,w,h,head,rows,num:[head.length-1],...e});
const pc2=v=>v==null?'':(v*100).toFixed(2).replace('.',',')+'%';
const pc0=v=>v==null?'':Math.round(v*100)+'%';
const lineO=(m,S,o={})=>bars({cats:m,lc:1,legend:o.legend??true,axw:'normal',axc:'#555',af:12.5,lf:12.5,ymin:v=>Math.floor(v.min*(o.lo??.72)),ymul:1.1,
  s:S.map(x=>x.dash?{...x,t:'line',endOnly:1,lc:x.c,lp:'top',lfs:10}:{...x,t:'line',lc:'#444',box:LB,mk:1,ss:7})});
/* combo: colunas + linha pontilhada de % no topo, rótulos como no Power BI */
const combo=(cats,S,o={})=>bars({cats,lc:1,lf:o.lf||11,af:o.af||11,bw:o.bw||120,gap:o.gap||'18%',wrap:o.wrap,lw:o.lw,sel:o.sel,
  y2min:o.y2min??-2.2,y2max:o.y2max??1.12,ymul:o.ymul??1.08,
  s:S.map(x=>x.t==='line'?{dash:1,mk:1,y2:1,lfs:o.lpf||10.5,lp:x.lp||'bottom',fmt:pc2,...x}:x)});
const BRN=['Marca A','Marca B','Marca C'];
const brBtn=()=>({k:'btns',x:12,y:56,w:440,h:32,dim:'marca',opts:BRN,all:'Geral',cls:'sm'});
const brT=(c,t)=>`${t} (${(c.sel('marca')||'GERAL').toUpperCase()})`;
const sdOpen=c=>c.F(A.sd).filter(r=>r.open);
const H4=['00h a 03h','04h a 07h','08h a 11h','Mais de 12h'],D4=['0 a 1 dia','02 dias','03 dias','Mais de 4 dias'];
const hB=h=>h<4?H4[0]:h<8?H4[1]:h<12?H4[2]:H4[3],dB=h=>{const d=h/24;return d<=1?D4[0]:d<=2?D4[1]:d<=3?D4[2]:D4[3]};

/* ===== Daily food service (Dash1.pbix) ===== */
function pgVol(c,K){
  const m=A.hist.m,H=K.H,S=[{n:'Soma de Total Abertos',d:H.ent,c:C3.blue,lp:'bottom'}];
  if(K.inter)S.push({n:'Total de Interações',d:H.inter,c:C3.navy});
  S.push({n:K.base,d:m.map(()=>H.meta),c:C3.orange,dash:1});
  return[...hdr(`VOLUME DE CHAMADOS ${K.T}`,FD,{ty:0,th:60}),
   {k:'chart',x:11,y:64,w:956,h:323,t:`Entrantes Últimos 6 Meses - ${K.nome}`,cls:'lc',o:lineO(m,S,{lo:K.inter?.3:.6})},
   {k:'chart',x:11,y:406,w:956,h:298,t:`Encerrados Últimos 6 Meses - ${K.nome}`,cls:'lc',o:lineO(m,[{n:'Encerrados',d:H.enc,c:C3.blue}],{legend:false})},
   ...(K.inter?[rk('Total de Entrantes',fmt(sum(H.ent)),986,135,285,140),rk('Total de Interações',fmt(sum(H.inter)),985,298,285,140)]:[rk('Total de Entrantes',fmt(sum(H.ent)),986,188,285,140)]),
   rk('Total de Encerrados',fmt(sum(H.enc)),986,466,285,135)];
}
function pgOf(c,K){
  const R0=K.rows,rl=c.F(R0,'loja'),L=topN(cnt(rl,'loja'),K.fs?12:6).map(x=>x[0]),rs=c.F(R0),subs=topN(cnt(rs,r=>`${r.cat} | ${r.sub}`),14);
  const rc=c.F(R0,'cat'),cats=topN(cnt(rc,'cat'),10).map(x=>x[0]);
  const rlL=rl.filter(r=>L.includes(r.loja)),T4=topN(cnt(rlL,'cat'),4).map(x=>x[0]),CG=[...T4,'Outros'],CC=[C3.blue,C3.navy,C3.orange,C3.purple,C3.gray];
  const lo=bars({hz:1,total:1,lc:1,cats:L,sel:c.sel('loja'),lw:K.fs?190:200,af:9.5,lf:10.5,gap:K.fs?'20%':'26%',s:CG.map((g,i)=>({n:g,stack:'a',c:CC[i],d:by(rlL.filter(r=>g==='Outros'?!T4.includes(r.cat):r.cat===g),L,'loja',r=>r.length)}))});
  return[...hdr(brT(c,`OFENSORES - ${K.T}`),FD,{ty:6,th:66}),brBtn(),
   ch(0,94,657,329,K.fs?'Lojas Com Maior Número De Chamados':'Lojas com Maior Número de Chamados',lo,{click:c.on('loja'),ts:19}),
   ln(669,100,1,277),
   tbl(681,95,582,323,['Categoria','Chamados'],subs.map(([k,v])=>[k,fmt(v)])),
   ln(47,429,1188,1),
   ch(0,435,1280,285,'Categorias Ofensoras - Top 10',bars({legend:false,cats,sel:c.sel('cat'),bw:100,gap:'22%',af:11,lf:12,wrap:1,lw:110,s:[{n:'Chamados',c:C3.blue,d:by(rc,cats,'cat',r=>r.length)}]}),{click:c.on('cat'),ts:19})];
}
function pgSl(c,K){
  const R0=K.rows,rp=c.F(R0,'prioL'),rz=c.F(R0,'prazo'),rr=c.F(R0,'reab'),rc=c.F(R0,'cat'),cats=topN(cnt(rc,'cat'),K.fs?6:5).map(x=>x[0]);
  const dz=rz.filter(r=>r.prazo==='Dentro do Prazo').length,rb=rr.filter(r=>r.reab==='Reaberto').length;
  return[...hdr(brT(c,`SLA - ${K.T}`),FD,{ty:8,th:66}),brBtn(),
   ch(21,104,754,276,'SLA - Prioridade',combo(PRIOS,[{n:'Contagem de Prioridade',c:C3.blue,d:by(rp,PRIOS,'prioL',r=>r.length)},{n:`% SLA Atingido${K.fs?' (FS)':''}`,t:'line',c:C3.navy,d:by(rp,PRIOS,'prioL',okp),box:LB,fmt:pc0,lc:'#333'}],{sel:c.sel('prioL'),gap:'22%',y2min:-1.9,y2max:1.05,ymul:4}),{click:c.on('prioL'),ts:19}),
   ln(784,134,1,553),
   ch(816,104,464,282,'SLA',pie({legend:false,r:'66%',lf:11,sel:{'Dentro do Prazo':'Dentro do Prazo','Fora do Prazo':'Vencidos'}[c.sel('prazo')],d:[{n:'Dentro do Prazo',v:dz,c:C3.blue},{n:'Vencidos',v:rz.length-dz,c:C3.navy}]}),{click:c.on('prazo'),ts:19,map:{'Vencidos':'Fora do Prazo'}}),
   ln(73,402,676,1),ln(829,400,414,1),
   ch(816,409,464,310,'% de Reaberturas',pie({donut:1,legend:false,lf:11,sel:{'Sem reabertura':'Resolvido no 1º Contato','Reaberto':'Reaberto'}[c.sel('reab')],d:[{n:'Resolvido no 1º Contato',v:rr.length-rb,c:C3.blue},{n:'Reaberto',v:rb,c:C3.navy}]}),{click:c.on('reab'),ts:19,map:{'Resolvido no 1º Contato':'Sem reabertura'}}),
   ch(1,424,773,277,'SLA - Top 5 Categorias',combo(cats,[{n:'Contagem de Categoria',c:C3.blue,d:by(rc,cats,'cat',r=>r.length)},{n:`% SLA Atingido${K.fs?' (FS)':''}`,t:'line',c:C3.navy,d:by(rc,cats,'cat',okp),box:LB,fmt:pc0,lc:'#333'}],{sel:c.sel('cat'),gap:'14%',y2min:-1.9,y2max:1.05,ymul:4,lw:110,wrap:1}),{click:c.on('cat'),ts:19})];
}
function pgCo(c,K){
  const D=K.D,s=c.sel('dia'),pick=s?D.filter(d=>d.dia===s):D,ab=sum(pick.map(d=>d.ab)),so=sum(pick.map(d=>d.sol));
  const L=[{n:'Backlog Total',k:'bt',c:'#333'},{n:'Backlog Prestador',k:'eng',c:C3.navy},{n:K.pend,k:K.pk,c:C3.orange}];
  const all=D.flatMap(d=>L.map(l=>d[l.k]));
  return[...hdr(`CHAMADOS CONSOLIDADO ${K.T}`,FD,{ty:4,th:80,tx:230,tw:820}),
   ...(K.sd?[kc(fmt(ab),'Total de Chamados Entrantes',90,90,304,96,C3.blue),kc(fmt(so),'Total de Chamados Solucionados',487,91,304,96,C3.navy),kc(fmt(K.trat),'Total de Chamados Tratados',871,94,304,96,C3.orange)]
     :[kc(fmt(ab),'Total de Chamados Entrantes',276,94,305,96,C3.blue),kc(fmt(so),'Total de Chamados Solucionados',751,95,305,96,C3.navy)]),
   ch(0,207,1279,512,'',bars({cats:D.map(d=>d.dia),sel:s,lb:1,xname:'novembro',gap:'16%',lf:10,af:11,ymul:2.3,lsep:1,y2min:Math.min(...all)-(Math.max(...all)-Math.min(...all))*1.45,y2max:Math.max(...all)+(Math.max(...all)-Math.min(...all))*.22,
     s:[{n:'Abertos',stack:'a',c:C3.blue,d:D.map(d=>d.ab)},{n:'Solucionados',stack:'a',c:C3.navy,d:D.map(d=>d.sol)},...(K.sd?[{n:'Direcionados',stack:'a',c:C3.gray,d:D.map(d=>d.dir)}]:[]),
       ...L.map(l=>({n:l.n,t:'line',y2:1,dash:1,mk:1,c:l.c,box:['#EFEFEF',l.c],lfs:10,d:D.map(d=>d[l.k])}))]}),{click:c.on('dia')})];
}
const repA={id:'a',name:'Daily · Food service',f:{},pages:[
 {n:'Volume SD',bg:'w',v:c=>pgVol(c,{T:'SERVICE DESK',nome:'Service Desk',H:A.hist.sd,inter:1,base:'BASELINE SD'})},
 {n:'Backlog SD',bg:'w',v:c=>{
   const o=sdOpen(c),og=c.F(A.sd,'grupo').filter(r=>r.open),oc=c.F(A.sd,'cat').filter(r=>r.open),op=c.F(A.sd,'pend').filter(r=>r.open&&r.pend);
   const ST=['Em atendimento','Pendência do Solicitante'],SC=[C3.navy,C3.orange],cats=topN(cnt(oc,'cat'),10).map(x=>x[0]),P=['1ª Tentativa de Contato','2ª Tentativa de Contato'];
   const PL={'1ª Tentativa de Contato':'Aguardando informação usuário/loja – 1ª Tentativa','2ª Tentativa de Contato':'Aguardando informação usuário/loja – 2ª Tentativa'};
   const bm=m=>fmt(c.F(A.sd).filter(r=>r.open&&r.marca===m).length);
   return[...hdr('BACKLOG - SERVICE DESK',FD,{ty:0,th:65}),
    ch(0,100,388,237,'Grupo Solucionador',bars({hz:1,total:1,cats:A.G,sel:c.sel('grupo'),lc:1,gap:'38%',lw:120,af:9,lf:10,s:ST.map((s,i)=>({n:s,stack:'a',c:SC[i],d:by(og.filter(r=>r.sta===s),A.G,'grupo',r=>r.length)}))}),{click:c.on('grupo')}),
    ln(401,95,1,248),
    ch(414,92,587,256,'Pendentes',bars({hz:1,legend:false,cats:P.map(p=>PL[p]),lw:240,af:9,lf:10,gap:'30%',s:[{n:'Pendentes',c:C3.orange,d:P.map(p=>op.filter(r=>r.pend===p).length)}]})),
    ln(50,350,941,1),
    ch(0,359,1005,361,'Backlog por Categoria - Top 10',bars({hz:1,total:1,lc:1,cats,sel:c.sel('cat'),lw:150,af:11,lf:11,gap:'22%',s:ST.map((s,i)=>({n:s,stack:'a',c:SC[i],d:by(oc.filter(r=>r.sta===s),cats,'cat',r=>r.length)}))}),{click:c.on('cat')}),
    ln(1015,85,1,559),
    ck('BACKLOG',fmt(o.length),1048,95,203,81),ck('EM ATENDIMENTO',fmt(o.filter(r=>r.sta===ST[0]).length),1048,197,203,81),ck('PENDENTES',fmt(o.filter(r=>r.sta===ST[1]).length),1050,295,201,80),
    ln(1016,397,250,1),
    ck('BACKLOG MARCA A',bm('Marca A'),1049,412,201,81),ck('BACKLOG MARCA B',bm('Marca B'),1049,508,201,81),ck('BACKLOG MARCA C',bm('Marca C'),1050,604,202,96)];
 }},
 {n:'Ofensores SD',bg:'w',v:c=>pgOf(c,{T:'SERVICE DESK',rows:A.sd})},
 {n:'SLA SD',bg:'w',v:c=>pgSl(c,{T:'SERVICE DESK',rows:A.sd})},
 {n:'Age SD',bg:'w',v:c=>{
   const o=sdOpen(c),ST=['Em atendimento','Pendência do Solicitante'],SC=[C3.purple,C3.orange],o12=o.filter(r=>r.ageH>=12),o4=o.filter(r=>r.ageH>96);
   const dd=[...new Set(o4.map(r=>r.day))].sort((a,b)=>a-b).map(String);
   return[...hdr('AGE - SERVICE DESK',FD,{ty:8,th:80}),
    ch(84,95,931,300,'AGE',bars({hz:1,total:1,lb:1,cats:H4,lw:80,af:10,lf:10,gap:'30%',s:ST.map((s,i)=>({n:s,stack:'a',c:SC[i],d:H4.map(h=>o.filter(r=>r.sta===s&&hB(r.ageH)===h).length)}))}),{ts:15}),
    ck('BACKLOG',fmt(o.length),1048,95,203,81),ck('PENDENTES',fmt(o.filter(r=>r.sta===ST[1]).length),1049,208,201,80),
    ln(61,402,1178,1),
    ch(0,424,521,296,'AGE MAIOR QUE 12H',bars({total:1,lb:1,cats:D4,af:10,lf:10,gap:'26%',s:ST.map((s,i)=>({n:s,stack:'a',c:SC[i],d:D4.map(d=>o12.filter(r=>r.sta===s&&dB(r.ageH)===d).length)}))}),{ts:15}),
    ln(521,440,1,253),
    ch(526,409,752,310,'AGE DETALHADO MAIOR QUE 4 DIAS',bars({lb:1,cats:dd,xname:'novembro',af:10,lf:10,ymul:1.2,s:ST.map((s,i)=>({n:s,t:'line',area:1,mk:1,c:SC[i],lc:'#333',lfs:9.5,d:dd.map(d=>o4.filter(r=>r.sta===s&&String(r.day)===d).length)}))}),{ts:15})];
 }},
 {n:'Consolidado SD',bg:'w',v:c=>pgCo(c,{T:'SERVICE DESK',sd:1,D:A.sdd,pend:'Pendência do Solicitante',pk:'pend',trat:sum(A.hist.sd.inter.slice(-1))})},
 {n:'Volume Field',bg:'w',v:c=>pgVol(c,{T:'FIELD SERVICE',nome:'Field Service',H:A.hist.fs,base:'BASELINE FIELD'})},
 {n:'Backlog Field',bg:'w',v:c=>{
   const fs=c.F(A.fs),rm=c.F(A.fs,'marca'),rmo=c.F(A.fs,'motivo').filter(r=>r.motivo),rr=c.F(A.fs,'regiao');
   const M=topN(cnt(rmo,'motivo'),7).map(x=>x[0]),REG=['SP','Demais Regiões','ES & RJ'];
   const key=r=>r.motivo||r.estado,KS=['Aguardando Atendimento','Em Atendimento','Liberação loja','Peça cliente','Peça em trânsito','Processo cliente'];
   const KC=[C3.blue,C3.navy,'#F4B6A0',C3.purple,'#F2C80F','#3B0A45'];
   const cli=fs.filter(r=>r.own==='Cliente'&&r.motivo).length,eng=fs.length-cli;
   return[...hdr('VISÃO BACKLOG - FIELD SERVICE',FD,{ty:0,th:90,tx:271,tw:691}),
    ch(0,90,382,290,'Chamados - Marcas',pie({legend:false,r:'58%',lf:11,sel:c.sel('marca'),d:MARCAS.map((m,i)=>({n:m,v:rm.filter(r=>r.marca===m).length,c:[C3.blue,C3.navy,C3.orange,C3.purple][i]})).filter(x=>x.v)}),{click:c.on('marca'),ts:17}),
    ln(382,131,1,249),
    ch(391,90,541,290,'Pendentes',bars({hz:1,legend:false,cats:M,sel:c.sel('motivo'),lw:150,af:11,lf:11,gap:'24%',s:[{n:'Pendentes',c:C3.orange,d:by(rmo,M,'motivo',r=>r.length)}]}),{click:c.on('motivo'),ts:17}),
    ln(25,387,880,1),
    ch(0,390,931,300,'Visão Regional',bars({hz:1,total:1,lc:1,cats:REG.map(g=>A.REGL[g]),lw:150,af:10,lf:10.5,gap:'26%',s:KS.map((k,i)=>({n:k,stack:'a',c:KC[i],d:REG.map(g=>rr.filter(r=>r.regiao===g&&key(r)===k).length)}))}),{ts:17}),
    {k:'note',x:303,y:690,w:626,h:29,html:'Backlog Cliente = Soma (Peça cliente + Liberação loja + Processo cliente)',cls:'fn'},
    ln(936,116,1,548),
    ck('EM ATENDIMENTO',fmt(fs.filter(r=>r.estado==='Em Atendimento').length),978,90,249,105),ck('PENDENTE',fmt(fs.filter(r=>r.estado==='Pendente').length),978,221,247,93),
    ck('BACKLOG PRESTADOR',fmt(eng),972,343,246,91),ln(944,455,313,1),
    ck('BACKLOG CLIENTE',fmt(cli),970,469,249,105,'Pendente - Cliente'),ln(944,592,314,1),ck('BACKLOG TOTAL',fmt(fs.length),972,604,246,91)];
 }},
 {n:'Ofensores Field',bg:'w',v:c=>pgOf(c,{T:'FIELD SERVICE',rows:A.fc,fs:1})},
 {n:'SLA Field',bg:'w',v:c=>pgSl(c,{T:'FIELD SERVICE',rows:A.fc,fs:1})},
 {n:'Age Field',bg:'w',v:c=>{
   const o=c.F(A.fs,'age'),REG=['Demais Regiões','ES & RJ','SP'];
   return[...hdr('AGE - FIELD SERVICE',FD,{ty:6,th:86}),
    ch(0,95,1100,623,'AGE',bars({hz:1,lb:1,cats:AGES,sel:c.sel('age'),lw:90,af:11,lf:11,gap:'26%',s:REG.map((g,i)=>({n:A.REGL[g],stack:'a',c:[C3.orange,C3.blue,C3.navy][i],d:by(o.filter(r=>r.regiao===g),AGES,'age',r=>r.length)}))}),{click:c.on('age'),ts:15}),
    ck('TOTAL DE CHAMADOS',fmt(c.F(A.fs).length),1107,115,156,119,null,'nb')];
 }},
 {n:'Consolidado Field',bg:'w',v:c=>pgCo(c,{T:'FIELD SERVICE',D:A.fdd.map(d=>({...d,ab:d.ent})),pend:'Backlog Cliente',pk:'cli'})}
]};

/* ===== Daily rede de farmácias (DASH V3.pbix) ===== */
const RL={'FIELD-SP':'SP','FIELD-RJ':'RJ','FIELD-CO':'CO','FIELD-NO':'NO'},FL=g=>`Field - ${RL[g]}`;
const RCOL={'FIELD-SP':C3.blue,'FIELD-RJ':C3.navy,'FIELD-CO':C3.org2,'FIELD-NO':C3.vio};
const regBtn=(x=14,y=62,w=330)=>({k:'btns',x,y,w,h:32,dim:'reg',opts:B.REGS,lab:RL,all:'Geral',cls:'sm'});
const ST4C=[C3.blue,C3.vio,C3.org2,C3.navy];
const hdB=(t,o={})=>hdr(t,FA,{lw:230,cx:1030,cw:240,...o});
const stsC={'Em atendimento (atribuído)':C3.blue,'Fechado':C3.black,'Pendente':C3.orange,'Solucionado':C3.navy};
const agingF=(rows,t,x,y,w,h,leg)=>{const ag=B.AGEF.filter(a=>rows.some(r=>r.ageF===a));
  return ch(x,y,w,h,t,bars({hz:1,total:1,lb:leg,legend:leg,cats:ag,lw:80,af:10.5,lf:10,gap:'22%',s:B.ST4.map((s,i)=>({n:s,stack:'a',c:ST4C[i],d:by(rows.filter(r=>r.st===s),ag,'ageF',r=>r.length)}))}),{ts:16})};
const slaPr=(rows,t,x,y,w,h,o={})=>ch(x,y,w,h,t,combo(B.PRB,[{n:'Chamados',c:C3.blue,lpos:'inside',box:LB,d:B.PRB.map(p=>rows.filter(r=>r.prio===p).length)},
  {n:o.ln||'% SLA Mês Atual',t:'line',c:C3.navy,lc:C3.navy,lp:'bottom',d:B.PRB.map(p=>okp(rows.filter(r=>r.prio===p))),fmt:o.f||pc2}],{gap:'22%',ymul:o.ym||1.45,y2min:o.y2min??-1.8,y2max:1.08,lf:10.5,af:10.5}),{ts:o.ts||17});
const repB={id:'b',name:'Daily · Rede de farmácias',f:{},pages:[
 {n:'Volume SD',bg:'w',v:c=>{const H=B.hist.sd,m=B.hist.m;
   return[...hdB('VOLUME DE CHAMADOS SERVICE DESK',{ty:0,th:60}),
    {k:'chart',x:11,y:64,w:954,h:322,t:'Entrantes Últimos 6 Meses - Service Desk',cls:'lc',o:lineO(m,[{n:'Abertos',d:H.ab,c:C3.blue,lp:'bottom'},{n:'Total de chamados tratados',d:H.tr,c:C3.navy}],{lo:.6})},
    {k:'chart',x:11,y:406,w:956,h:298,t:'Encerrados Últimos 6 Meses - Service Desk',cls:'lc',o:lineO(m,[{n:'Encerrados',d:H.enc,c:C3.blue}],{legend:false,lo:.6})},
    rk('Total de Entrantes',fmt(sum(H.ab)),986,188,285,140),rk('Total de Encerrados',fmt(sum(H.enc)),986,466,285,135)];}},
 {n:'SLA SD',bg:'w',v:c=>{
   const r=c.F(B.sdt,'prio'),rg=c.F(B.sdt,'gr'),rz=c.F(B.sdt),ok=rz.filter(x=>x.ok).length,G=B.GRS.filter(g=>rg.some(x=>x.gr===g));
   return[...hdB('SLA - SERVICE DESK',{ty:12,th:64,tx:453,tw:464}),
    ch(0,86,800,284,'SLA PRIORIDADE',combo(B.PRB,[{n:'Contagem de Prioridade',c:C3.blue,lpos:'inside',box:LB,d:B.PRB.map(p=>r.filter(x=>x.prio===p).length)},{n:'% SLA Mês Atual',t:'line',c:C3.navy,lc:C3.navy,d:B.PRB.map(p=>okp(r.filter(x=>x.prio===p)))}],{sel:c.sel('prio'),gap:'20%',ymul:1.45,y2min:-2.4,lf:10.5,af:10.5}),{click:c.on('prio'),ts:19}),
    ln(808,124,1,233),
    ch(810,96,470,267,'SLA - GERAL',pie({donut:1,legend:false,one:1,lf:11,d:[{n:'Dentro do prazo',v:ok,c:C3.blue},{n:'Vencido',v:rz.length-ok,c:C3.navy}]}),{ts:19}),
    ln(24,362,1230,1),
    ch(0,366,1280,354,'GR',combo(G,[{n:'GR',c:C3.blue,lpos:'inside',box:LB,d:G.map(g=>rg.filter(x=>x.gr===g).length)},{n:'% SLA Mês Atual',t:'line',c:C3.navy,lc:C3.navy,lp:'top',d:G.map(g=>okp(rg.filter(x=>x.gr===g)))}],{sel:c.sel('gr'),gap:'22%',ymul:1.25,y2min:-1.6,y2max:1.05,lf:10.5,af:11}),{click:c.on('gr'),ts:19})];}},
 {n:'Backlog SD',bg:'w',v:c=>{
   const r=c.F(B.sdb),rg=c.F(B.sdb,'grupo'),rt=c.F(B.sdb,'tipo'),a=s=>r.filter(x=>x.area===s).length;
   const GL={'SD':'TECNOLOGIA > N1 > PRESTADOR-SD','SD-1.5':'TECNOLOGIA > N1 > PRESTADOR-SD-1.5','Plantão TI':'TECNOLOGIA > N1 > Plantão TI'},G=B.GR.filter(g=>rg.some(x=>x.grupo===g));
   return[...hdB('BACKLOG - SERVICE DESK',{ty:22,th:64,tx:432,tw:513}),
    ch(111,100,840,300,'',pie({legend:false,one:1,r:'72%',lf:11.5,sel:c.sel('tipo'),d:['Incidente','Requisição'].map((t,i)=>({n:t,v:rt.filter(x=>x.tipo===t).length,c:[C3.blue,C3.navy][i]}))}),{click:c.on('tipo')}),
    ln(77,416,908,1),
    ch(0,422,986,292,'',bars({hz:1,total:1,lc:1,cats:G.map(g=>GL[g]),lw:300,af:11,lf:11,gap:'30%',s:['Incidente','Requisição'].map((t,i)=>({n:t,stack:'a',c:[C3.blue,C3.navy][i],d:G.map(g=>rg.filter(x=>x.grupo===g&&x.tipo===t).length)}))})),
    ln(994,61,1,655),
    ck('HARDWARE',fmt(a('Hardware')),1050,158,213,105),ck('SISTEMAS',fmt(a('Sistemas')),1050,296,213,95),ck('OUTROS',fmt(a('Outros')),1050,422,213,98),ck('TOTAL DE BACKLOG',fmt(r.length),1050,550,212,98)];}},
 {n:'Chamados SD',bg:'w',v:c=>{
   const D=B.days.filter(d=>d.back!=null),s=c.sel('dia'),pick=s?D.filter(d=>d.dia===s):D;
   return[...hdB('CHAMADOS CONSOLIDADO SD',{ty:16,th:84,tx:279,tw:765}),
    kc(fmt(sum(pick.map(d=>d.ent))),'Total de Chamados Abertos',153,99,315,96,C3.blue),kc(fmt(sum(pick.map(d=>d.sol))),'Total de Chamados Tratados',495,99,312,96,C3.navy),kc(fmt(sum(pick.map(d=>d.mas))),'Total de Massivas',833,99,312,96,'#FF0000'),
    ch(0,228,1280,492,'',bars({cats:D.map(d=>d.dia),sel:s,lb:1,xname:'novembro',gap:'20%',lf:10.5,af:12,ymul:1.25,y2min:0,y2max:Math.max(...D.map(d=>d.back))*1.12,s:[
      {n:'Abertos',stack:'a',c:C3.blue,d:D.map(d=>d.ent),bd:1},{n:'Solucionados + Direcionados',stack:'a',c:'#0A1153',d:D.map(d=>d.sol),bd:1},
      {n:'Backlog',t:'line',y2:1,dash:1,mk:1,c:'#7B2D8E',d:D.map(d=>d.back),box:LB,lfs:10},{n:'Massivas',t:'line',y2:1,dash:1,c:'#EC0719',d:D.map(d=>d.mas),box:['rgba(255,255,255,.55)','#E81123'],lfs:10,lp:'top',ld:1,bpad:[1,3]}]}),{click:c.on('dia')})];}},
 {n:'Solucionados x Direcionados',bg:'w',v:c=>{
   const D=B.days.filter(d=>d.back!=null),s=c.sel('dia'),pick=s?D.filter(d=>d.dia===s):D;
   return[...hdB('DIRECIONADOS X SOLUCIONADOS',{ty:16,th:84,tx:279,tw:765}),
    kc(fmt(sum(pick.map(d=>d.so))),'Total de Chamados Solucionados',323,93,315,96,C3.blue),kc(fmt(sum(pick.map(d=>d.dir))),'Total de Chamados Direcionados',723,88,312,96,C3.navy),
    ch(0,202,1280,518,'',bars({cats:D.map(d=>d.dia),sel:s,lb:1,xname:'novembro',gap:'20%',total:1,lf:10.5,af:12,ymul:2.2,...band(D.map(d=>d.back),1.4,.15),s:[
      {n:'Solucionados',stack:'a',c:C3.blue,d:D.map(d=>d.so)},{n:'Direcionados',stack:'a',c:C3.navy,d:D.map(d=>d.dir)},
      {n:'Backlog',t:'line',y2:1,dash:1,mk:1,c:C3.org2,d:D.map(d=>d.back),box:LB,lfs:10}]}),{click:c.on('dia')})];}},
 {n:'Ofensores SD',bg:'w',v:c=>{
   const rl=c.F(B.sdt,'loja'),L=topN(cnt(rl,'loja'),6).map(x=>x[0]),ST=Object.keys(stsC),rc=c.F(B.sdt,'caa'),CA=topN(cnt(rc,'caa'),5).map(x=>x[0]);
   const rg=c.F(B.sdt,'gr'),G=B.GRS.filter(g=>rg.some(x=>x.gr===g)),rt=c.F(B.sdt),T=topN(cnt(rt,'cpath'),14);
   const stk=(rows,cats,k)=>ST.map(s=>({n:s,stack:'a',c:stsC[s],d:by(rows.filter(r=>r.sts===s),cats,k,r=>r.length)}));
   return[...hdB('OFENSORES - SERVICE DESK',{ty:26,th:63,tx:359,tw:548}),
    ch(0,124,665,308,'LOJAS COM MAIOR NÚMERO DE CHAMADOS',bars({total:1,lc:1,cats:L,sel:c.sel('loja'),af:10,lf:10.5,wrap:1,lw:90,gap:'22%',s:stk(rl,L,'loja')}),{click:c.on('loja'),ts:19}),
    ln(665,155,1,265),
    tbl(678,140,601,286,['Categorias','Chamados'],T.map(([k,v])=>[k,fmt(v)])),
    ln(21,433,1228,1),
    ch(0,446,450,274,'TOP CATEGORIAS OFENSORAS',bars({legend:false,cats:CA,sel:c.sel('caa'),af:10,lf:10.5,wrap:1,lw:80,gap:'22%',s:[{n:'Chamados',c:C3.ind,d:by(rc,CA,'caa',r=>r.length)}]}),{click:c.on('caa'),ts:19}),
    ln(450,458,1,246),
    ch(462,434,816,286,'IMPACTO GR',bars({total:1,lc:1,cats:G,sel:c.sel('gr'),af:10,lf:10,gap:'14%',s:stk(rg,G,'gr')}),{click:c.on('gr'),ts:19})];}},
 {n:'Aging SD',bg:'w',v:c=>{
   const r=c.F(B.sdb),ST=['Em atendimento (atribuído)','Pendente'],SC=[C3.dpur,C3.org2],r12=r.filter(x=>x.ageD),r4=r.filter(x=>x.dd),dd=['1','2','3','4','5','6','7'];
   return[...hdB('AGING - SERVICE DESK',{ty:0,th:86,tx:338,tw:626}),
    ch(11,86,1030,301,'AGING',bars({hz:1,total:1,lb:1,cats:B.AH,lw:80,af:10.5,lf:10,gap:'30%',s:ST.map((s,i)=>({n:s,stack:'a',c:SC[i],d:by(r.filter(x=>x.sta===s),B.AH,'ageH',x=>x.length)}))}),{ts:15}),
    ln(1043,101,1,286),
    ck('PENDÊNCIA DO SOLICITANTE',fmt(r.filter(x=>x.sta==='Pendente').length),1093,81,157,86,null,'s'),ck('BACKLOG ATIVO (PRESTADOR)',fmt(r.filter(x=>x.sta!=='Pendente').length),1093,185,157,92,null,'s'),ck('TOTAL DE CHAMADOS',fmt(r.length),1093,303,157,89,null,'s'),
    ln(49,419,1179,1),
    ch(0,435,515,284,'AGING MAIOR QUE 12H',bars({total:1,lb:1,cats:B.AD,af:10.5,lf:10,gap:'26%',s:ST.map((s,i)=>({n:s,stack:'a',c:SC[i],d:by(r12.filter(x=>x.sta===s),B.AD,'ageD',x=>x.length)}))}),{ts:15}),
    ln(515,447,1,245),
    ch(521,435,758,284,'AGING DETALHADO MAIOR QUE 4 DIAS',bars({lb:1,cats:dd,xname:'novembro',af:10.5,lf:10,ymul:1.25,s:ST.map((s,i)=>({n:s,t:'line',area:1,mk:1,c:SC[i],lc:'#333',lfs:9.5,d:dd.map(d=>r4.filter(x=>x.sta===s&&String(x.dd)===d).length)}))}),{ts:15})];}},
 {n:'Chamados por sistema',bg:'w',v:c=>{
   const s=c.sel('sis')||B.SIS[0],rows=B.oc.filter(r=>r.sis===s),top=[...rows].sort((a,b)=>b.ab-a.ab).slice(0,5),ab=sum(rows.map(r=>r.ab)),so=sum(rows.map(r=>r.so));
   return[{k:'title',x:288,y:24,w:705,h:80,text:`CHAMADOS ${s.toUpperCase()} - SD`},
    {k:'btns',x:990,y:100,w:284,h:200,dim:'sis',opts:B.SIS,col:1,cls:'sm',def:B.SIS[0]},
    ch(288,106,705,259,'',bars({cats:[''],lc:1,gap:'0%',bw:78,lf:10.5,af:10,s:[{n:'Abertos',c:C3.blue,d:[ab]},{n:'Solucionados',c:C3.navy,d:[so]}]})),
    ch(12,374,1250,336,'TOP 5 OCORRÊNCIAS DE CHAMADOS ABERTOS',bars({hz:1,lc:1,cats:top.map(r=>r.path),lw:420,af:10,lf:10.5,gap:'22%',s:[{n:'Abertos',stack:'a',c:C3.blue,d:top.map(r=>r.ab)},{n:'Solucionados',stack:'a',c:C3.navy,d:top.map(r=>r.so)}]}),{ts:20})];}},
 {n:'Volume Field',bg:'w',v:c=>{const H=B.hist.fs,m=B.hist.m;
   return[...hdB('VOLUME DE CHAMADOS FIELD SERVICE',{ty:0,th:61}),
    {k:'chart',x:11,y:74,w:956,h:318,t:'Entrantes Últimos 6 Meses - Field Service',cls:'lc',o:lineO(m,[{n:'Abertos',d:H.ab,c:C3.blue},{n:'Baseline',d:m.map(()=>H.meta),c:'#F98501',dash:1}],{lo:.55})},
    {k:'chart',x:11,y:406,w:956,h:296,t:'Encerrados Últimos 6 Meses - Field Service',cls:'lc',o:lineO(m,[{n:'Encerrados',d:H.enc,c:C3.blue}],{legend:false,lo:.55})},
    rk('Total de Entrantes',fmt(sum(H.ab)),986,188,285,140),rk('Total de Encerrados',fmt(sum(H.enc)),986,466,285,135)];}},
 {n:'SLA Field',bg:'w',v:c=>{
   const r=c.F(B.fc),rg=c.F(B.fc,'reg'),ok=r.filter(x=>x.ok).length;
   return[...hdB('SLA - FIELD SERVICE GERAL',{ty:14,th:66,tx:286,tw:710}),
    slaPr(r,'PRIORIDADE - SLA',1,100,800,284,{ln:'% SLA Atual',ts:19}),
    ln(808,106,1,252),
    ch(800,110,479,255,'SLA - VISÃO GLPI',pie({legend:false,one:1,r:'64%',lf:11,d:[{n:'Dentro do prazo',v:ok,c:C3.blue},{n:'Excedido',v:r.length-ok,c:C3.navy}]}),{ts:19}),
    ln(19,396,1237,1),
    ch(0,400,1280,319,'REGIÃO - SLA',combo(B.REGS.map(FL),[{n:'Contagem de Grupo técnico',c:C3.blue,lpos:'inside',box:LB,d:B.REGS.map(g=>rg.filter(x=>x.reg===g).length)},
      {n:'% SLA Atual',t:'line',c:C3.navy,lc:C3.navy,lp:'bottom',d:B.REGS.map(g=>okp(rg.filter(x=>x.reg===g)))},{n:'% SLA Mês Anterior',t:'line',c:C3.org2,lc:C3.org2,lp:'top',d:B.REGS.map(g=>B.slaAnt[g])}],{sel:c.sel('reg'),gap:'40%',bw:150,ymul:1.6,y2min:-1.2,y2max:1.06,af:11.5}),{click:c.on('reg'),map:Object.fromEntries(B.REGS.map(g=>[FL(g),g])),ts:19})];}},
 {n:'SLA Equipes',bg:'w',v:c=>{
   const T=[['São Paulo',['FIELD-SP']],['Rio de Janeiro',['FIELD-RJ']],['Demais Regiões',['FIELD-CO','FIELD-NO']]],X=[[0,414],[425,432],[859,420]];
   return[...hdB('SLA - FIELD SERVICE GERAL',{ty:4,th:66,tx:293,tw:710}),
    ln(413,107,1,612),ln(849,107,1,612),ln(21,382,1237,1),
    ...T.flatMap(([t,gs],i)=>{const r=B.fc.filter(x=>gs.includes(x.reg)),[x,w]=X[i];
      return[ch(x,80,w,286,t,gaugeT(okp(r)),{ts:24}),slaPr(r,'PRIORIDADE - SLA',x,388,w,332,{ts:15,ym:1.5,y2min:-1.3})]})];}},
 {n:'Backlog Field',bg:'w',v:c=>{
   const fs=c.F(B.fs),rr=c.F(B.fs,'reg'),n=s=>fs.filter(r=>r.st===s).length,R=B.REGS.filter(g=>rr.some(r=>r.reg===g));
   return[...hdB('VISÃO BACKLOG - FIELD',{ty:12,th:70,tx:291,tw:572}),
    ch(34,84,900,302,'VISÃO GERAL',pie({legend:false,one:1,r:'74%',lf:11.5,sel:c.sel('reg'),d:B.REGS.map(g=>({n:FL(g),v:rr.filter(r=>r.reg===g).length,c:RCOL[g]}))}),{click:c.on('reg'),map:Object.fromEntries(B.REGS.map(g=>[FL(g),g])),ts:17}),
    ln(23,386,909,1),
    ch(0,391,955,277,'',bars({hz:1,total:1,lc:1,cats:R.map(FL),lw:100,af:10.5,lf:10.5,gap:'24%',s:B.ST4.map((s,i)=>({n:s,stack:'a',c:ST4C[i],d:R.map(g=>rr.filter(r=>r.reg===g&&r.st===s).length)}))})),
    {k:'note',x:493,y:668,w:461,h:51,html:'*Backlog Prestador = Soma de peça em trânsito, pendente e 1º atendimento',cls:'fn'},
    ln(962,34,1,655),
    ck('*1º ATENDIMENTO',fmt(n('1º Atendimento')),984,90,278,77,null,'s'),ck('*PEÇA EM TRÂNSITO',fmt(n('Peça em Trânsito')),982,183,278,76,null,'s'),ck('*PENDENTE',fmt(n('Pendente')),984,275,278,80,null,'s'),
    ck('*BACKLOG PRESTADOR',fmt(fs.length-n('Pendente Peça')),984,371,278,82,null,'s'),ln(962,472,317,1),
    ck('BACKLOG CLIENTE',fmt(n('Pendente Peça')),982,487,280,98,'Pendente peça - cliente','s'),ln(963,600,310,1),ck('TOTAL DE BACKLOG',fmt(fs.length),984,612,278,100,null,'s')];}},
 {n:'Ofensores Field',bg:'w',v:c=>{
   const g=c.sel('reg'),rg=c.F(B.fc,'gr'),G=topN(cnt(rg,'gr'),12).map(x=>x[0]),rl=c.F(B.fc,'loja'),L=topN(cnt(rl,'loja'),7).map(x=>x[0]),rt=c.F(B.fc);
   const P=topN(cnt(rt.filter(r=>r.per),'per'),5),HW=topN(cnt(rt.filter(r=>r.hw),'hw'),5),ST=['Fechado','Pendente','Solucionado'];
   return[...hdB(g?`OFENSORES - FIELD SERVICE ${RL[g]}`:'OFENSORES - FIELD SERVICE',{ty:14,th:70,tx:286,tw:650,cx:2000}),
    {k:'btns',x:942,y:16,w:336,h:110,dim:'reg',opts:['FIELD-CO','FIELD-RJ','FIELD-NO','FIELD-SP'],lab:Object.fromEntries(B.REGS.map(r=>[r,FL(r)])),cls:'g2'},
    ch(0,130,782,302,'IMPACTO GR',combo(G,[{n:'Contagem de GR',c:C3.blue,d:by(rg,G,'gr',r=>r.length)},{n:'% SLA Atingido',t:'line',c:C3.navy,lc:'#333',lp:'bottom',d:by(rg,G,'gr',okp)}],{sel:c.sel('gr'),gap:'16%',ymul:2.2,y2min:-.4,y2max:1.04,lf:10,af:10,lpf:9.5}),{click:c.on('gr'),ts:19}),
    ln(806,125,1,276),
    ch(807,150,471,283,'TOP INCIDÊNCIAS DE PERIFÉRICOS',bars({legend:false,cats:P.map(x=>x[0]),af:10,lf:10.5,wrap:1,lw:80,gap:'16%',s:[{n:'Chamados',c:C3.navy,d:P.map(x=>x[1])}]}),{ts:17}),
    ln(51,438,1188,1),
    ch(0,446,801,262,'LOJAS COM MAIOR NÚMERO DE CHAMADOS',bars({total:1,lc:1,cats:L,sel:c.sel('loja'),af:9.5,lf:10,wrap:1,lw:100,gap:'22%',s:ST.map(s=>({n:s,stack:'a',c:stsC[s],d:by(rl.filter(r=>r.sts===s),L,'loja',r=>r.length)}))}),{click:c.on('loja'),ts:19}),
    ln(804,442,1,255),
    ch(804,446,474,273,'TOP INCIDÊNCIAS DE HARDWARE',bars({legend:false,cats:HW.map(x=>x[0]),af:10,lf:10.5,wrap:1,lw:80,gap:'16%',s:[{n:'Chamados',c:C3.navy,d:HW.map(x=>x[1])}]}),{ts:17})];}},
 {n:'Peça em trânsito',bg:'w',v:c=>pgPeca(c,'Peça em Trânsito','Peça Em Trânsito','TOTAL PEÇA EM TRÂNSITO',592)},
 {n:'Pendente peças',bg:'w',v:c=>pgPeca(c,'Pendente Peça','Pendente Peça (Envio Cliente)','TOTAL PENDENTE PEÇA (ENVIO CLIENTE)',597)},
 {n:'Aging Field',bg:'w',v:c=>{const fs=B.fs,R=g=>fs.filter(r=>g.includes(r.reg));
   return[...hdB('AGING FIELD SERVICE',{ty:3,th:85,tx:304,tw:681}),
    agingF(fs,'AGING FIELD (GERAL)',0,100,655,319,true),agingF(R(['FIELD-SP']),'AGING FIELD-SP',672,100,607,315,true),
    ln(665,143,1,263),ln(48,417,1181,1),
    agingF(R(['FIELD-RJ']),'AGING FIELD-RJ',0,422,655,298,false),agingF(R(['FIELD-CO','FIELD-NO']),'AGING FIELD-CO/NO',672,422,607,298,false),ln(665,448,1,252)];}},
 {n:'Chamados Field',bg:'w',v:c=>{
   const g=c.sel('reg'),D=g?B.fd[g]:B.fd.all,s=c.sel('dia'),pick=s?D.filter(d=>d.dia===s):D,all=D.flatMap(d=>[d.cli,d.eng]);
   return[...hdB(g?`CHAMADOS - ${RL[g]}`:'CHAMADOS CONSOLIDADO FIELD',{ty:20,th:70,tx:331,tw:640}),regBtn(14,64,330),
    kc(fmt(sum(pick.map(d=>d.ent))),'Soma de Total Abertos',251,109,305,96,C3.blue),kc(fmt(sum(pick.map(d=>d.sol))),'Soma de Total Solucionados',690,109,305,96,C3.navy),
    ch(0,249,1280,471,'',bars({cats:D.map(d=>d.dia),sel:s,lb:1,xname:'novembro',gap:'18%',lf:10.5,af:12,ymul:2.3,y2min:Math.min(...all)-(Math.max(...all)-Math.min(...all))*1.25,y2max:Math.max(...all)+(Math.max(...all)-Math.min(...all))*.35,s:[
      {n:'Abertos',stack:'a',c:C3.blue,d:D.map(d=>d.ent)},{n:'Solucionados',stack:'a',c:C3.navy,d:D.map(d=>d.sol)},
      {n:'Backlog Cliente',t:'line',y2:1,dash:1,mk:1,c:C3.org2,d:D.map(d=>d.cli),box:['#EFEFEF',C3.org2],lfs:10},{n:'Backlog Prestador',t:'line',y2:1,dash:1,mk:1,c:C3.vio,d:D.map(d=>d.eng),box:['#EFEFEF',C3.vio],lfs:10}]}),{click:c.on('dia')})];}},
 {n:'Inventário',bg:'w',v:c=>{
   const I=B.inv,t=k=>sum(I.map(k));
   return[{k:'title',x:304,y:15,w:710,h:70,text:'INVENTÁRIO'},
    {k:'inv',x:16,y:96,w:1248,h:608,I,tot:[t(x=>x.tot),t(x=>x.est),...[0,1,2].map(i=>t(x=>x.e[i])),...[0,1,2].map(i=>t(x=>x.l[i])),...[0,1,2].map(i=>t(x=>x.d[i]))]}];}}
]};
function pgPeca(c,st,t,ct,cx){
  const g=c.sel('reg'),r=c.F(B.fs,'peca').filter(x=>x.st===st),P=topN(cnt(r,'peca'),13).map(x=>x[0]),R=B.REGS.filter(x=>r.some(y=>y.reg===x)),O=['FIELD-CO','FIELD-NO','FIELD-RJ','FIELD-SP'].filter(x=>R.includes(x));
  return[...hdB(g?`PEÇAS - ${RL[g]}`:'PEÇAS - CONSOLIDADO',{ty:16,th:80,tx:356,tw:625}),regBtn(14,64,330),
   ...(r.length?[ch(11,118,1246,470,t,bars({hz:1,total:1,lb:1,cats:P,sel:c.sel('peca'),lw:260,af:10.5,lf:10,gap:'20%',s:O.map(x=>({n:FL(x),stack:'a',c:RCOL[x],d:by(r.filter(y=>y.reg===x),P,'peca',y=>y.length)}))}),{click:c.on('peca'),ts:16}),
     ck(ct,fmt(r.length),cx,603,150,103,null,'s')]:[{k:'title',x:340,y:300,w:600,h:40,text:'SEM PENDÊNCIA DE PEÇA',cls:'s'}])];
}

/* ===== Service Desk · Produtividade (SD).pbix ===== */
const NV='#112B99',OR='#DD961A',RD='#E32D3A';
const slC=a=>{const s=a.filter(r=>!r.open);return s.length?s.filter(r=>r.ok).length/s.length:0};
const pcC=v=>v==null?'':(v*100).toFixed(2).replace('.',',')+'%';
const hc=(t,v,x,y,w,h,o={})=>({k:'hc',t,v,x,y,w,h,...o});
const hzb=(cats,d,o={})=>bars({hz:1,legend:false,cats,sel:o.sel,lw:o.lw||70,af:o.af||10.5,lf:o.lf||10.5,gap:o.gap||'18%',ymul:o.ymul||1.25,s:[{n:o.n||'Valor',c:C3.blue,d,fmt:o.fmt}]});
/* ===== acompanhamento-sd.pbix: resolvidos por analista antes x depois (dados fictícios) ===== */
const AQ=(()=>{let s=66341;const R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const N=25,CUT=13,days=Array.from({length:N},(_,i)=>{const d=i+1,w=new Date(2026,10,d).getDay();return{d,l:String(d).padStart(2,'0')+'/11',we:w===0||w===6,ds:['dom','seg','ter','qua','qui','sex','sáb'][w]}});
  const base=[12,18,9,14,21,7,16,11,8,19,10,13,6,15,9,17,5,12,8,10,7,14,4,11,6,9];
  const drop=[.72,.81,.66,.9,.77,.58,.84,.93,.7,.88,.61,.79,1.05,.86,.74,.69,1.1,.82,.95,.64,.87,.76,1.2,.91,.8,.73];
  const A=base.map((b,i)=>{const n=NOMES[i],v=days.map(x=>{if(R()<.12||(x.d===N&&R()<.5))return 0;const k=x.we?.75:1.05,f=x.d>=CUT?drop[i]:1,p=x.d===N?.24:1;return Math.round(b*k*f*p*(.55+R()*.9))});return{n,v}});
  const sem=days.map(x=>Math.round((x.d===N?11:bi0(R,12,30))));
  function bi0(R,a,b){return a+Math.floor(R()*(b-a+1))}
  const tot=days.map((x,j)=>sum(A.map(a=>a.v[j]))+sem[j]);
  const lig=days.map((x,j)=>Math.round(tot[j]*(x.we?.2:.27)*(.75+R()*.5)));
  return{N,CUT,days,A,sem,tot,lig};})();
const aqSt=a=>{const NA=AQ.CUT-1,ND=AQ.N-AQ.CUT,va=a.v.slice(0,NA),vd=a.v.slice(NA,AQ.N-1),ra=sum(va),rd=sum(vd),aa=va.filter(x=>x>0).length,ad=vd.filter(x=>x>0).length;
  const ma=ra/NA,md=rd/ND,mA=aa?ra/aa:0,mD=ad?rd/ad:0;return{n:a.n,ra,rd,ma,md,mA,mD,dv:md-ma,vp:ra>=10?(md-ma)/ma:null,vpA:ra>=10&&mA?(mD-mA)/mA:null}};
const d1=v=>v.toFixed(1).replace('.',','),sg=v=>(v>0?'+':'')+d1(v),sp=v=>v==null?'':(v>0?'+':'')+(v*100).toFixed(1).replace('.',',')+'%';
const aqHd=(t,sub)=>[...hdB(t,{ty:0,th:50}),{k:'note',cls:'fn',x:230,y:48,w:820,h:34,html:esc(sub)}];
const AQSUB='Fila Service Desk  |  Antes: 01/11 a 12/11 (12 dias)  x  Depois: 13/11 a 24/11 (12 dias)';
const aqK=(v,t,x,w,col,y=92,h=92)=>({k:'kc',cls:'ce',v,t,x,y,w,h,col});
const aqPgs=[
 {n:'Resolvidos por analista',bg:'w',v:c=>{
   const D=AQ.days,T=AQ.tot,NA=AQ.CUT-1,ra=sum(T.slice(0,NA)),rd=sum(T.slice(NA,AQ.N-1)),ma=ra/NA,md=rd/(AQ.N-AQ.CUT);
   const pre=D.map((x,j)=>j<NA?T[j]:null),pos=D.map((x,j)=>j>=NA&&j<AQ.N-1?T[j]:null),par=D.map((x,j)=>j===AQ.N-1?T[j]:null);
   const o=bars({cats:D.map(x=>x.l),af:11,lf:11,gap:'22%',legend:false,ymul:1.12,s:[{n:'Resolvidos antes',stack:'a',c:'#118DFF',d:pre},{n:'Resolvidos depois',stack:'a',c:'#0C0F4A',d:pos},{n:'Dia da extração (parcial)',stack:'a',c:'#BFBFBF',d:par},
     ]});
   o.series.forEach(s=>{if(s.type==='bar'){s.label.position='top';s.label.color='#333';s.label.fontWeight='normal'}});
   const L0=D[0].l,L1=D[NA-1].l,L2=D[NA].l,L3=D[AQ.N-2].l,ml=(a1,b1,v,t)=>[{coord:[a1,v],label:{show:false}},{coord:[b1,v],label:{show:true,position:'insideEndTop',formatter:t,color:'#7B2D8E',fontWeight:'bold',fontSize:f(12),backgroundColor:'rgba(255,255,255,.85)',padding:[f(2),f(4)]}}];
   const mk=(a1,b1,v,t)=>({silent:true,symbol:'none',lineStyle:{color:'#7B2D8E',width:2.4,type:[6,4]},label:{show:true,position:'insideStartTop',formatter:t,color:'#7B2D8E',fontWeight:'bold',fontSize:f(12),backgroundColor:'rgba(255,255,255,.9)',padding:[f(2),f(5)]},data:[[{coord:[a1,v]},{coord:[b1,v]}]]});
   o.series[0].markLine=mk(L0,L1,ma,`Média antes: ${d1(ma)}/dia`);o.series[1].markLine=mk(L2,L3,md,`Média depois: ${d1(md)}/dia`);
   o.series[0].markArea={silent:true,itemStyle:{color:'rgba(17,141,255,.06)'},label:{color:'#118DFF',fontWeight:'bold',fontSize:f(13),position:'insideTop'},data:[[{name:'ANTES',xAxis:L0},{xAxis:L1}]]};
   o.series[1].markArea={silent:true,itemStyle:{color:'rgba(12,15,74,.06)'},label:{color:'#0C0F4A',fontWeight:'bold',fontSize:f(13),position:'insideTop'},data:[[{name:'DEPOIS',xAxis:L2},{xAxis:L3}]]};
   [].concat(o.yAxis)[0].max=Math.max(...T)*1.22;
   return[...aqHd('RESOLVIDOS POR ANALISTA SD',AQSUB),
    aqK(fmt(ra),'Resolvidos antes',40,290,'#118DFF'),aqK(fmt(rd),'Resolvidos depois',346,290,'#0C0F4A'),aqK(d1(ma),'Média antes',652,141,'#118DFF'),aqK(d1(md),'Média depois',801,141,'#0C0F4A'),
    aqK(sg(md-ma),'Variação/dia',958,141,'#E81123'),aqK(sp((md-ma)/ma),'Variação %',1107,141,'#E81123'),
    ch(30,200,1220,456,`Resolvidos por dia (fila) · queda de ${sp((md-ma)/ma).replace('-','')} na média diária do time a partir de 13/11`,o,{ts:14,cls:'lt'}),
    {k:'note',cls:'fn lgd2',x:300,y:654,w:700,h:28,html:[['#118DFF','Resolvidos antes'],['#0C0F4A','Resolvidos depois'],['#BFBFBF','Dia da extração (parcial)'],['#7B2D8E','Média diária do período']].map(([c2,t])=>`<span><i style="background:${c2}"></i>${t}</span>`).join('')},
    {k:'note',cls:'fn sm',x:30,y:684,w:1220,h:30,html:'Resolvidos = status Solucionado ou Fechado, pela data da solução. Fila = grupos SD e SD-1.5. O dia da extração aparece em cinza (parcial) e fica fora das médias.'}];}},
 {n:'Analistas com queda',bg:'w',v:c=>{
   const S=AQ.A.map(aqSt).filter(s=>s.ra+s.rd>3),Q=S.filter(s=>s.dv<0).sort((a,b)=>a.dv-b.dv),w=Q[0];
   const o=bars({hz:1,legend:false,cats:Q.map(s=>s.n),lw:120,af:11,lf:11,gap:'28%',ymul:1.2,s:[{n:'Variação/dia',c:'#0C0F4A',d:Q.map(s=>-s.dv),fmt:v=>'-'+d1(v)}]});
   o.xAxis.inverse=true;o.series[0].label.position='left';o.series[0].data[0].itemStyle={color:'#E81123'};o.grid.left=f(4);o.grid.right=f(10);
   return[...aqHd('ANALISTAS COM QUEDA',AQSUB),
    aqK(`${Q.length} de ${S.length}`,'Analistas com média diária menor',40,380,'#7B2D8E'),aqK(w.n,'Maior redução em resolvidos/dia',450,380,'#E81123'),aqK(sg(w.dv),'Variação/dia do maior caso',860,380,'#E81123'),
    ch(30,200,600,480,'Variação da média diária (só quem caiu)',o,{ts:14,cls:'lt'}),
    {k:'table',hd:'nv',x:650,y:200,w:600,h:480,t:'Analistas com queda',cls:'lt',head:['Analista','Média/dia antes','Média/dia depois','Variação/dia','Variação %'],rows:Q.map(s=>[s.n,d1(s.ma),d1(s.md),d1(s.dv),sp(s.vp)]),num:[1,2,3,4]},
    {k:'note',cls:'fn sm',x:30,y:684,w:1220,h:30,html:'Média em dias corridos do período. Em vermelho, a maior redução em resolvidos por dia. Variação % em branco quando o analista tem menos de 10 resolvidos no período antes.'}];}},
 {n:'Variação por analista',bg:'w',H:980,v:c=>{
   const S=AQ.A.map(aqSt).filter(s=>s.ra+s.rd>3).sort((a,b)=>a.dv-b.dv),cl=(v,t)=>v==null?'':`<span style="color:${v<0?'#E81123':'#1E8E3E'}">${t}</span>`;
   return[...aqHd('VARIAÇÃO POR ANALISTA',AQSUB),
    {k:'table',hd:'nv',x:30,y:91,w:1220,h:858,cls:'vt',head:['Analista','Resolvidos antes','Média/dia antes','Média/dia c/ resolução antes','Resolvidos depois','Média/dia depois','Média/dia c/ resolução depois','Variação/dia','Variação %','Variação % c/ resolução'],
     rows:S.map(s=>[s.n,s.ra||'',s.ra?d1(s.ma):'',s.ra?d1(s.mA):'',s.rd,d1(s.md),d1(s.mD),cl(s.dv,sg(s.dv)),cl(s.vp,sp(s.vp)),cl(s.vpA,sp(s.vpA))]),num:[1,2,3,4,5,6,7,8,9],raw:[7,8,9]},
    {k:'note',cls:'fn sm',x:30,y:950,w:1220,h:30,html:'"c/ resolução" divide só pelos dias em que o analista resolveu ao menos 1 chamado. Fora da tabela: chamados sem analista e nomes com até 3 resolvidos no período.'}];}},
 {n:'Dia a dia por analista',bg:'w',H:920,v:c=>{
   const A=AQ.A.filter(a=>sum(a.v)>3),mx=Math.max(...A.flatMap(a=>a.v));
   const cell=v=>v?`<span style="background:rgba(17,141,255,${(.08+.82*v/mx).toFixed(2)});color:${v/mx>.55?'#fff':'#222'}">${v}</span>`:'';
   return[...hdB('RESOLVIDOS POR ANALISTA POR DIA',{ty:0,th:50}),{k:'note',cls:'fn',x:230,y:48,w:820,h:34,html:'Dados até 25/11/2026 10:15'},
    {k:'table',hd:'nv',x:20,y:91,w:1240,h:798,cls:'hm',head:['Analista',...AQ.days.map(x=>x.l.slice(0,5))],rows:A.map(a=>[a.n,...a.v.map(cell)]),raw:AQ.days.map((_,j)=>j+1)},
    {k:'note',cls:'fn sm',x:20,y:890,w:1240,h:30,html:'Cor mais forte = mais resolvidos no dia. O último dia da base é parcial (dados até a hora da extração). O período depois começa em 13/11.'}];}},
 {n:'Dia da extração',bg:'w',v:c=>{
   const j=AQ.N-1,L=AQ.A.map(a=>[a.n,a.v[j]]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]),ra=sum(L.map(x=>x[1]));
   return[...aqHd('RESOLVIDOS NO DIA DA EXTRAÇÃO','Fila Service Desk  |  25/11/2026 é o dia da extração: dados até 10:15, fora das médias'),
    aqK(fmt(ra),'Resolvidos pelos analistas',40,380,'#118DFF'),aqK(fmt(ra+AQ.sem[j]),'Total da fila no dia',450,380,'#0C0F4A'),aqK(fmt(L.length),'Analistas com resolução no dia',860,380,'#7B2D8E'),
    ch(30,200,760,480,'Resolvidos por analista',bars({hz:1,legend:false,cats:L.map(x=>x[0]),lw:120,af:11,lf:11,gap:'30%',ymul:1.12,s:[{n:'Resolvidos',c:'#118DFF',d:L.map(x=>x[1])}]}),{ts:14,cls:'lt'}),
    aqK(fmt(AQ.sem[j]),'Sem analista atribuído no dia',820,200,'#BFBFBF',200,92),
    {k:'note',cls:'fn sm',x:30,y:684,w:1220,h:30,html:'O dia da extração ainda não está fechado e não entra na comparação antes x depois. Para ver um dia fechado, use a página Dia a dia.'}];}},
 {n:'Ligações por dia',bg:'w',v:c=>{
   const D=AQ.days,T=AQ.tot,L=AQ.lig;
   const o=bars({cats:D.map(x=>x.l),af:10.5,lf:10.5,gap:'30%',lb:1,ymul:2.4,y2min:-Math.max(...T)*.55,y2max:Math.max(...T)*1.12,s:[{n:'Ligações',c:'#118DFF',d:L},{n:'Resolvidos',t:'line',y2:1,c:'#7B2D8E',d:T,lc:'#555',thin:1,sym:'none'}]});
   o.series[1].smooth=true;o.series[1].symbol='circle';o.series[1].symbolSize=2;o.grid.bottom=f(70);o.series[1].label={...o.series[1].label,show:true,position:'top',color:'#555'};[].concat(o.xAxis)[0].axisLabel.rotate=45;o.series[1].label.fontWeight='normal';o.series[0].label.color='#555';o.series[0].label.fontWeight='normal';
   return[...hdB('LIGAÇÕES POR DIA',{ty:0,th:60}),
    ch(30,92,760,590,'Ligações (colunas) x resolvidos da fila (linha)',o,{ts:14,cls:'lt'}),
    {k:'table',hd:'nv',x:810,y:92,w:440,h:590,head:['Dia','Dia da semana','Resolvidos SD','Ligações','Resolvidos por ligação'],rows:D.map((x,j)=>[x.l.slice(0,5),x.ds,fmt(T[j]),fmt(L[j]),(T[j]/L[j]).toFixed(2).replace('.',',')]),
     foot:['Total','',fmt(sum(T)),fmt(sum(L)),(sum(T)/sum(L)).toFixed(2).replace('.',',')],num:[2,3,4]}];}}
];
const repC={id:'c',name:'Service Desk · Produtividade e SLA',f:{},pages:[
 {n:'Dashboard SD',bg:'w',v:c=>{
   const all=c.F(C.rows),H=C.HOJE,o=all.filter(r=>r.open),rp=c.F(C.rows,'prio'),rg=c.F(C.rows,'grupo'),rs=c.F(C.rows,'st').filter(r=>r.open),rc=c.F(C.rows,'cat2').filter(r=>r.open);
   const P=C.PR.map(p=>[p,slC(rp.filter(r=>r.prio===p))]).sort((a,b)=>b[1]-a[1]),G=['SD','SD-1.5'].map(g=>[g,slC(rg.filter(r=>r.grupo===g))]).sort((a,b)=>b[1]-a[1]);
   const ST=['Em atendimento','Pendente'],TC=topN(cnt(rc,'cat2'),5);
   const ven=all.filter(r=>!r.open&&!r.ok).length+o.filter(r=>r.rest<0).length;
   return[...hdB('DASHBOARD - SERVICE DESK',{ty:14,th:70,tx:330,tw:680}),ln(10,100,1270,1),
    hc('ABERTOS HOJE',fmt(all.filter(r=>r.day===H).length),3,115,225,165,{col:NV}),
    hc('VENCE SLA HOJE',fmt(o.filter(r=>r.rest>=0&&r.rest<24).length),236,115,224,165,{col:OR,go:1}),
    hc('SOLUCIONADOS HOJE',fmt(all.filter(r=>r.sday===H).length),466,115,229,165,{col:NV}),
    hc('VENCIDOS HOJE',fmt(o.filter(r=>r.rest<0&&r.rest>=-24).length),703,115,226,165,{col:RD}),
    hc('SLA GERAL (MÊS)',null,3,297,679,320,{hb:'#1A6FC8',hh:52,hs:22}),
    {k:'bgv',v:pcC(slC(all)),sub:'Dentro do prazo - Meta 90%',x:3,y:352,w:679,h:84,col:NV},
    ln(60,442,565,1),
    ch(14,446,336,166,'SLA por Prioridade',hzb(P.map(x=>x[0]),P.map(x=>x[1]),{sel:c.sel('prio'),fmt:pcC,lw:60}),{click:c.on('prio'),ts:15,cls:'lt'}),
    ch(370,446,306,166,'SLA por Grupo Técnico',hzb(G.map(x=>x[0]),G.map(x=>x[1]),{sel:c.sel('grupo'),fmt:pcC,lw:60,gap:'34%'}),{click:c.on('grupo'),ts:15,cls:'lt'}),
    hc('CHAMADOS FORA DO SLA',fmt(o.filter(r=>r.rest<0).length),696,297,231,153,{col:NV,hh:55,hs:15}),
    hc('REQUISIÇÕES',fmt(o.filter(r=>r.tipo==='Requisição').length),696,462,231,153,{col:NV,hh:55,hs:15}),
    {k:'kc',cls:'hz',v:fmt(all.length),t:'Entrantes (mês)',x:12,y:645,w:282,h:56,col:C3.blue},
    {k:'kc',cls:'hz',v:fmt(all.filter(r=>!r.open).length),t:'Solucionados (mês)',x:334,y:645,w:278,h:56,col:NV},
    {k:'kc',cls:'hz',v:fmt(ven),t:'Vencidos (mês)',x:650,y:645,w:278,h:56,col:RD},
    hc('BACKLOG & CATEGORIAS',null,938,115,336,600,{hb:'#F98C1A',hh:60,hs:23}),
    {k:'bgv',v:fmt(o.length),sub:'BACKLOG ATUAL',x:938,y:178,w:336,h:92,col:NV},
    ln(965,280,280,1),
    ch(946,286,322,150,'Backlog por Status',hzb(ST,ST.map(s=>rs.filter(r=>r.st===s).length),{sel:c.sel('st'),lw:90,gap:'26%'}),{click:c.on('st'),ts:15,cls:'lt'}),
    ch(946,470,322,236,'Top Categorias',hzb(TC.map(x=>x[0]),TC.map(x=>x[1]),{sel:c.sel('cat2'),lw:90}),{click:c.on('cat2'),ts:15,cls:'lt'})];
 }},
 {n:'Detalhe SLA',bg:'w',v:c=>{
   const ob=c.F(C.rows,'bk').filter(r=>r.open&&r.bk),T=C.TB,all=c.F(C.rows).filter(r=>r.open);
   const now=new Date(2026,10,19,9,0),p2=n=>String(n).padStart(2,'0'),dt=h=>{const d=new Date(now.getTime()+h*3600e3);return`${p2(d.getDate())}-${p2(d.getMonth()+1)}-${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`};
   const L=all.filter(r=>r.bk).sort((a,b)=>b.rest-a.rest).slice(0,60);
   return[...hdB('DETALHE - SLA',{ty:4,th:60,tx:359,tw:626}),
    {k:'chart',x:4,y:62,w:985,h:300,t:'Tempo de SLA Restante',cls:'lc',click:c.on('bk'),o:bars({legend:false,cats:T,sel:c.sel('bk'),af:12.5,lf:11,ymul:1.18,
      s:[{n:'Chamados',t:'line',c:C3.blue,d:T.map(b=>ob.filter(r=>r.bk===b).length),box:LB,lc:'#333',mk:1,ss:7}]})},
    hc('VENCIDOS HOJE',fmt(all.filter(r=>r.rest<0&&r.rest>=-24).length),1003,64,271,148,{col:RD,hh:52}),
    hc('VENCE SLA HOJE',fmt(all.filter(r=>r.rest>=0&&r.rest<24).length),1003,222,271,148,{col:OR,hh:52}),
    {k:'table',plain:1,hd:'nv',x:0,y:378,w:1280,h:342,head:['ID','Categoria','Prioridade','Grupo técnico','Tempo de SLA Restante','Data SLA','% SLA'],
      rows:L.map(r=>[r.id,r.cat,r.prio,r.grupo,r.bk,dt(r.rest),Math.round(Math.min(1,Math.max(0,1-r.rest/r.slaH))*100)+'%']),num:[6]}];
 }},
 ...aqPgs
]};

/* ---------- Books mensais (recriados a partir dos books em PowerPoint; dados fictícios) ---------- */
const deltas=a=>a.map((v,i)=>i?Math.round((v-a[i-1])*100):null);
const BR=(()=>{let s=48817;return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();
const bi=(a,b)=>a+Math.floor(BR()*(b-a+1));
const pc=(v,d=0)=>(v*100).toFixed(d).replace('.',',')+'%';
const dec=(v,d=1)=>v.toFixed(d).replace('.',',');
const bh=(text,sub)=>({k:'bh',text,sub});
const hx=(x,y,w,h,html,cls='',st='')=>({k:'hx',x,y,w,h,html,cls,st});
const pnl=(x,y,w,h,t,body,cls='')=>hx(x,y,w,h,(t?`<h4>${t}</h4>`:'')+body,'pn '+cls);
const sch=(x,y,w,h,t,o,e={})=>({k:'chart',soft:1,x,y,w,h,t,o,...e});
const rw=(a,cls)=>Object.assign(a,{cls});
const htab=(head,rows,o={})=>{const n=new Set(o.num||[]);return`<table class="ht ${o.cls||''}"><thead><tr>${head.map((h,j)=>`<th class="${n.has(j)?'n':''}">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr class="${r.cls||''}">${r.map((x,j)=>`<td class="${n.has(j)?'n':''}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`};
const blist=(rows,c,cls='')=>`<div class="bl ${cls}">${rows.map(r=>`<div><span>${r[0]}</span><b>${r[1]}</b><i style="--w:${Math.round(r[2]*100)}%;--c:${r[3]||c}"></i></div>`).join('')}</div>`;
const pill=(t,cls)=>`<em class="pil ${cls}">${t}</em>`;
const vchg=(a,b,dir,pp)=>{const v=pp?(b-a)*100:(b-a)/a*100;const cls=!dir||Math.abs(v)<.05?'nu':(v>0)===(dir>0)?'gd':'bd';return`<span class="vr ${cls}">${v<0?'▼':'▲'} ${dec(Math.abs(v),pp?2:1)}${pp?' p.p.':'%'}</span>`};
const donut=(ok,bad,txt,o={})=>{const tf=o.tf||13;return{animationDuration:350,textStyle:{fontFamily:FONT},tooltip:{trigger:'item',confine:true},
  title:{text:txt,left:o.tx||'54%',top:'middle',textStyle:{fontSize:f(tf),fontWeight:'normal',color:'#222',lineHeight:f(tf*1.6),fontFamily:FONT,rich:{b:{fontWeight:'bold',fontSize:f(tf),color:'#222',fontFamily:FONT},t:{fontWeight:'bold',fontSize:f(15),color:'#1F2A3A',fontFamily:FONT,lineHeight:f(30)}}}},
  series:[{type:'pie',radius:o.r||['42%','82%'],center:[o.cx||'28%','54%'],startAngle:90,emphasis:{scale:false},
    label:{position:'inside',color:'#fff',fontWeight:'bold',fontSize:f(12),formatter:p=>Math.round(p.percent)+'%'},labelLine:{show:false},
    data:[{name:o.n1||'Dentro do prazo',value:ok,itemStyle:{color:'#1838E0'}},{name:o.n2||'Vencidos',value:bad,itemStyle:{color:'#5B9BF0'}}]}]}};
/* colunas + linha de SLA pontilhada vermelha por cima, como nos slides */
const slaC=(cats,v,s,col,o={})=>{const lo=Math.min(...s),hi=Math.max(...s);
  return bars({cats,af:o.af||11,lf:11,gap:o.gap||'45%',bw:o.bw||64,lw:o.lw,wrap:o.wrap,lc:1,ymul:o.ymul||2.1,y2min:lo-(o.k||3.1),y2max:hi+.42,
    s:[{n:'Chamados',c:col,d:v,noLeg:1},{n:'SLA',t:'line',y2:1,dash:1,mk:1,c:'#E81123',d:s,fmt:pc,lc:'#333',lp:'top',lfs:10.5}]})};
const mc=(ic,t,v,un,cl,up,L)=>{const mx=Math.max(...L.map(x=>x[1]));return`<div class="mc"><b><i>${ic}</i>${t}</b><span class="${cl}">${v} <small>${un}</small>${up?`<em class="dr ${cl}">${up>0?'▲ alta':'▼ queda'}</em>`:''}</span>${L.map(([n,x,tx],i)=>`<div class="mr"><u>${n}</u><s class="${i?'':'an'}" style="--w:${(x/mx*100).toFixed(1)}%"></s><strong>${tx}</strong></div>`).join('')}</div>`};
/* linha de meta ou baseline de ponta a ponta do gráfico */
const refL=(s,y,txt,c,ty)=>{s.lineStyle={...s.lineStyle,opacity:0};s.markLine={silent:true,symbol:'none',animation:false,lineStyle:{color:c,width:2,type:ty||'solid'},label:{show:true,position:'end',distance:f(6),formatter:txt,color:'#222',fontWeight:'bold',fontSize:f(11)},data:[{yAxis:y}]}};
const cmpP=(ic,t,sub,cards,note)=>`<div class="cph"><i>${ic}</i><div><b>${t}</b><span>${sub}</span></div></div><div class="mcs">${cards}</div>${note?`<p class="cpn">${note}</p>`:''}`;
const daysOf=(y,m)=>{const n=new Date(y,m+1,0).getDate();return Array.from({length:n},(_,i)=>{const w=new Date(y,m,i+1).getDay();return{d:i+1,we:w===0||w===6}})};
const spread=(days,total,wk,we,jit=.25)=>{const w=days.map(d=>(d.we?we:wk)*(1-jit+BR()*2*jit));const s=sum(w);const a=w.map(x=>Math.round(x*total/s));a[a.length-1]+=total-sum(a);return a};
const walk=(n,a,b,lo,hi,noise)=>Array.from({length:n},(_,i)=>{const t=n>1?i/(n-1):1;return Math.max(lo,Math.min(hi,Math.round(a+(b-a)*t+(i&&i<n-1?(BR()*2-1)*noise:0))))});
const wkLab=(o,D)=>{o.xAxis.axisLabel.formatter=(v,i)=>D[i].we?`{w|${v}}`:v;o.xAxis.axisLabel.rich={w:{color:'#E66C37',fontWeight:'bold',fontSize:f(11),textDecoration:'underline'}};return o};
const MS=['Out/26','Nov/26'];
const zs=(c,d,def)=>c.sel(d)||def;
const zb=(dim,opts,def,x=16,y=82,w)=>({k:'btns',x,y,w:w||opts.length*118,h:30,dim,opts,def,cls:'sm'});
const hm=h=>`${String(Math.floor(h)).padStart(2,'0')}:${String(Math.round((h%1)*60)).padStart(2,'0')}`;

/* ===== dados fictícios: rede de farmácias ===== */
{let b=150;K.csd.forEach(d=>{b=Math.max(80,Math.min(330,b+Math.round((d.ent-d.sol-d.dir)*.08)+bi(-28,24)));d.back=b})}
K.volSD[12]=sum(K.csd.map(d=>d.ent));
const DFR={SP:[.42,118,84,37,.95,1],RJ:[.21,52,47,24,.94,-2],CO:[.23,71,55,41,.93,-1],NO:[.14,33,25,18,.95,2]};
const DFD={};
{
  const nd=daysOf(2026,10),dl=[{d:'31 de out',we:false},...nd],n=dl.length;
  for(const r in DFR){const [w,c0,c1,e0]=DFR[r];
    const ent=dl.map(d=>Math.round((d.we?14:61)*w*(.6+BR()*.8))),sol=dl.map(d=>Math.round((d.we?14:64)*w*(.6+BR()*.8)));
    const cli=walk(n,c0,c1,5,350,c0*.045),eng=walk(n,e0,Math.round(e0*.85),3,200,e0*.14);
    if(r==='RJ'){[10,11].forEach(i=>{eng[i]+=bi(6,12);ent[i]+=bi(9,16)})}
    DFD[r]=dl.map((d,i)=>({l:String(d.d),we:d.we,ent:ent[i],sol:sol[i],cli:cli[i],eng:eng[i]}));}
  DFD.Consolidado=DFD.SP.map((x,i)=>{const o={l:x.l,we:x.we,ent:0,sol:0,cli:0,eng:0};for(const r in DFR)for(const k of['ent','sol','cli','eng'])o[k]+=DFD[r][i][k];return o});
  K.volFS[12]=sum(DFD.Consolidado.map(d=>d.ent));
}
const DSLA={Consolidado:[K.slaFS[12],-2],SP:[.95,1],RJ:[.94,-2],CO:[.93,-1],NO:[.95,2]};
const PRI=['P1 - CRÍTICA','P2 - ALTA','P3 - MÉDIA','P4 - BAIXA'];
const DP={
  sd:{cat:{c:['PDV','Balcão','Impressora térmica','Impressora multifuncional','Retire na loja'],v:[1890,705,520,335,240],s:[.95,.96,.93,.94,.97]},ok:4760,bad:250,
    gr:{c:[...Array.from({length:11},(_,i)=>GRN[i]),'Matriz','Delivery'],v:[590,540,505,470,455,430,405,380,350,320,290,210,65],s:[.95,.96,.94,.95,.97,.95,.93,.96,.95,.94,.96,.97,.92]},
    pr:{c:PRI,v:[118,372,3290,1230],s:[.90,.89,.95,.97]},
    vc:[['Sistemas › PDV › Mensagem de erro',52],['Sistemas › PDV › Lentidão na aplicação',31],['Sistemas › Balcão › Cupom de desconto não imprime',24],['Hardware › Impressora térmica › Não imprime',17],['Sistemas › PDV › Cadastro',14]],
    vg:[['Marcos Vieira',38],['Débora Fontes',33],['Ricardo Nogueira',29],['Helena Siqueira',25],['André Cunha',21]],vp:[['MÉDIA',162],['ALTA',41],['BAIXA',35],['CRÍTICA (P1)',12]]},
  fs:{cat:{c:['Sistemas','Hardware','Periférico','Outros'],v:[410,560,365,37],s:[.95,.93,.94,.97]},ok:1290,bad:82,
    gr:{c:Array.from({length:13},(_,i)=>GRN[i]),v:[182,165,150,138,126,115,104,93,82,73,61,47,36],s:[.94,.93,.95,.92,.96,.94,.95,.93,.94,.97,.92,.94,.91]},
    pr:{c:PRI,v:[6,84,1240,42],s:[.83,.89,.94,.95]},
    vc:[['Hardware › Impressora térmica › Não imprime',8],['Periférico › Teclado › Problemas físicos',7],['Hardware › Computador › Não liga',6],['Hardware › Pinpad › Problemas físicos',5],['Periférico › Monitor › Não liga',4]],
    vg:[['Simone Duarte',14],['Sérgio Paiva',12],['Helena Siqueira',10],['Patrícia Melo',9],['Leandro Moura',7]],vp:[['MÉDIA',70],['ALTA',9],['BAIXA',2],['CRÍTICA (P1)',1]]}};
const PRIP={'MÉDIA':['#FFE8A3','#8A5A00'],'ALTA':['#FFD6D6','#C62828'],'BAIXA':['#D9F2E3','#1B7A3A'],'CRÍTICA (P1)':['#ECECEC','#333']};
const T5={
  'PDV':{ab:2050,p:[.76,.20,.04],out:492,sa:[['Field (SP, RJ, CO, NO)',205],['Financeiro (TEF, reembolso)',148],['PDV N2',96],['Outras 9 filas',43]],sc:[['Mensagem de erro',610,520],['Cadastro',455,431],['Lentidão na aplicação',372,291],['Não finaliza venda',214,160],['Vale-troca / voucher',121,38]]},
  'Balcão':{ab:780,p:[.74,.22,.04],out:203,sa:[['Field (CO, RJ, NO, SP)',88],['Balcão N2',62],['Estoque',31],['Outras 11 filas',22]],sc:[['Cupom de desconto não imprime',318,262],['Erro ao finalizar atendimento',132,101],['Busca de produtos',104,88],['Dispensação de controlados',81,44],['Digitalização de documentos',57,39]]},
  'Impressora térmica':{ab:565,p:[.66,.30,.04],out:192,sa:[['Field SP',71],['Field RJ',49],['Field CO',40],['Field NO e outras 2 filas',32]],sc:[['Não imprime',288,181],['Impressão desconfigurada',121,94],['Atolamento de etiquetas',62,41],['Mensagem de erro',40,31],['Problemas físicos',26,9]]},
  'Impressora multifuncional':{ab:352,p:[.91,.07,.02],out:32,sa:[['Fornecedor de impressão',19],['Field (CO, RJ, NO, SP)',9],['Outras 3 filas',4]],sc:[['Não imprime',148,136],['Qualidade de impressão',71,62],['Não digitaliza',58,53],['Perda de configuração',33,31],['Mensagem de erro',22,19]]},
  'Retire na loja':{ab:268,p:[.58,.32,.10],out:113,sa:[['Sistemas N2',52],['Pedidos online',34],['Financeiro',16],['Outras 5 filas',11]],sc:[['Erro na conferência do pedido',141,78],['Acompanhamento de pedidos',48,31],['Atualização de status',36,24],['Consulta de status',22,15],['Priorização de pagamento',9,5]]}};

/* ===== dados fictícios: rede de food service ===== */
const ZM=['ago-26','set-26','out-26','nov-26'];
const ZK={sdS:[.84,.86,.902,.881],fsS:[.88,.87,.853,.897],sdE:[4310,4590,4870,4420],sdO:[2610,2740,2950,2680],fsE:[1480,1390,1560,1430],fsO:[1430,1420,1510,1495]};
const ZSD={},ZFS={};
for(const [k,m,ent,sol,dir,mas,b0,b1] of [['Out/26',9,4870,2950,1860,[7,19,27],44,62],['Nov/26',10,4420,2680,1790,[9,24],62,38]]){
  const D=daysOf(2026,m),E=spread(D,ent,1,.45),So=spread(D,sol,1,.5,.3),Di=spread(D,dir,1,.5,.3),tot=walk(D.length,b0,b1,22,100,20);
  ZSD[k]=D.map((d,i)=>{const pend=Math.max(1,Math.round(tot[i]*(.12+BR()*.22)));return{l:String(d.d),we:d.we,ent:E[i],sol:So[i],dir:Di[i],mas:mas.includes(d.d)?1:0,pend,eng:tot[i]-pend,tot:tot[i]}});}
for(const [k,m,ent,sol,b0,b1] of [['Out/26',9,1560,1510,268,318],['Nov/26',10,1430,1495,318,253]]){
  const D=daysOf(2026,m),E=spread(D,ent,1,.45),So=spread(D,sol,1,.45,.3),tot=walk(D.length,b0,b1,236,341,12);
  ZFS[k]=D.map((d,i)=>{const cli=Math.round(tot[i]*(.28+BR()*.1));return{l:String(d.d),we:d.we,ent:E[i],sol:So[i],cli,eng:tot[i]-cli,tot:tot[i]}});}
const ZB=['Geral','Marca A','Marca B','Marca C'];
const ZT={SD:{Geral:[[2950,.902,.041],[2680,.881,.036]],'Marca A':[[1870,.915,.039],[1640,.889,.034]],'Marca B':[[690,.871,.046],[650,.862,.041]],'Marca C':[[390,.895,.042],[390,.879,.036]]},
  FS:{Geral:[[1510,.853,.061],[1495,.897,.044]],'Marca A':[[1080,.862,.060],[1050,.905,.043]],'Marca B':[[270,.826,.066],[285,.872,.049]],'Marca C':[[160,.838,.059],[160,.889,.041]]}};
const ZPS={SD:[[.86,.83],[.89,.87],[.92,.90],[.90,.88]],FS:[[.81,.87],[.84,.88],[.85,.90],[.87,.91]]};
const ZCC={SD:{Geral:['PDV','Totem','PC da gerência','KDS','Relógio de ponto'],'Marca A':['PDV','Totem','KDS','PC da gerência','Relógio de ponto'],'Marca B':['PDV','Câmera – CFTV','Canais digitais','Internet','Pinpad'],'Marca C':['Totem','PDV','PC da gerência','Impressora fiscal','KDS']},
  FS:{Geral:['PDV','KDS','Totem','CFTV','Impressora fiscal'],'Marca A':['PDV','KDS','Totem','CFTV','Impressora fiscal'],'Marca B':['Impressora de etiqueta','PDV','Câmera – CFTV','Internet','Impressora fiscal'],'Marca C':['Totem','PDV','KDS','CFTV','Tempo de entrega']}};
const ZSL={SD:{},FS:{}};
for(const k of['SD','FS'])for(const b of ZB){ZSL[k][b]=ZT[k][b].map(([T,s,re])=>{
  const sh=k==='SD'?[.04,.13,.29,.54]:[.06,.19,.41,.34],pv=sh.map(x=>Math.max(1,Math.round(T*x*(.85+BR()*.3)))),cl=v=>Math.max(.4,Math.min(1,v));
  return{T,ok:Math.round(T*s),bad:T-Math.round(T*s),re:Math.round(T*re),pv,ps:pv.map(()=>cl(s+(BR()-.5)*.22)),cc:ZCC[k][b],cv:[.36,.17,.11,.07,.05].map(x=>Math.round(T*x*(.85+BR()*.3))),cs:[0,0,0,0,0].map(()=>cl(s+(BR()-.5)*.18))}})}
const ZOF={SD:[['PDV',1085,960],['Totem',412,385],['KDS',236,248],['PC da gerência',172,181],['Relógio de ponto',128,104],['Impressora fiscal',117,98],['CFTV',81,90],['Delivery',96,85],['Tempo de entrega',52,58],['Servidor',64,49]],
  FS:[['PDV',398,372],['KDS',205,226],['Totem',231,214],['CFTV',132,118],['Impressora fiscal',97,104],['Menu board',84,71],['PC da gerência',62,69],['Tempo de entrega',51,43],['Relógio de ponto',38,34],['Aplicativo de pedidos',22,27]]};
const ZREC={SD:'<b>Loja 2208 · Estação:</b> 17 chamados em Out/26 → 9 em Nov/26.<br>É a única que ficou no top 5 nos dois meses; a causa principal foi o totem.',FS:'Duas das cinco lojas de outubro voltaram ao top 5 em novembro e entraram na lista de visita preventiva.'};
const ZTMR={SD:{tot:2680,p:[['P1 - 1h',1,.92],['P2 - 2h',2,1.75],['P3 - 4h',4,4.6],['P4 - 8h',8,7.2]],ac:{2:['Fila concentrada no início do turno','Redistribuir a escala nos horários de maior volume','Supervisão SD','Fev/27']}},
  FS:{tot:1495,p:[['P1 - 4h',4,3.4],['P2 - 8h',8,7.1],['P3 - 12h',12,13.2],['P4 - 24h',24,20.5]],ac:{2:['Espera por liberação de acesso em shopping','Agendar a visita antes da abertura da loja','Coordenação Field','Fev/27']}}};
const BAIR=['Centro','Shopping Norte','Shopping Sul','Aeroporto','Av. Principal','Rodoviária','Shopping Leste','Shopping Oeste','Bairro Alto','Praça Central','Terminal','Shopping Park','Via Expressa','Orla','Estação'];
const ZLJ={};
for(const k of['SD','FS'])for(const m of MS){const reg={};
  for(const [r,a] of[['SP',10],['RJ',8],['DR',6]])reg[r]=Array.from({length:5},(_,i)=>{const t=Math.max(a+6-i*2-bi(0,2),5),p=[.35,.12,.08,.25].map(x=>Math.round(t*x*(.4+BR()*1.2)));p.push(Math.max(0,t-sum(p)));return[`Loja ${bi(1100,2999)} · ${BAIR[bi(0,BAIR.length-1)]}`,...p]}).sort((x,y)=>sum(y.slice(1))-sum(x.slice(1)));
  ZLJ[k+m]=reg;}
const ZTOP={SD:[['PDV','Venda não finaliza',960],['Totem','Tela travada',385],['KDS','Pedido não aparece',248],['PC da gerência','Lentidão',181],['Relógio de ponto','Sem comunicação',104],['Impressora fiscal','Não imprime',98],['CFTV','Imagem congelada',90],['Delivery','Pedido duplicado',85],['Tempo de entrega','Monitor parado',58],['Servidor','Reinício inesperado',49]],
  FS:[['PDV','Não liga',372],['KDS','Tela apagada',226],['Totem','Impressora do totem',214],['CFTV','Gravador offline',118],['Impressora fiscal','Troca de cabeça',104],['Menu board','Tela sem imagem',71],['PC da gerência','Não liga',69],['Tempo de entrega','Cabo rompido',43],['Relógio de ponto','Leitor com defeito',34],['Aplicativo de pedidos','Tablet não carrega',27]]};

const ZAT=['PINPAD','TECLADO KDS','KDS','PDV','IMPRESSORA FISCAL','CÂMERA BULLET','GAVETA DE DINHEIRO','CÂMERA DOME','DVR 16 CANAIS','MINI PC','PDV TOUCH','SWITCH','IMPRESSORA DE ETIQUETA','MONITOR 19 POL','SERVIDOR','PC GERÊNCIA','MONITOR TV 32 POL','MONITOR TV 49 POL','DISPLAY PDV','TABLET','MEMÓRIA RAM','TOTEM','IMPRESSORA LASER','MODEM 4G','HD 1 TB','LEITOR DE CÓDIGO','NOTEBOOK','HEADSET','ACCESS POINT','MOUSE','TECLADO CONVENCIONAL','CONVERSOR','TELA TOUCH 21 POL','FONTE ATX','NOBREAK','CABO HDMI','ROTEADOR','CPU','TELA TOUCH 32 POL','SCANNER','LEITOR BIOMÉTRICO','ESTABILIZADOR','IMPRESSORA TÉRMICA','RELÓGIO DE PONTO','TECLADO NUMÉRICO']
  .map((n,i)=>[n,[0,1,2].includes(i%7)?bi(1,40):i%5===0?bi(60,200):bi(0,12)]);

/* ===== construtores de página reaproveitados ===== */
const slaQ=(D,t)=>[bh(t),
  sch(16,86,700,300,'SLA – Categorias Ofensoras',slaC(D.cat.c,D.cat.v,D.cat.s,'#1530F0',{lw:120,wrap:1})),
  sch(726,86,538,300,'Chamados – SLA',donut(D.ok,D.bad,`{b|Dentro do prazo:} ${D.ok} (${pc(D.ok/(D.ok+D.bad))})\n{b|Vencidos:} ${D.bad} (${pc(D.bad/(D.ok+D.bad))})`)),
  sch(16,396,700,300,'SLA – GR',slaC(D.gr.c,D.gr.v,D.gr.s,'#1530F0',{af:10,lw:50,wrap:1,gap:'30%',bw:24})),
  sch(726,396,538,300,'SLA – Prioridade',slaC(D.pr.c,D.pr.v,D.pr.s,'#5B21E6',{bw:46,af:10.5}))];
const estudo=(D,t)=>{const tc=sum(D.vc.map(x=>x[1])),tg=sum(D.vg.map(x=>x[1])),tot=D.ok+D.bad;
  return[bh(t),
    pnl(16,86,700,300,'Top 5 Categorias com SLA Violado',htab(['Estrutura da Categoria Ofensora','Chamados'],[...D.vc,rw(['Subtotal ofensores atendidos',tc],'sub'),rw([`↗ As categorias listadas representam ${pc(tc/D.bad,2)} dos chamados vencidos.`,''],'nt')],{num:[1]})),
    pnl(726,86,538,300,'Top 5 GR com SLA Violada',htab(['Gerentes Regionais (GR)','Chamados'],[...D.vg,rw(['Subtotal ofensores GR',tg],'sub'),rw([`Os GRs listados representam ${pc(tg/D.bad,2)} dos chamados vencidos.`,''],'nt')],{num:[1]})),
    sch(16,396,700,300,'',donut(D.ok,D.bad,`{t|Status geral dos chamados}\nChamados dentro do prazo: {b|${fmt(D.ok)} (${pc(D.ok/tot)})}\nChamados fora do prazo (vencidos): {b|${fmt(D.bad)} (${pc(D.bad/tot)})}`,{tx:'4%',cx:'82%',r:['40%','70%']})),
    pnl(726,396,538,300,'Prioridades dos chamados vencidos',htab(['Nível de Prioridade','Chamados'],[...D.vp.map(([p,v])=>[`<em class="pil" style="background:${PRIP[p][0]};color:${PRIP[p][1]}">${p}</em>`,v]),rw(['⚠ A prioridade média concentra o maior número de vencidos do mês.',''],'nt')],{num:[1]}))];};
const tipoAt=(D,t)=>{
  const o={animationDuration:350,textStyle:{fontFamily:FONT},tooltip:{trigger:'item',confine:true},series:[0,1].map(j=>({type:'pie',radius:'80%',center:['50%','52%'],startAngle:90,silent:!!j,emphasis:{scale:false},
    data:[{name:'Requisição',value:D.req,itemStyle:{color:'#5B9BF0'}},{name:'Incidente',value:D.inc,itemStyle:{color:'#1838E0'}}],
    label:j?{position:'inside',color:'#fff',fontSize:f(11),formatter:p=>Math.round(p.percent)+'%'}:{color:'#222',fontSize:f(12),formatter:p=>`${p.name} (${fmt(p.value)})`},labelLine:{show:!j,length:f(6),length2:f(6)}}))};
  const tb=(L,h,cls)=>htab([h,'Chamados'],L.map(([a,b])=>[a,b]),{num:[1],cls:'c gr '+cls});
  return[bh(t),pnl(16,86,1248,606,'',''),{k:'chart',plain:1,x:420,y:92,w:440,h:204,o},
    hx(30,296,600,30,'Incidente','st2'),hx(650,296,600,30,'Requisição','st2'),
    hx(30,330,600,176,tb(D.ti,'Top 5 categorias (incidente)','')),hx(650,330,600,176,tb(D.tr,'Top 5 categorias (requisição)','')),
    hx(30,510,600,176,tb(D.vi,'Top 5 categorias com SLA violado (incidente)','rd')),hx(650,510,600,176,D.vr?tb(D.vr,'Top 5 categorias com SLA violado (requisição)','rd'):D.note,D.vr?'':'tx c')];};

/* ===== Book 1 · rede de farmácias (book mensal nov/26) ===== */
const bookA={id:'k',name:'Rede de farmácias',cli:'Rede de farmácias',book:1,f:{},pages:[
 {n:'Performance SLA',v:c=>{
   const d=deltas(K.slaG);
   return[bh('Performance SLA – 2025/2026'),
    {k:'chart',x:16,y:86,w:1248,h:600,soft:1,o:(()=>{const o=bars({cats:K.m13,y2min:0,y2max:1.25,gap:'22%',af:15,lf:12,lgf:15,lb:1,s:[
      {n:'Service Desk',c:'#5B9BD5',d:K.slaSD,fmt:v=>pct(v,0)},{n:'Field Service',c:'#141C52',d:K.slaFS,fmt:v=>pct(v,0)},{n:'SLA - Geral',c:'#A5A5A5',d:K.slaG,fmt:v=>pct(v,0)},
      {n:'Variação',t:'line',y2:1,c:'transparent',noLeg:1,d:K.slaG.map(v=>1.12),lc:'#222',fmt:(v)=>'',lab:false},
      {n:'Meta 90%',t:'line',dash:1,noLeg:1,c:'#1E9E4A',d:K.m13.map(()=>.90),lab:false}]});
      o.yAxis[0]={type:'value',show:false,min:0,max:1.2};o.series[4].yAxisIndex=0;o.series[4].lineStyle={color:'#1E9E4A',width:3,type:[10,6]};
      o.graphic=[{type:'line',right:f(96),top:f(10),shape:{x1:0,y1:0,x2:f(26),y2:0},style:{stroke:'#1E9E4A',lineWidth:3}},{type:'text',right:f(14),top:f(3),style:{text:'Meta 90%',fill:'#1E9E4A',font:`bold ${f(13)}px ${FONT}`}}];
      const G=K.slaG,MX=G.map((v,i)=>Math.max(v,K.slaSD[i],K.slaFS[i]));
      o.series[3]={type:'custom',name:'Variação',yAxisIndex:0,z:6,silent:true,tooltip:{show:false},data:K.m13.map((_,i)=>[i,G[i]]),renderItem:(p,api)=>{const i=p.dataIndex;if(!i)return null;
        const off=.26*api.size([1,0])[0],A=api.coord([i-1,G[i-1]]),B=api.coord([i,G[i]]),x0=A[0]+off,x1=B[0]+off,y0=A[1]-f(20),y1=B[1]-f(20),L=api.coord([i,Math.max(MX[i-1],MX[i])])[1]-f(i%2?44:30),t=`${d[i]>0?'+':''}${d[i]}%`;
        return{type:'group',children:[{type:'polyline',shape:{points:[[x0,y0],[x0,L],[x1,L],[x1,y1-f(6)]]},style:{stroke:'#111',lineWidth:1.3,fill:null}},
          {type:'polygon',shape:{points:[[x1-f(4),y1-f(7)],[x1+f(4),y1-f(7)],[x1,y1]]},style:{fill:'#111'}},
          {type:'text',x:(x0+x1)/2,y:L,style:{text:t,align:'center',verticalAlign:'middle',fill:'#111',font:`bold ${f(10.5)}px ${FONT}`,backgroundColor:'#fff',borderColor:'#111',borderWidth:1,borderRadius:f(9),padding:[f(2),f(6)]}}]}}};
      o.grid.top=f(30);o.grid.bottom+=f(16);o.legend.bottom=f(2);return o})()}];
 }},
 {n:'Performance de SLA',v:c=>{
   const m3=K.m13.slice(-3),sd=K.slaSD.slice(-3),fs=K.slaFS.slice(-3),g=K.slaG.slice(-3);
   const so=[[5210,1490],[4980,1415],[sum(K.csd.map(d=>d.sol)),sum(DFD.Consolidado.map(d=>d.sol))]];
   const o1=bars({cats:m3,af:12,lf:10.5,gap:'30%',bw:46,s:[{n:'Service Desk',c:'#5B9BD5',d:sd,fmt:v=>pc(v)},{n:'Field Service',c:'#141C52',d:fs,fmt:v=>pc(v)},{n:'SLA - Geral',c:'#A5A5A5',d:g,fmt:v=>pc(v)},{n:'Meta',t:'line',c:'#86C06C',thin:1,noLeg:1,lab:false,sym:'none',d:m3.map(()=>.90)}]});
   Object.assign(o1.legend,{orient:'vertical',left:'right',top:'middle',icon:'rect'});o1.grid.right=f(150);
   refL(o1.series[3],.90,'Meta 90%','#4FA83D');
   const o2=bars({cats:m3,af:12,lf:10.5,gap:'40%',bw:62,s:[{n:'Service Desk',c:'#1530F0',d:so.map(x=>x[0])},{n:'Field Service',c:'#141C52',d:so.map(x=>x[1])},{n:'Baseline (Field Service)',t:'line',c:'#F08A3C',thin:1,lab:false,sym:'none',d:m3.map(()=>1500)}]});
   Object.assign(o2.legend,{orient:'vertical',left:'right',top:0,icon:'rect'});o2.grid.right=f(180);o2.series[2].lineStyle.type=[6,4];
   refL(o2.series[2],1500,'1.500','#F08A3C',[6,4]);
   const dS=Math.round((sd[2]-sd[1])*100),dF=Math.round((fs[2]-fs[1])*100),vS=so[2][0]-so[1][0],vF=so[2][1]-so[1][1];
   const sg2=v=>(v>0?'+':v<0?'−':'')+fmt(Math.abs(v)),sl=(ic,t,v,x,y)=>mc(ic,t,sg2(v),'p.p.',v<0?'bd':v>0?'gd':'vb',v,[['Out',x,pc(x)],['Nov',y,pc(y)]]);
   const vl=(ic,t,v,x,y)=>mc(ic,t,sg2(v),'chamados',v<0?'bd':v>0?'gd':'vb',v,[['Out',x,fmt(x)],['Nov',y,fmt(y)]]);
   return[bh('Performance de SLA'),
    sch(12,84,626,300,'SLA – Geral (Último Trimestre)',o1),sch(12,396,626,288,'Total de Chamados Solucionados',o2),
    pnl(648,84,620,232,'',cmpP('%','Comparativo – SLA','Out/2026 x Nov/2026 (SLA)',sl('SD','SLA Service Desk',dS,sd[1],sd[2])+sl('FS','SLA Field Service',dF,fs[1],fs[2])),'cmpx'),
    hx(648,324,620,62,'<p>A fila segue a <b>prioridade</b> e o <b>tempo em aberto</b> de cada chamado. Casos que param a loja passam na frente.</p>','pn cpb'),
    pnl(648,396,620,288,'',cmpP('▤','Comparativo – Volume de chamados solucionados','Out/2026 x Nov/2026 (Chamados)',vl('SD','Chamados Service Desk',vS,so[1][0],so[2][0])+vl('FS','Chamados Field Service',vF,so[1][1],so[2][1])),'cmpx')];
 }},
 {n:'Volume de chamados',v:c=>{const nf=DFD.Consolidado,ent=sum(nf.map(d=>d.ent)),sol=sum(nf.map(d=>d.sol));
   return[bh('Volume de Chamados – 2025/2026'),
   {k:'stat',x:60,y:90,w:300,h:76,t:'Total Service Desk',v:fmt(sum(K.volSD))},{k:'stat',x:380,y:90,w:300,h:76,t:'Total Field Service',v:fmt(sum(K.volFS))},
   hx(700,96,2,64,'','vln'),{k:'stat',x:760,y:90,w:420,h:76,t:'Total Geral (Chamados)',v:fmt(sum(K.volSD)+sum(K.volFS))},
   {k:'chart',x:16,y:176,w:1248,h:512,soft:1,o:bars({cats:K.m13,af:15,lf:13,lgf:15,lb:1,gap:'26%',s:[{n:'Service Desk',c:PB.cobalt,d:K.volSD},{n:'Field Service',c:'#141C52',d:K.volFS}]})}];}},
 {n:'Plano de ação – SD',v:c=>{
   const tl=(x,t,v,s,bg)=>hx(x,116,292,88,`<small>${t}</small><b>${v}</b><span>${s}</span>`,'tlx',`--bg:${bg}`);
   const R=[['SD1','Revisar os <b>modelos de resposta</b> dos dez motivos mais abertos do mês.','Supervisão SD','22/01/2027'],
    ['SD2','Sugerir a <b>categoria do chamado</b> por palavra-chave já na abertura.','Camila Rocha','29/01/2027'],
    ['SD3','Fazer um <b>plantão de dúvidas</b> quinzenal com o time de sistemas.','Ana Souza','15/01/2027'],
    ['SD4','Medir o tempo entre a abertura e a <b>primeira resposta</b>, por turno.','Bruno Lima','04/12/2026','ok'],
    ['SD5','Colocar um <b>painel de fila e SLA</b> na TV da operação.','Diego Martins','09/12/2026','ok'],
    ['SD6','Juntar as <b>categorias duplicadas</b> no formulário de abertura.','Eduarda Alves','05/02/2027'],
    ['SD7','Montar <b>pesquisa curta</b> com os gerentes de loja sobre o atendimento.','Felipe Costa / Ana Souza','12/02/2027'],
    ['SD8','Criar <b>rodízio de revisão</b> dos chamados parados há mais de 5 dias.','Supervisão SD','10/12/2026','at']];
  return[bh('PLANO DE AÇÃO – SERVICE DESK'),hx(900,80,330,22,'Acompanhamento e Status das Entregas','pah'),
    tl(44,'☰ Ações','8','no mês','#0679C0'),tl(350,'◷ Concluídas','2','25% das ações','#18233A'),tl(656,'Em atraso','1','prazo vencido','#64219A'),tl(962,'Conclusão','58%','média do % concluído','#0E7C98'),
    hx(43,216,1222,472,htab(['Cliente','ID','Frente','O que','Quem','Prazo','Status'],R.map(r=>['Farmácias',`<b>${r[0]}</b>`,'Service Desk',r[1],r[2],r[3],r[4]==='ok'?pill('✔ Concluída','gd'):r[4]==='at'?pill('! Em atraso','rd'):pill('▶ Em andamento','pr')]),{cls:'pa pa3'}),'')];
 }},
 {n:'Chamados Service Desk',v:c=>{
   const D=K.csd,te=sum(D.map(d=>d.ent)),ts=sum(D.map(d=>d.sol)),td=sum(D.map(d=>d.dir)),ti=sum(D.map(d=>d.inc));
   const st=(x,w,t,v)=>({k:'stat',x,y:84,w,h:80,t,v});
   const o=bars({cats:D.map(d=>d.l),gap:'22%',af:12,lf:11,lgf:14,lb:1,xname:'Novembro',...band(D.map(d=>d.back),3.2,.25),ymul:1.55,s:[
     {n:'Incidentes',stack:'a',c:'#E81123',d:D.map(d=>d.inc)},{n:'Entrantes',stack:'a',c:'#24103F',d:D.map(d=>d.ent)},
     {n:'Solucionados',stack:'a',c:'#1530F0',d:D.map(d=>d.sol)},{n:'Direcionados',stack:'a',c:'#8C8C8C',d:D.map(d=>d.dir),lab:true},
     {n:'Backlog',t:'line',y2:1,c:'#222',d:D.map(d=>d.back),lc:'#222',lfs:11,thin:1}]});
   const gd=o.series.find(s=>s.name==='Direcionados');gd.label.position='top';gd.label.color='#fff';gd.label.backgroundColor='#8C8C8C';gd.label.padding=[f(1.5),f(3)];gd.label.borderRadius=f(2);gd.label.fontSize=f(9.5);
   const bl=o.series.find(s=>s.name==='Backlog');bl.lineStyle.type=[6,4];bl.lineStyle.width=1.5;bl.symbolSize=f(5);
   o.xAxis.axisLabel.formatter=(v,i)=>D[i].we||i===0?`{w|${v}}`:v;o.xAxis.axisLabel.rich={w:{color:'#E66C37',fontWeight:'bold',fontSize:f(12),textDecoration:'underline'}};
   return[bh('CHAMADOS SERVICE DESK'),
    st(60,260,'CHAMADOS TRATADOS',fmt(te)),st(330,250,'SOLUCIONADOS',`${fmt(ts)} / ${pc(ts/te,2)}`),st(590,250,'DIRECIONADOS',`${fmt(td)} / ${pc(td/te,2)}`),
    st(842,280,'TOTAL DE INCIDENTES',fmt(ti)),st(1110,120,'SLA',pc(K.slaSD[12])),hx(1200,92,60,24,`+${Math.round((K.slaSD[12]-K.slaSD[11])*100)}%`,'dl gd'),
    {k:'chart',x:16,y:170,w:1248,h:520,soft:1,o}];
 }},
 {n:'Diário de bordo',v:c=>{const H=['Data','Atividade','Descrição do problema','Total de chamados','Chamado pai','Início','Fim'];
   return[bh('DIÁRIO DE BORDO'),
    hx(24,100,940,196,htab(H,[['04/11/2026','Consulta de preços','Respostas lentas','37','7730118','15:35','16:55'],['17/11/2026','Etiquetas','Fila de emissão parada','58','7738264','09:20','11:10'],['25/11/2026','Fidelidade','Pontos não creditados','29','7745907','13:25','14:35']],{cls:'c gr bg'})),
    hx(24,318,940,96,htab(H,[['12/11/2026','Portal de chamados','Manutenção fora do horário','—','—','—','—']],{cls:'c gr bg'})),
    pnl(990,100,266,92,'',`<div class="badge"><i>✕</i><span>Total de incidentes</span>${pill('4 incidentes','rd')}</div>`),
    pnl(990,206,266,420,'Gestão de incidentes','<ul class="gl"><li>Todos os incidentes têm causa e responsável registrados.</li><li>As lojas afetadas foram avisadas no início e no fim de cada caso.</li><li>Os chamados repetidos foram ligados ao chamado pai e fechados juntos.</li></ul>')];}},
 {n:'Service Desk / SLA',v:c=>slaQ(DP.sd,'SERVICE DESK / SLA')},
 {n:'Ofensores SD – detalhado',v:c=>estudo(DP.sd,'OFENSORES NOVEMBRO / SLA – ESTUDO DETALHADO')},
 {n:'Tipo de atendimento',v:c=>tipoAt({inc:3870,req:1140,
   ti:[['Sistemas › PDV › Mensagem de erro',598],['Sistemas › PDV › Lentidão na aplicação',365],['Sistemas › Balcão › Cupom de desconto não imprime',311],['Hardware › Impressora térmica › Não imprime',282],['Hardware › Impressora multifuncional › Não imprime',145]],
   tr:[['Sistemas › PDV › Cadastro',448],['Sistemas › PDV › Reset de senha de usuário',141],['Sistemas › PDV › Usuário bloqueado',96],['Sistemas › PDV › Alteração de usuário',62],['Sistemas › Reset de senha de rede',37]],
   vi:[['Sistemas › PDV › Mensagem de erro',52],['Sistemas › PDV › Lentidão na aplicação',31],['Sistemas › Balcão › Cupom de desconto não imprime',24],['Hardware › Impressora térmica › Não imprime',17],['Sistemas › Balcão › Busca de produtos',12]],
   vr:[['Sistemas › PDV › Cadastro',14],['Sistemas › PDV › Usuário bloqueado',6],['Sistemas › PDV › Reset de senha de usuário',5],['Acessos › Pasta de rede',3],['Acessos › VPN',2]]},'TIPO DE ATENDIMENTO')},
 {n:'Reincidência de reabertura',v:c=>{const kc2=(x,w,t,v,s,cls='')=>pnl(x,156,w,132,'',`<small>${t}</small><b>${v}</b><span>${s}</span>`,'rk '+cls);
   const P=[['PDV','13 · 38%',.38],['Impressora térmica','7 · 21%',.21],['Balcão','5 · 15%',.15],['Impressora multifuncional','4 · 12%',.12],['Retire na loja','2 · 6%',.06],['Outros 3 itens','3 · 9%',.09,'#A6AEBB']];
   const T=[['PDV › Lentidão na aplicação',17,5],['Impressora térmica › Não imprime',14,4],['PDV › Mensagem de erro',13,4],['Balcão › Cupom de desconto não imprime',10,3],['Impressora multifuncional › Não digitaliza',7,2]];
   return[bh(''),hx(86,80,1108,58,'REINCIDÊNCIA DE REABERTURA','bigt'),kc2(86,262,'Chamados reabertos 3+ vezes','34','4,8% dos reabertos'),kc2(368,262,'Reaberturas acumuladas','121','média de 3,6 por chamado'),
    pnl(650,156,262,132,'',`<small>Por nº de reaberturas</small><div class="sb">${[[22,'#1838E0'],[8,'#E8833A'],[4,'#C9CDD3']].map(([v,c2])=>`<i style="flex:${v};background:${c2}">${v}</i>`).join('')}</div><div class="lgd"><span style="--c:#1838E0">3x</span><span style="--c:#E8833A">4x</span><span style="--c:#C9CDD3">5 a 7x</span></div>`,'rk'),
    kc2(932,262,'Maior ofensor','PDV','13 chamados (38%)','or'),
    pnl(86,312,496,370,'POR SISTEMA / EQUIPAMENTO',blist(P,'#E8833A'),'up'),
    pnl(604,312,590,370,'TOP 5 CATEGORIAS',blist(T.map(([n,r,ch])=>[n,`${r} reab. · ${ch} chamados`,r/17]),'#1838E0'),'up')];}},
 {n:'Service Desk / URA',v:c=>{
   const o=bars({cats:['Set','Out','Nov'],af:12,lf:11,gap:'30%',bw:60,lb:1,s:[{n:'Ligações realizadas',c:'#5B9BD5',d:[940,1015,885]},{n:'Ligações atendidas',c:'#1530F0',d:[1620,1745,1690]},{n:'Ligações abandonadas',c:'#111',d:[104,88,97]}]});
   const up='<span class="vr bd">▲</span>',dn='<span class="vr gd">▼</span>';
   return[bh('SERVICE DESK / URA'),sch(16,86,1248,290,'Histórico de ligações',o),
    pnl(16,388,600,304,'Indicadores / Novembro',`<div class="ig">${[['✆','Abandonadas','97','#222'],['▥','Tempo médio de abandono','00:00:41','#9CC3E6'],['◷','TMA (&lt;7min)','00:06:52','#1AAB40'],['⧗','TME (&lt;60s)','00:00:46','#1AAB40']].map(([i,t,v,c2])=>`<div style="--c:${c2}"><b><i>${i}</i>${t}</b><span>${v}</span></div>`).join('')}</div>`),
    pnl(628,388,636,304,'Histórico dos indicadores',htab(['Meses anteriores','Setembro','Outubro','Novembro'],[['TMA','00:07:15','00:07:02',`00:06:52 ${dn}`],['TME','00:00:47','00:00:39',`00:00:46 ${up}`],['% ABANDONADAS','6,0%','4,8%',`5,4% ${up}`],['TEMPO MÉDIO DE ABANDONO','00:00:37','00:00:33',`00:00:41 ${up}`]],{cls:'c zt'}))];}},
 {n:'URA / Pesquisa de satisfação',v:c=>{
   const sv=(nm,v)=>{const o=bars({cats:[nm],af:12,lf:11,gap:'18%',bw:54,bgap:'8%',s:[['1 - Extremamente ruim','#A6A6A6'],['2 - Ruim','#E8833A'],['3 - Bom','#8B5CF6'],['4 - Extremamente bom','#1ABC9C']].map(([n,c2],i)=>({n,c:c2,d:[v[i]],lpos:i===3?'inside':'top'}))});
     Object.assign(o.legend,{orient:'vertical',left:'right',top:'middle',icon:'rect'});o.grid.right=f(170);o.grid.top=f(30);
     o.title={text:`Avaliações contabilizadas: ${sum(v)}`,right:f(175),top:0,textStyle:{fontSize:f(12),fontWeight:'bold',color:'#222',fontFamily:FONT}};return o};
   const N=[['2071','30/11/2026 11:08','Loja avisada da correção'],['5530','27/11/2026 09:42','Sem contato'],['11900000117','25/11/2026 15:26','Retorno agendado'],['3318','20/11/2026 13:51','Sem contato'],['11900000243','18/11/2026 10:17','Queixa sobre o tempo de espera'],['11900000388','13/11/2026 16:33','Sem contato'],['6204','09/11/2026 08:59','Loja avisada da correção'],['11900000451','05/11/2026 14:12','Queixa sobre o tempo de espera'],['2895','03/11/2026 12:40','Sem contato']];
  return[bh('URA / PESQUISA DE SATISFAÇÃO'),sch(16,86,610,300,'Novembro',sv('Nov',[9,4,52,188])),
    pnl(638,86,626,300,'Resultado da pesquisa',htab(['Número','Data da avaliação','Nota','Resultado do retorno'],N.slice(0,9).map(r=>[r[0],r[1],'1',r[2]]),{cls:'c gr sm'})),
    sch(16,396,610,300,'Outubro',sv('Out',[11,5,38,164])),sch(638,396,626,300,'Setembro',sv('Set',[7,6,44,139]))];}},
 {n:'Top 5 categorias',v:c=>{const k=zs(c,'sis','PDV'),D=T5[k],ab=D.ab,pr=D.p.map(p=>Math.round(ab*p));
   const o=bars({hz:1,cats:D.sc.map(x=>x[0]),af:12,lf:11,lw:230,gap:'30%',minLab:.012,s:[{n:'Abertos',stack:'a',c:'#5B9BF0',d:D.sc.map(x=>x[1])},{n:'Solucionados',stack:'a',c:'#1838E0',d:D.sc.map(x=>x[2])}]});
   Object.assign(o.legend,{orient:'vertical',left:'right',top:'bottom',icon:'rect'});o.grid.right=f(120);o.grid.top=f(6);
   const SC=[['Resolvidos no SD','#1838E0'],['Encerrados fora do SD','#E8833A'],['Ainda em aberto','#C9CDD3']];
   return[bh(''),hx(64,76,1158,50,'TOP 5 CATEGORIAS','bigt'),{...zb('sis',Object.keys(T5),'PDV',560,86,662),cls:'sm nw rt'},
    pnl(64,138,562,250,'',`<small>Chamados abertos – ${k}</small><b class="big">${fmt(ab)}</b><div class="sb">${pr.map((v,i)=>`<i style="flex:${v};background:${SC[i][1]}">${i<2&&D.p[i]>.08?pc(D.p[i],1):''}</i>`).join('')}</div><div class="lr">${pr.map((v,i)=>`<div><span style="--c:${SC[i][1]}">${SC[i][0]}</span><b>${fmt(v)}</b></div>`).join('')}</div>`),
    pnl(654,138,568,250,'',`<small>Saíram do SD (encerrados + em aberto)</small><b class="big">${fmt(D.out)}</b>${blist(D.sa.map(([n,v])=>[n,`${v} · ${pc(v/D.out)}`,v/D.out]),'#E8833A','t5')}`),
    sch(64,400,1158,288,k.toUpperCase(),o,{cls:'ct'})];}},
 {n:'Chamados Field',v:c=>{const g=zs(c,'reg','Consolidado'),D=DFD[g],[sla,dl]=DSLA[g];
   const te=sum(D.map(d=>d.ent)),ts=sum(D.map(d=>d.sol)),all=D.flatMap(d=>[d.cli,d.eng]),lo=Math.min(...all),hi=Math.max(...all),r=Math.max(hi-lo,10);
   const o=wkLab(bars({cats:D.map(d=>d.l),gap:'22%',af:11,lf:9.5,lgf:13,lb:1,xname:'Novembro',ymul:2.3,y2min:lo-r*1.25,y2max:hi+r*.28,s:[
     {n:'Entrantes',stack:'a',c:'#24103F',d:D.map(d=>d.ent)},{n:'Solucionados',stack:'a',c:'#1530F0',d:D.map(d=>d.sol)},
     {n:'Backlog cliente',t:'line',y2:1,dash:1,mk:1,c:'#E8384F',d:D.map(d=>d.cli),lc:'#333',lfs:9.5},{n:'Backlog prestador',t:'line',y2:1,dash:1,mk:1,c:'#8A5CD0',d:D.map(d=>d.eng),lc:'#333',lfs:9.5}]}),D);
   return[bh(g==='Consolidado'?'CHAMADOS CONSOLIDADO FIELD':`CHAMADOS FIELD – ${g}`),{...zb('reg',['Consolidado','SP','RJ','CO','NO'],'Consolidado',24,80,420),cls:'sm nw'},
    {k:'stat',x:150,y:116,w:300,h:62,t:'TOTAL ABERTOS',v:fmt(te)},{k:'stat',x:480,y:116,w:320,h:62,t:'TOTAL SOLUCIONADOS',v:fmt(ts)},{k:'stat',x:830,y:116,w:120,h:62,t:'SLA',v:pc(sla)},
    hx(950,118,60,24,`${dl>0?'+':''}${dl}%`,'dl '+(dl<0?'bd':'gd')),
    ...(g==='Consolidado'?[hx(1030,148,226,28,`Redução de backlog do cliente em ${pc(1-D[D.length-1].cli/D[0].cli)}`,'chip')]:[]),
    sch(16,184,1248,508,'',o)];}},
 {n:'Field / SLA',v:c=>slaQ(DP.fs,'OFENSORES NOVEMBRO / SLA – FIELD')},
 {n:'Ofensores Field – detalhado',v:c=>estudo(DP.fs,'OFENSORES FIELD / SLA – ESTUDO DETALHADO')},
 {n:'Visão novembro – Field',v:c=>{const vb=(D,col)=>bars({cats:D.map(x=>x[0]),af:10.5,lf:11,lw:112,wrap:1,gap:'45%',bw:40,legend:false,s:[{n:'Chamados',c:col,d:D.map(x=>x[1])}]});
   return[bh('VISÃO NOVEMBRO – FIELD'),
    sch(16,86,640,300,'Incidência Hardware',vb([['Impressora térmica › Não imprime',71],['Computador › Não liga',54],['Pinpad › Problemas físicos',49],['Impressora térmica › Desconfigurada',38],['Gaveta › Não abre',29]],'#1838E0')),
    sch(16,396,640,296,'Incidência Periférico',vb([['Teclado › Problemas físicos',62],['Mouse › Problemas físicos',55],['Monitor PDV › Não liga',41],['Teclado numérico › Problemas físicos',28],['Leitor de código › Não lê',22]],'#5B9BD5')),
    sch(668,86,596,300,'Incidente e requisição x peça',vb([['Mouse',44],['Teclado convencional',37],['Impressora de PDV',29],['Micro',25],['Display do cliente',18]],'#5B21E6')),
    pnl(668,396,596,296,'Top subcategorias – Novembro',htab(['Categorias','Chamados'],[['Sistemas › PDV › Lentidão na aplicação',148],['Sistemas › PDV › Mensagem de erro',126],['Sistemas › Balcão › Cupom de desconto não imprime',97],['Hardware › Impressora térmica › Não imprime',71],['Periférico › Teclado › Problemas físicos',62],['Periférico › Mouse › Problemas físicos',55],['Hardware › Computador › Não liga',54],['Hardware › Pinpad › Problemas físicos',49]],{num:[1],cls:'c gr'}))];}},
 {n:'Lojas ofensoras',v:c=>{
   const L4={Novembro:[[173,5,6,3,1],[269,3,7,2,0],[384,4,4,3,0],[415,2,6,1,1],[592,3,3,2,0]],Outubro:[[158,6,8,2,0],[226,3,9,1,1],[371,5,5,2,0],[443,2,7,2,0],[517,4,3,1,1]],Setembro:[[191,4,10,3,0],[284,7,6,2,1],[337,3,8,3,0],[462,5,5,1,0],[550,2,6,2,0]],Agosto:[[139,8,7,3,0],[215,5,8,2,1],[396,6,6,1,0],[428,3,7,2,0],[571,4,4,3,0]]};
   const lo4=L=>{const o=bars({hz:1,cats:L.map(x=>`Loja ${x[0]}`),af:13,lf:12,lw:110,gap:'40%',total:1,lb:1,lgf:13,minLab:.01,s:[['Hardware','#1838E0'],['Sistemas','#111'],['Periférico','#5B9BD5'],['Outros','#A6A6A6']].filter(([n],i)=>L.some(x=>x[i+1])).map(([n,c2])=>({n,stack:'a',c:c2,d:L.map(x=>x[['Hardware','Sistemas','Periférico','Outros'].indexOf(n)+1]||null)}))});
     o.series.forEach(s=>{s.barWidth=f(5);if(s.name==='_t'){s.label.color='#222';s.label.fontWeight='normal';s.label.fontSize=f(12);return}s.label={...s.label,position:'inside',backgroundColor:s.itemStyle.color,color:'#fff',fontWeight:'normal',fontSize:f(8.5),padding:[f(1.5),f(3)],borderRadius:0}});
     o.yAxis.axisLine={show:true,lineStyle:{color:'#222'}};o.yAxis.axisLabel.fontWeight='normal';o.yAxis.axisLabel.color='#222';return o};
   const P=Object.entries(L4);
   return[bh('LOJAS OFENSORAS – MESES ANTERIORES'),...P.map(([m,L],i)=>sch(i%2?648:16,i<2?86:396,616,300,`Lojas ofensoras – ${m}`,lo4(L)))];}},
 {n:'Peças e reparos',v:c=>{const M=['Jul','Ago','Set','Out','Nov'];
   const pr3=(x,ic,col,t,s,v,cap,med,a,A,b,B)=>pnl(x,90,404,600,'',`<div class="cph"><i style="background:${col}">${ic}</i><div><b>${t}</b><span class="g">${s}</span></div></div><b class="huge">${v}</b><small>${cap}</small><small style="color:${col};font-weight:700">${med}</small><h5>${a}</h5>${blist(A,col,'h')}<h5>${b}</h5>${blist(B,col,'h')}`,'pr3');
   const mk=(L,mx)=>L.map(([n,v])=>[n,v,v/mx]);
   return[bh('PEÇAS E REPAROS'),
    pr3(24,'✎','#2F6FE0','Reparos','Peças consertadas no laboratório','91','Equipamentos reparados no período','Média de 18,2 por mês','Reparos por mês',mk(M.map((m,i)=>[m,[14,22,17,26,12][i]]),26),'Reparos por equipamento',mk([['Impressora + cabeça',34],['Micro + fonte',27],['Gaveta + RJ11',15],['Monitor + cabo',9],['Leitor + cabo USB',6]],34)),
    pr3(438,'▣','#1AA6B7','Saída rápida','Saída de peças · formatação auto.','275','Peças trocadas no período','Média de 55,0 por mês','Trocas por mês',mk(M.map((m,i)=>[m,[47,62,39,71,56][i]]),71),'Peças mais consumidas',mk([['HUB USB',68],['RJ45',61],['RJ11',54],['Cabo HDMI',49],['Cabo USB',43]],68)),
    pr3(852,'⇄','#E8833A','Peças trocadas','Saída por tipo de peça','1.015','Peças trocadas no período','Média de 203,0 por mês','Trocas por mês',mk(M.map((m,i)=>[m,[141,268,197,229,180][i]]),268),'Trocas por categoria',mk([['Mouse',248],['Teclado convencional',221],['Teclado numérico',157],['Monitor 15"',132],['Gaveta horizontal',96],['Impressora de balcão',74],['Outros',87]],248))];}},
 {n:'Indicadores de inventário',v:c=>{
   const iv=(x,ic,col,t,s,v,cap,R)=>pnl(x,96,392,594,'',`<div class="cph"><i style="background:${col}">${ic}</i><div><b>${t}</b><span class="g">${s}</span></div></div><div class="iv"><b class="huge">${v}</b><small>${cap}</small>${blist(R.map(([n,q])=>[n,fmt(q),q/Math.max(...R.map(r=>r[1]))]),col,'h')}</div>`);
   return[bh('INDICADORES DE INVENTÁRIO'),
    iv(36,'▦','#2F6FE0','Estoque total','Ativos disponíveis','1.248','unidades em operação',[['São Paulo',640],['Rio de Janeiro',338],['Demais reg.',270]]),
    iv(444,'⚗','#1AA6B7','Laboratório','Em análise / testes','1.105','unidades em processamento',[['São Paulo',520],['Rio de Janeiro',402],['Demais reg.',183]]),
    iv(852,'🗑','#E8833A','Descartes','Itens para descarte','684','unidades aguardando descarte',[['São Paulo',355],['Rio de Janeiro',197],['Demais reg.',132]])];}},
 {n:'Inventário',v:c=>{const I=B.inv,t=k=>sum(I.map(k));
   return[bh('INVENTÁRIO'),{k:'inv',x:16,y:90,w:1248,h:600,I,tot:[t(x=>x.tot),t(x=>x.est),...[0,1,2].map(i=>t(x=>x.e[i])),...[0,1,2].map(i=>t(x=>x.l[i])),...[0,1,2].map(i=>t(x=>x.d[i]))]}];}},
 {n:'Preventivas 2026',v:c=>{
   const o=bars({cats:['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'],af:12,lf:11,gap:'25%',lc:1,s:[{n:'Planejado',c:'#1838E0',d:[80,80,100,100,120,120,120,110,110,100,100,90]},{n:'Concluído',c:'#1ABC9C',d:[74,79,92,96,111,108,117,103,98,97,91,null]}]});
   return[bh('Preventivas 2026'),pnl(16,86,1248,606,'',''),{k:'chart',plain:1,x:30,y:96,w:760,h:586,t:'Preventivas/mês',o},
    hx(820,170,420,440,'<p><b>Como a loja entra na lista:</b><br>Lojas com mais chamados repetidos nos últimos 60 dias têm prioridade.</p><p><b>Na visita:</b><br>Limpeza, teste dos equipamentos, troca de cabos e registro com foto.</p><p><b>Depois da visita:</b><br>Comparativo de chamados da loja antes x depois.</p><p><b>Resultado:</b><br>Apresentado no book do mês seguinte.</p>','tx bl2')];}},
 {n:'Plano de ação',v:c=>[bh('PLANO DE AÇÃO'),
   hx(24,100,1232,330,htab(['Descrição','Plano de ação / melhorias','Motivo','Responsável','Prazo','Status'],[
    ['Reduzir os chamados abertos na categoria errada.','Formulário de abertura com perguntas curtas e sugestão automática de categoria.','Categoria errada manda o chamado para a fila errada e aumenta o tempo de solução.','Prestador','Fev/2027','<span class="st3">Em andamento</span>'],
    ['Avisar a loja quando a peça sair do estoque.','Mensagem automática com a previsão de chegada e o técnico responsável.','Boa parte das ligações repetidas é para perguntar da peça.','Prestador / Cliente','Mar/2027','<span class="st3">Em andamento</span>']],{cls:'c gr bg pa2'}))]}
]};

/* ===== Book 2 · rede de food service (book out/26 + nov/26) ===== */
const bookZ={id:'z',name:'Rede de food service',cli:'Rede de food service',book:1,f:{},pages:[
 {n:'Performance SLA e volume',v:c=>{const m=zs(c,'mes','Nov/26'),i=m==='Nov/26'?3:2,ix=[i-2,i-1,i],cats=ix.map(j=>ZM[j]);
   const o1=bars({cats,af:12,lf:10.5,gap:'35%',bw:50,s:[{n:'Service Desk',c:'#5B9BD5',d:ix.map(j=>ZK.sdS[j]),fmt:v=>pc(v)},{n:'Field Service',c:'#141C52',d:ix.map(j=>ZK.fsS[j]),fmt:v=>pc(v)},{n:'Meta',t:'line',noLeg:1,lab:false,sym:'none',thin:1,c:'#999',d:cats.map(()=>.85)}]});
   Object.assign(o1.legend,{orient:'vertical',left:'right',top:'middle',icon:'rect'});o1.grid.right=f(120);o1.series[2].lineStyle.type=[5,4];o1.yAxis.max=1.1;
   refL(o1.series[2],.85,'Meta 85%','#777',[5,4]);
   const o2=bars({cats,af:12,lf:9.5,gap:'22%',lb:1,lgf:11,s:[{n:'SD Entrantes',c:'#1530F0',d:ix.map(j=>ZK.sdE[j])},{n:'SD Solucionados',c:'#7FA7E6',d:ix.map(j=>ZK.sdO[j])},{n:'FS Entrantes',c:'#141C52',d:ix.map(j=>ZK.fsE[j])},{n:'FS Solucionados',c:'#8C96B8',d:ix.map(j=>ZK.fsO[j])}]});
   const p=ZM[i-1].slice(0,3),q=ZM[i].slice(0,3),cap=s=>s[0].toUpperCase()+s.slice(1);
   const dS=Math.round((ZK.sdS[i]-ZK.sdS[i-1])*1000)/10,dF=Math.round((ZK.fsS[i]-ZK.fsS[i-1])*1000)/10,vS=ZK.sdE[i]-ZK.sdE[i-1],vF=ZK.fsE[i]-ZK.fsE[i-1];
   const sg2=v=>(v>0?'+':v<0?'−':'')+fmt(Math.abs(v)),sl=(ic,t,v,L)=>mc(ic,t,(v>0?'+':v<0?'−':'')+dec(Math.abs(v)),'p.p.',v<0?'bd':v>0?'gd':'vb',v,[[cap(p),L[i-1],pc(L[i-1],1)],[cap(q),L[i],pc(L[i],1)]]);
   const vl=(ic,t,v,L)=>mc(ic,t,sg2(v),'chamados',v<0?'gd':v>0?'bd':'vb',v,[[cap(p),L[i-1],fmt(L[i-1])],[cap(q),L[i],fmt(L[i])]]);
   return[bh(`PERFORMANCE DE SLA E VOLUME DE CHAMADOS | ${m.toUpperCase()}`),zb('mes',MS,'Nov/26'),
    sch(16,118,600,282,'SLA (últimos 3 meses)',o1),sch(16,410,600,282,'Entrantes x Solucionados: Service Desk / Field Service',o2),
    pnl(630,118,634,282,'',cmpP('%','Comparativo – SLA',`${cap(p)}/2026 x ${cap(q)}/2026 (SLA)`,sl('SD','SLA Service Desk',dS,ZK.sdS)+sl('FS','SLA Field Service',dF,ZK.fsS),'A fila segue a <b>prioridade</b> e o <b>tempo em aberto</b> de cada chamado. Casos que param a loja passam na frente.')),
    pnl(630,410,634,282,'',cmpP('▤','Comparativo – Volume de chamados',`${cap(p)}/2026 x ${cap(q)}/2026 (Chamados)`,vl('SD','Chamados Service Desk',vS,ZK.sdE)+vl('FS','Chamados Field Service',vF,ZK.fsE)))];}},
 {n:'Resumo dos indicadores',v:c=>{
   const RS={SD:[['Chamados abertos',4870,4420,-1],['Solucionados',2950,2680,0],['Direcionados',1860,1790,0],['Chamados tratados',4810,4470,-1],['SLA geral (meta 85%)',.902,.881,1,1],['SLA Marca A',.915,.889,1,1],['SLA Marca B',.871,.862,1,1],['SLA Marca C',.895,.879,1,1],['Reabertura (meta 4%)',.041,.036,-1,1]],
     FS:[['Chamados abertos',1560,1430,-1],['Solucionados',1510,1495,1],['SLA geral (meta 85%)',.853,.897,1,1],['SLA Marca A',.862,.905,1,1],['SLA Marca B',.826,.872,1,1],['SLA Marca C',.838,.889,1,1],['Reabertura (meta 6%)',.061,.044,-1,1],['Chamados SP',720,655,-1],['Chamados RJ + demais',840,775,-1]]};
   const rsT=L=>htab(['Indicador','Out/26','Nov/26','Variação'],L.map(([n,a,b,d,p])=>[n,p?pc(a,2):fmt(a),p?pc(b,2):fmt(b),vchg(a,b,d,p)]),{num:[1,2,3],cls:'zt big'});
   return[bh('RESUMO DOS INDICADORES | OUT/26 x NOV/26'),pnl(16,90,616,560,'Service Desk',rsT(RS.SD)),pnl(648,90,616,560,'Field Service',rsT(RS.FS)),
    hx(16,660,1248,24,'Variação de Nov/26 sobre Out/26 · verde = melhora · vermelho = piora · cinza = neutro.','ft')];}},
 {n:'Service Desk | Out x Nov',v:c=>{
   const zk=(x,w,t,meta,v,prev,chg)=>pnl(x,90,w,118,'',`<small>${t}${meta?` <i>${meta}</i>`:''}</small><b class="zv">${v}</b><div class="zf"><span>Out/26 ${prev}</span>${chg}</div>`,'zk');
   const C=[['Chamados abertos','',4870,4420,-1],['Solucionados','',2950,2680,0],['Direcionados','',1860,1790,0],['Chamados tratados','',4810,4470,0],['SLA geral','(meta 85%)',.902,.881,1,1],['Reabertura','(meta 4%)',.041,.036,-1,1]];
   const O=ZSD['Out/26'].map(d=>d.ent),N=ZSD['Nov/26'].map(d=>d.ent);
   const o=bars({cats:O.map((_,i)=>String(i+1)),lc:1,af:11,ymin:0,ymul:1.2,s:[{n:'Out/26',t:'line',c:'#A9BCD8',d:O,lab:false,thin:1,ss:4},{n:'Nov/26',t:'line',c:'#1838E0',d:[...N,null],thin:1,ss:5,lfs:9}]});
   return[bh('SERVICE DESK | OUT/26 x NOV/26'),...C.map(([t,m,a,b,d,p],i)=>zk(16+i*209,199,t,m,p?pc(b,2):fmt(b),p?pc(a,2):fmt(a),vchg(a,b,d,p))),
    sch(16,220,1248,472,`Chamados entrantes por dia · média diária Out/26 ${dec(4870/31)} x Nov/26 ${dec(4420/30)}`,o)];}},
 {n:'Field Service | Out x Nov',v:c=>{
   const zk=(x,w,t,meta,v,prev,chg)=>pnl(x,90,w,118,'',`<small>${t}${meta?` <i>${meta}</i>`:''}</small><b class="zv">${v}</b><div class="zf"><span>Out/26 ${prev}</span>${chg}</div>`,'zk');
   const C=[['Chamados abertos','',1560,1430,-1],['Solucionados','',1510,1495,1],['SLA geral','(meta 85%)',.853,.897,1,1],['Reabertura','(meta 6%)',.061,.044,-1,1]];
   const O=ZFS['Out/26'].map(d=>d.ent),N=ZFS['Nov/26'].map(d=>d.ent);
   const o=bars({cats:O.map((_,i)=>String(i+1)),lc:1,af:11,ymin:0,ymul:1.25,s:[{n:'Out/26',t:'line',c:'#A9BCD8',d:O,lab:false,thin:1,ss:4},{n:'Nov/26',t:'line',c:'#1838E0',d:[...N,null],lab:false,thin:1,ss:5}]});
   const RG=[['São Paulo',720,655],['Rio de Janeiro',310,290],['Demais regiões',530,485]];
   const o2=bars({cats:RG.map(x=>x[0]),lc:1,af:11,lf:10,gap:'30%',s:[{n:'Out/26',c:'#A9BCD8',d:RG.map(x=>x[1])},{n:'Nov/26',c:'#1838E0',d:RG.map(x=>x[2])}]});o2.grid.bottom=f(78);
   return[bh('FIELD SERVICE | OUT/26 x NOV/26'),...C.map(([t,m,a,b,d,p],i)=>zk(16+i*314,302,t,m,p?pc(b,2):fmt(b),p?pc(a,2):fmt(a),vchg(a,b,d,p))),
    sch(16,220,820,472,`Chamados entrantes por dia · média diária Out/26 ${dec(1560/31)} x Nov/26 ${dec(1430/30)}`,o),sch(848,220,416,472,'Chamados por região',o2),
    hx(860,646,392,28,RG.map(([,a,b])=>vchg(a,b,-1)).join(''),'pls')];}},
 {n:'SLA | Out x Nov',v:c=>{const a=zs(c,'area','Service Desk'),k=a==='Service Desk'?'SD':'FS',T=ZT[k];
   const o1=bars({cats:ZB,af:12,lf:10.5,gap:'30%',bw:46,lc:1,s:[{n:'Out/26',c:'#A9BCD8',d:ZB.map(m=>T[m][0][1]),fmt:v=>pc(v)},{n:'Nov/26',c:'#1838E0',d:ZB.map(m=>T[m][1][1]),fmt:v=>pc(v)}]});
   const o2=bars({cats:['P1 - Crítica','P2 - Alta','P3 - Média','P4 - Baixa'],af:12,lf:10.5,gap:'30%',bw:46,lc:1,s:[{n:'Out/26',c:'#A9BCD8',d:ZPS[k].map(x=>x[0]),fmt:v=>pc(v)},{n:'Nov/26',c:'#1838E0',d:ZPS[k].map(x=>x[1]),fmt:v=>pc(v)}]});
   const rows=ZB.map(m=>{const [o,n]=T[m];return[m,fmt(o[0]),fmt(n[0]),vchg(o[0],n[0],-1),pc(o[1],2),pc(n[1],2),vchg(o[1],n[1],1,1),pc(o[2],2),pc(n[2],2),vchg(o[2],n[2],-1,1)]});
   return[bh(`${a.toUpperCase()} / SLA | OUT/26 x NOV/26`),zb('area',['Service Desk','Field Service'],'Service Desk',16,82,280),
    sch(16,118,616,290,'% Atendimento no prazo por marca (meta 85%)',o1),sch(648,118,616,290,'% Atendimento no prazo por prioridade (meta 85%)',o2),
    pnl(16,420,1248,270,'Detalhe por marca',htab(['Marca','Chamados Out','Chamados Nov','Var.','SLA Out','SLA Nov','Var. SLA','Reab. Out','Reab. Nov','Var. Reab.'],rows,{num:[1,2,3,4,5,6,7,8,9],cls:'zt big'}))];}},
 {n:'Ofensores | Out x Nov',v:c=>{const a=zs(c,'area','Service Desk'),k=a==='Service Desk'?'SD':'FS',L=ZOF[k];
   const o=bars({hz:1,cats:L.map(x=>x[0]),af:11,lf:10,lw:120,gap:'26%',bgap:'6%',lc:1,s:[{n:'Nov/26',c:'#1838E0',d:L.map(x=>x[2])},{n:'Out/26',c:'#A9BCD8',d:L.map(x=>x[1])}]});
   return[bh(`${a.toUpperCase()} / OFENSORES | OUT/26 x NOV/26`),zb('area',['Service Desk','Field Service'],'Service Desk',16,82,280),
    sch(16,118,560,574,'Top 10 categorias de novembro x outubro',o),
    pnl(590,118,674,404,'Variação por categoria',htab(['Categoria','Out/26','Nov/26','Variação'],L.map(([n,x,y])=>[n,fmt(x),fmt(y),vchg(x,y,-1)]),{num:[1,2,3],cls:'zt sm'})),
    pnl(590,534,674,158,'Lojas ofensoras (top 5) recorrentes',`<p class="tx">${ZREC[k]}</p>`)];}},
 {n:'Chamados Service Desk',v:c=>{const m=zs(c,'mes','Nov/26'),D=ZSD[m];
   const te=sum(D.map(d=>d.ent)),ts=sum(D.map(d=>d.sol)),td=sum(D.map(d=>d.dir)),tt=ts+td,ma=sum(D.map(d=>d.mas));
   const all=D.flatMap(d=>[d.pend,d.eng,d.tot]),hi=Math.max(...all),lo=Math.min(...all),r=hi-lo;
   const o=wkLab(bars({cats:D.map(d=>d.l),gap:'20%',af:10.5,lf:9,lgf:12,lb:1,lsep:1,xname:m==='Out/26'?'Outubro':'Novembro',ymul:2.35,y2min:lo-r*1.05,y2max:hi+r*.1,s:[
     {n:'Entrantes',stack:'a',c:'#1530F0',d:D.map(d=>d.ent)},{n:'Solucionados',stack:'a',c:'#24103F',d:D.map(d=>d.sol)},{n:'Direcionados',stack:'a',c:'#A6A6A6',d:D.map(d=>d.dir)},{n:'Massivas',stack:'a',c:'#E81123',d:D.map(d=>d.mas||null)},
     {n:'Pendência do solicitante',t:'line',y2:1,c:'#E8384F',d:D.map(d=>d.pend),thin:1,ss:4,lfs:9,lc:'#C62828'},{n:'Backlog prestador',t:'line',y2:1,dash:1,mk:1,c:'#7B3FC4',d:D.map(d=>d.eng),lfs:9,lc:'#5B2A9A'},{n:'Backlog total',t:'line',y2:1,dash:1,mk:1,c:'#E8833A',d:D.map(d=>d.tot),lfs:9,lc:'#C0621C'}]}),D);
   const last=D[D.length-1].tot,prev=m==='Out/26'?44:ZSD['Out/26'].at(-1).tot,pm=m==='Out/26'?'set/26':'out/26',dd=last-prev;
   const st=(x,w,t,v)=>({k:'stat',x,y:112,w,h:68,t,v});
   return[bh(`CHAMADOS SERVICE DESK | ${m.toUpperCase()}`),zb('mes',MS,'Nov/26'),
    st(8,250,'CHAMADOS ABERTOS',fmt(te)),st(258,250,'SOLUCIONADOS',`${fmt(ts)} / ${pc(ts/tt,2)}`),st(512,250,'DIRECIONADOS',`${fmt(td)} / ${pc(td/tt,2)}`),st(766,262,'CHAMADOS TRATADOS',fmt(tt)),st(1028,246,'TOTAL DE MASSIVAS',fmt(ma)),
    hx(820,82,430,28,`Backlog final (${D.length}/${m.slice(0,3).toLowerCase()}): <b>${last}</b> &nbsp;${dd<0?'▼':'▲'} ${Math.abs(dd)} vs ${pm} (${prev})`,'chip '+(dd<0?'gd':'bd')),
    sch(16,182,1248,510,'',o)];}},
 {n:'Chamados Field Service',v:c=>{const m=zs(c,'mes','Nov/26'),D=ZFS[m];
   const te=sum(D.map(d=>d.ent)),ts=sum(D.map(d=>d.sol)),all=D.flatMap(d=>[d.cli,d.eng,d.tot]),hi=Math.max(...all),lo=Math.min(...all),r=hi-lo;
   const o=wkLab(bars({cats:D.map(d=>d.l),gap:'20%',af:10.5,lf:9,lgf:12,lb:1,xname:m==='Out/26'?'Outubro':'Novembro',ymul:2.4,y2min:lo-r*1.05,y2max:hi+r*.1,s:[
     {n:'Entrantes',stack:'a',c:'#24103F',d:D.map(d=>d.ent)},{n:'Solucionados',stack:'a',c:'#1530F0',d:D.map(d=>d.sol)},
     {n:'Backlog cliente',t:'line',y2:1,dash:1,mk:1,c:'#E8384F',d:D.map(d=>d.cli),lfs:9,lc:'#333'},{n:'Backlog prestador',t:'line',y2:1,dash:1,mk:1,c:'#7B3FC4',d:D.map(d=>d.eng),lfs:9,lc:'#5B2A9A'},{n:'Backlog total',t:'line',y2:1,dash:1,mk:1,c:'#E8833A',d:D.map(d=>d.tot),lfs:9,lc:'#C0621C'}]}),D);
   const last=D[D.length-1].tot,prev=m==='Out/26'?268:ZFS['Out/26'].at(-1).tot,pm=m==='Out/26'?'set/26':'out/26',dd=last-prev;
   return[bh(`CHAMADOS FIELD SERVICE | ${m.toUpperCase()}`),zb('mes',MS,'Nov/26'),
    {k:'stat',x:300,y:116,w:300,h:60,t:'CHAMADOS ABERTOS',v:fmt(te)},{k:'stat',x:680,y:116,w:300,h:60,t:'SOLUCIONADOS',v:fmt(ts)},
    hx(820,82,430,28,`Backlog final (${D.length}/${m.slice(0,3).toLowerCase()}): <b>${last}</b> &nbsp;${dd<0?'▼':'▲'} ${Math.abs(dd)} vs ${pm} (${prev})`,'chip '+(dd<0?'gd':'bd')),
    sch(16,182,1248,510,'',o)];}},
 {n:'Field Service | 3 meses',v:c=>{const E=[1390,1560,1430],S=[1420,1510,1495],BK=[268,318,253];
   const o=bars({cats:['set/26','out/26','nov/26'],af:13,lf:13,lgf:12,lb:1,gap:'38%',bw:110,ymul:1.7,y2min:200,y2max:360,s:[{n:'Entrantes',c:'#24103F',d:E},{n:'Solucionados',c:'#1530F0',d:S},{n:'Backlog no fim do mês',t:'line',y2:1,dash:1,mk:1,c:'#E8833A',d:BK,lc:'#E8833A',lfs:13}]});
   return[bh('FIELD SERVICE | ÚLTIMOS 3 MESES'),{k:'stat',x:40,y:90,w:280,h:60,t:'ENTRANTES (SET–NOV)',v:fmt(sum(E))},{k:'stat',x:330,y:90,w:300,h:60,t:'SOLUCIONADOS (SET–NOV)',v:fmt(sum(S))},
    hx(700,100,540,36,`Backlog: 268 → 318 → 253 &nbsp;<b>▼ redução de 15 (−5,6%)</b>`,'chip gd'),sch(16,160,1248,532,'',o)];}},
 {n:'Diário de bordo',v:c=>{const m=zs(c,'mes','Nov/26');
   const R=m==='Out/26'?[['07/10','Marca B','P2','Cardápio digital sem atualização','33','16:20','18:05'],['19/10','Todas as marcas','P1','Login dos caixas recusado','61','08:45','10:30'],['27/10','Marca A','P2','Pedidos do aplicativo não chegam à cozinha','44','19:10','20:25']]:[['09/11','Marca C','P2','Totens sem leitura de QR Code','27','14:25','15:50'],['24/11','Todas as marcas','P1','Falha na abertura do caixa','53','07:50','09:05']];
   const tot=sum(R.map(r=>+r[4]));
   return[bh(`DIÁRIO DE BORDO | ${m.toUpperCase()}`),zb('mes',MS,'Nov/26'),
    hx(24,124,940,300,htab(['Data','Marca','Prioridade','Sistema / serviço impactado','Qtd chamados massiva','Início','Fim'],R,{cls:'c gr bg'})),
    pnl(990,124,266,84,'',`<div class="badge"><i>✕</i><span>Total de massivas</span>${pill(`${R.length} massivas`,'rd')}</div>`),
    pnl(990,218,266,84,'',`<div class="badge"><i>✕</i><span>Total durante a massiva</span>${pill(`${tot} chamados`,'rd')}</div>`),
    pnl(990,312,266,360,'Gestão de incidentes','<ul class="gl"><li>Todas as massivas têm causa e responsável registrados.</li><li>As lojas afetadas foram avisadas no início e no fim de cada caso.</li><li>Os chamados repetidos foram ligados ao chamado pai e fechados juntos.</li></ul>')];}},
 {n:'SLA por marca',v:c=>{const a=zs(c,'area','Service Desk'),k=a==='Service Desk'?'SD':'FS',mk=zs(c,'marca','Geral'),m=zs(c,'mes','Nov/26'),D=ZSL[k][mk][m==='Out/26'?0:1],meta=k==='SD'?.04:.06;
   return[bh(`${a.toUpperCase()} / SLA (${mk.toUpperCase()}) | ${m.toUpperCase()}`),zb('area',['Service Desk','Field Service'],'Service Desk',16,82,280),zb('marca',ZB,'Geral',306,82,420),zb('mes',MS,'Nov/26',736,82,220),
    sch(16,120,740,282,'% Atendimento no Prazo – Prioridade',slaC(PRI,D.pv,D.ps,'#5B21E6',{bw:40,af:10.5})),
    sch(768,120,496,282,'Chamados – SLA',donut(D.ok,D.bad,`{b|Dentro do prazo:} ${D.ok} (${pc(D.ok/D.T,2)})\n{b|Vencidos:} ${D.bad} (${pc(D.bad/D.T,2)})`,{tf:12}),{meta:'Meta: 85%'}),
    sch(16,410,740,282,'SLA – Top 5 Categorias',slaC(D.cc,D.cv,D.cs,'#1530F0',{bw:44,af:10.5,lw:110,wrap:1})),
    sch(768,410,496,282,'% de Reaberturas',donut(D.T-D.re,D.re,`{b|${k==='SD'?'Resolvido no 1º contato':'Sem reabertura'}:} ${D.T-D.re} (${pc(1-D.re/D.T,2)})\n{b|Reaberto:} ${D.re} (${pc(D.re/D.T,2)})`,{n1:'Sem reabertura',n2:'Reaberto',tf:12}),{meta:`Meta: ${pc(meta)}`})];}},
 {n:'Telefonia',v:c=>{
   const o=bars({cats:['Set','Out','Nov'],af:12,lf:11,gap:'34%',bw:90,s:[{n:'Ligações atendidas',c:'#5B9BD5',d:[1010,1085,1060]},{n:'Ligações abandonadas',c:'#111',d:[61,54,69]}]});
   Object.assign(o.legend,{orient:'vertical',left:'right',top:0,icon:'rect'});o.grid.right=f(170);
   const I=[['✆','Abandonadas','69','#E81123'],['▥','Taxa de abandono (&lt;7%)','6,1%','#9CC3E6'],['✕','Perdidas','7','#E81123'],['▥','Nível de serviço (85%)','91,6%','#9CC3E6'],['◷','TMA (&lt;6min)','00:05:20','#111'],['⧗','TME (&lt;40s)','00:00:25','#111']];
   const dn='<span class="vr gd">▼</span>',up='<span class="vr bd">▲</span>';
   return[bh('SERVICE DESK / TELEFONIA | NOV/26'),sch(16,86,1248,290,'Histórico de ligações',o),
    pnl(16,388,560,304,'Indicadores / Novembro',`<div class="ig g3">${I.map(([i,t,v,c2])=>`<div style="--c:${c2}"><b><i>${i}</i>${t}</b><span>${v}</span></div>`).join('')}</div>`),
    pnl(588,388,676,304,'Histórico dos indicadores',htab(['Meses anteriores','Setembro','Outubro','Novembro'],[['TMA','00:05:41','00:05:28',`00:05:20 ${dn}`],['TME','00:00:24','00:00:21',`00:00:25 ${up}`],['% ABANDONADAS','5,7%','4,7%',`6,1% ${up}`],['NÍVEL DE SERVIÇO','90,9%','92,1%',`91,6% <span class="vr bd">▼</span>`]],{cls:'c zt'}))];}},
 {n:'TMR',v:c=>{const a=zs(c,'area','Service Desk'),k=a==='Service Desk'?'SD':'FS',D=ZTMR[k];
   const o=bars({cats:D.p.map(x=>x[0]),af:12,lf:11,gap:'40%',bw:150,legend:false,s:[{n:'TMR',c:'#1838E0',d:D.p.map(x=>x[2]),fmt:hm}]});
   const pl=D.p.map(([p,meta,v],i)=>{const nok=v>meta,ac=D.ac[i]||['','','',''];return[`<span class="${nok?'nk':''}">${p} | ${hm(v)}</span>`,...ac]});
   return[bh(`${a.toUpperCase()} / TMR | NOV/26`),zb('area',['Service Desk','Field Service'],'Service Desk',16,82,280),
    pnl(16,120,620,300,'',`<div class="tmh"><b>TOTAL DE INCIDENTES ENCERRADOS</b><span>${fmt(D.tot)}</span></div><h5>Plano de ação – TMR fora da meta</h5>${htab(['Prioridade / TMR','Causa raiz','Ação','Responsável','Prazo'],pl,{cls:'zt sm'})}`),
    pnl(650,120,614,300,'Média por prioridade',htab(['Prioridade - Meta','TMR','Status da meta'],D.p.map(([p,meta,v])=>[p,hm(v),`<i class="${v>meta?'nok':'ok'}"></i> ${v>meta?'NOK':'OK'}`]),{cls:'zt lgt'})),
    sch(16,432,1248,260,`TMR ${a} por prioridade`,o,{cls:'ct'})];}},
 {n:'Lojas ofensoras',v:c=>{const a=zs(c,'area','Service Desk'),k=a==='Service Desk'?'SD':'FS',m=zs(c,'mes','Nov/26'),R=ZLJ[k+m],mm=m==='Out/26'?'Outubro':'Novembro';
   const CAT=k==='SD'?[['PDV','#1838E0'],['KDS','#E8833A'],['Relógio de ponto','#C9CDD3'],['Totem','#2B0F3F'],['Outros','#5B9BD5']]:[['PDV','#1838E0'],['KDS','#E8833A'],['CFTV','#C9CDD3'],['Totem','#2B0F3F'],['Outros','#5B9BD5']];
   const lj=L=>bars({hz:1,cats:L.map(x=>x[0]),af:10.5,lf:9.5,lw:170,gap:'34%',total:1,lb:1,minLab:.01,s:CAT.map(([n,c2],i)=>({n,stack:'a',c:c2,d:L.map(x=>x[i+1]||null)}))});
   const top=ZTOP[k].slice(0,8).map(([a1,b,n])=>[a1,b,fmt(Math.round(n*(m==='Out/26'?1.08:1)))]);
   return[bh(`${a.toUpperCase()} / OFENSORES | ${m.toUpperCase()}`),zb('area',['Service Desk','Field Service'],'Service Desk',16,82,280),zb('mes',MS,'Nov/26',306,82,220),
    sch(16,120,616,284,`Lojas ofensoras SP – ${mm}`,lj(R.SP)),pnl(648,120,616,284,`Top categorias – ${mm}`,htab(['Categoria','Subcategoria','Chamados'],top,{num:[2],cls:'zt sm'})),
    sch(16,412,616,280,`Lojas ofensoras RJ – ${mm}`,lj(R.RJ)),sch(648,412,616,280,`Lojas ofensoras demais regiões – ${mm}`,lj(R.DR))];}},
 {n:'Tipo de atendimento FS',v:c=>tipoAt({inc:1240,req:320,
   ti:[['PDV › Não liga',312],['Totem › Impressora do totem',208],['KDS › Tela apagada',171],['CFTV › Gravador offline',118],['Impressora fiscal › Troca de cabeça',84]],
   tr:[['Solicitação de equipamento de TI',142],['Instalação de ponto de rede',51],['Mudança de layout da loja',38],['Menu board › Suporte de TV',29],['Notebook › Troca programada',17]],
   vi:[['PDV › Não liga',31],['Totem › Impressora do totem',24],['KDS › Tela apagada',19],['CFTV › Gravador offline',12],['Internet › Link instável',8]],
   note:'<b>SLA de requisições</b><br>97,8% das requisições de Field Service foram atendidas no prazo em outubro.'},'TIPO DE ATENDIMENTO – FIELD SERVICE | OUT/26')},
 {n:'Gestão de ativos',v:c=>{
   const V=ZAT,tot=sum(V.map(x=>x[1])),col=j=>htab(['Equipamentos','Estoque'],V.slice(j*15,j*15+15).map(([n,v])=>[n,v||'—']),{num:[1],cls:'zt sm'});
   return[bh('GESTÃO DE ATIVOS'),pnl(24,84,260,80,'',`<small>Peças em estoque</small><b class="big">${fmt(tot)}</b>`,'rk'),
    hx(24,170,404,520,col(0),'pn'),hx(438,170,404,520,col(1),'pn'),hx(852,170,404,520,col(2),'pn')];}}
]};

/* ===== Monitor GLPI: painel escuro de fila e SLA (dados fictícios, gerados por semente) ===== */
const MG=(()=>{let s=39071;const R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},ri=(a,b)=>a+Math.floor(R()*(b-a+1));
  const pk=a=>{let r=R()*sum(a.map(x=>x[1]));for(const x of a)if((r-=x[1])<0)return x[0];return a[0][0]};
  const NOW=new Date(2026,10,18,14,20),p2=n=>String(n).padStart(2,'0'),dt=m=>{const d=new Date(NOW.getTime()+m*6e4);return`${p2(d.getDate())}/${p2(d.getMonth()+1)} ${p2(d.getHours())}:${p2(d.getMinutes())}`};
  const FX=[['até 1h',7,6,60],['1h a 2h',10,61,120],['2h a 4h',22,121,240],['4h a 6h',21,241,360],['6h a 12h',41,361,720],['12h a 24h',38,721,1440],['mais de 24h',17,1441,2600]];
  const VQ=[['Hoje',6,-820,-10],['Ontem',8,-2250,-880],['2 dias',4,-3600,-2320],['3 dias ou mais',3,-8200,-5300]];
  const CT=[['PDV',30],['Balcão',19],['Impressora térmica',13],['Retire na loja',10],['Pinpad',9],['Multifuncional',7],['Computador',6],['Rede',4]];
  const SB={'PDV':['Mensagem de erro','Lentidão na aplicação','Não finaliza venda'],'Balcão':['Cupom não imprime','Busca de produtos'],'Impressora térmica':['Não imprime','Desconfigurada'],'Retire na loja':['Conferência do pedido'],'Pinpad':['Não liga','Mensagem de erro'],'Multifuncional':['Não digitaliza','Não imprime'],'Computador':['Lentidão','Não liga'],'Rede':['Sem conexão']};
  const LJ=['Centro','Shopping Norte','Rodoviária','Av. Principal','Praça Central','Bairro Alto','Terminal','Orla','Estação','Via Expressa'];
  const rows=[];const add=(sit,fx,m)=>{const c=pk(CT);rows.push({sit,fx,m,id:String(7300000+rows.length*37+ri(0,30)),cat:c,sub:SB[c][ri(0,SB[c].length-1)],loja:`Loja ${ri(105,598)} · ${LJ[ri(0,9)]}`,prio:pk([['Crítica',3],['Alta',14],['Média',56],['Baixa',27]]),ab:dt(Math.min(m,0)-ri(90,1500))})};
  FX.forEach(([n,q,a,b],i)=>{for(let k=0;k<q;k++)add(i<2?'Vencem em até 2h':i<4?'Vencem de 2h a 6h':'Vencem depois de 6h',n,ri(a,b))});
  VQ.forEach(([n,q,a,b])=>{for(let k=0;k<q;k++)add('Já vencidos',n,ri(a,b))});
  for(let k=0;k<37;k++)add('Pendentes','',ri(300,4000));
  const HR=[7,8,9,10,11,12,13,14],AN=[2,17,5,22,10,14,7,19,12,25].map((i,j)=>({n:NOMES[i],h:HR.map(h=>Math.max(0,Math.round((h===12?.8:h===14?1.1:2.9)*(1.25-j*.075)*(.45+R()*1.1))))}));
  AN.forEach(a=>a.t=sum(a.h));AN.sort((a,b)=>b.t-a.t);
  const hoje=sum(AN.map(a=>a.t)),fora=Math.round(hoje*.055);
  const dias=Array.from({length:18},(_,i)=>{const w=new Date(2026,10,i+1).getDay();return[String(i+1),i===17?hoje:w===0||w===6?ri(68,104):ri(214,292)]}),mes=sum(dias.map(d=>d[1])),foraM=Math.round(mes*.061);
  const tp=m=>{m=Math.abs(m);return m>=1440?`${Math.floor(m/1440)}d ${Math.floor(m%1440/60)}h`:m>=60?`${Math.floor(m/60)}h ${p2(m%60)}min`:`${m} min`};
  const MO=['Aguardando peça','Aguardando retorno da loja','Aguardando fornecedor','Visita agendada'],hm=m=>`${p2(Math.floor(m/60))}:${p2(m%60)}`;
  rows.forEach((r,i)=>{r.gr=R()<.64?'SD':'SD-1.5';r.tec=NOMES[ri(0,27)];r.tipo=i%11===5&&i<209?'Requisição':'Incidente';r.mot=MO[ri(0,3)];r.st=R()<.7?'Em atendimento':'Pendente'});
  let fr=fora;AN.forEach((a,i)=>{a.va=ri(-24,31)/100;a.me=a.t/(1+a.va);a.fo=i===9?fr:Math.min(fr,ri(0,2));fr-=a.fo;
    const on=HR.filter((h,k)=>a.h[k]),h0=on[0],h1=on[on.length-1];a.p=h0*60+ri(2,40);a.u=h1*60+(h1===14?ri(3,18):ri(35,58));a.ho=on.length;a.pa=860-a.u;a.uh=a.h[7]+Math.floor(a.h[6]*.6)});
  const div=(n,tot,q)=>{const w=n.map((_,i)=>Math.pow(q,i)*(.92+R()*.16)),s=sum(w);return n.map((x,i)=>[x,Math.round(tot*w[i]/s)]).sort((x,y)=>y[1]-x[1])};
  const AM=div(NOMES.slice(2,22),mes*.9,.945),CM=div(['PDV › Mensagem de erro','Balcão › Cupom não imprime','PDV › Lentidão na aplicação','PDV › Cadastro','Impressora térmica › Não imprime','Retire na loja › Conferência do pedido','Pinpad › Não liga','Multifuncional › Não imprime','Balcão › Busca de produtos','PDV › Não finaliza venda','Computador › Lentidão','Multifuncional › Não digitaliza','Rede › Sem conexão','Pinpad › Mensagem de erro','Gaveta › Não abre'],mes*.78,.89);
  return{rows,FX,VQ,CT,HR,AN,AM,CM,hoje,fora,dias,mes,foraM,tp,dt,hm};})();
const mgC={az:'#1CABF0',lj:'#F07D2D',am:'#FFC53D',vd:'#3CCB72',vm:'#FF5F66',sv:'#93A3BB'};
const mgCol=(L,c)=>{const mx=Math.max(...L.map(x=>x[1]))||1;return`<div class="mc1">${L.map(([n,v],i)=>`<div><b>${fmt(v)}</b><i style="--h:${Math.max(.02,v/mx).toFixed(3)};background:${typeof c==='function'?c(i):c}"></i><span>${n}</span></div>`).join('')}</div>`};
const mgBar=(L,c,f=fmt,mx0)=>{const mx=mx0||Math.max(...L.map(x=>x[1]))||1;return`<div class="mb1">${L.map(([n,v])=>`<span>${n}</span><div><i style="width:${Math.max(1,v/mx*84)}%;background:${typeof c==='function'?c(v):c}"></i><b>${f(v)}</b></div>`).join('')}</div>`};
const mgK=(t,v,s,c,val,on)=>val?`<button type="button" class="mk1" style="--c:${c}" data-dim="mfila" data-val="${val}" aria-pressed="${on}"><small>${t}</small><b>${v}</b><span>${s}</span></button>`:`<div class="mk1" style="--c:${c}"><small>${t}</small><b>${v}</b><span>${s}</span></div>`;
const mgB=(t,b,cls='')=>`<section class="${cls}"><h4>${t}</h4>${b}</section>`;
const mgS=(t,s,c)=>`<div class="ms1" style="--c:${c}"><b>${t}</b><span>${s}</span></div>`;
const mgP=(H,body)=>[{k:'hx',cls:'mg',x:0,y:0,w:1280,h:H,html:`<div class="mh1"><div class="lg" aria-hidden="true"><i></i><b>prestador</b><em>TI</em></div><div><b>MONITOR SERVICE DESK</b><span>Monitor de chamados e SLA, lido do GLPI</span></div><em>Rede de farmácias</em></div><div class="mf1"></div>
  <div class="mr1"><div class="on"><small>MONITOR</small><b>● NO AR</b><span>leitura automática</span></div><div><small>ÚLTIMA LEITURA</small><b>14:20</b><span>18/11/2026</span></div><div><small>PRÓXIMA LEITURA</small><b>14:35</b><span>a última levou 11 min</span></div><div class="ct"><small>CONTADOR</small><b>faltam 6 min</b><i></i></div></div>${body}`}];
const mgL=(t,s,c,head,rows)=>mgP(960,mgS(t,s,c)+`<section class="w"><div class="mt1 ls1"><table><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`);
const repM={id:'m',name:'Monitor GLPI',f:{},pages:[
 {n:'Fila agora',bg:'w',H:960,v:c=>{const F=c.sel('mfila'),R=MG.rows,q=s=>R.filter(r=>r.sit===s).length;
   const L=(F?R.filter(r=>r.sit===F):R.filter(r=>r.m>0&&r.sit!=='Pendentes')).slice().sort((a,b)=>F==='Já vencidos'?b.m-a.m:a.m-b.m).slice(0,10);
   const al=r=>r.sit==='Já vencidos'?['VENCIDO','vm']:r.sit==='Pendentes'?['PAUSADO','sv']:r.m<=120?['URGENTE','lj']:r.m<=360?['ATENÇÃO','am']:['No prazo','vd'];
   const k=(t,s,sub,cor)=>mgK(t,q(s),sub,cor,s,F===s);
   return mgP(960,mgS('FILA AGORA','Todos os chamados abertos no SD e SD-1.5 neste momento. Clique num cartão para filtrar a lista.',mgC.az)+
    `<div class="mg6">${mgK('TOTAL NA FILA',R.length,`${R.filter(r=>r.tipo==='Requisição').length} são requisições`,mgC.az)}${k('VENCEM EM ATÉ 2H','Vencem em até 2h','ver lista ›',mgC.lj)}${k('VENCEM DE 2H A 6H','Vencem de 2h a 6h','ver lista ›',mgC.am)}${k('VENCEM DEPOIS DE 6H','Vencem depois de 6h','ver lista ›',mgC.vd)}${k('JÁ VENCIDOS','Já vencidos','6 hoje · 8 ontem · 7 antes ›',mgC.vm)}${k('PENDENTES','Pendentes','SLA pausado · ver lista ›',mgC.sv)}</div>`+
    `<div class="mg3">${mgB('Vão vencer: quanto tempo falta',mgCol(MG.FX.map(x=>[x[0],x[1]]),i=>i<2?mgC.lj:i<4?mgC.am:mgC.vd))}${mgB('Já vencidos: quando o prazo venceu',mgCol(MG.VQ.map(x=>[x[0],x[1]]),mgC.vm))}${mgB('Fila por categoria',mgBar(MG.CT.map(([n])=>[n,R.filter(r=>r.cat===n).length]).sort((a,b)=>b[1]-a[1]),mgC.az))}</div>`+
    mgB(F?`${esc(F)}: 10 primeiros`:'Os 10 próximos a vencer',`<div class="mt1"><table><thead><tr>${['Alerta','Chamado',F==='Já vencidos'?'Vencido há':'Vence em','Prazo','Aberto em','Prioridade','Loja','Categoria'].map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${L.map(r=>{const [a,cl]=al(r);return`<tr><td><em class="${cl}">${a}</em></td><td class="id">${r.id}</td><td><b>${MG.tp(r.m)}</b></td><td>${MG.dt(r.m)}</td><td>${r.ab}</td><td>${r.prio}</td><td>${r.loja}</td><td>${r.cat} › ${r.sub}</td></tr>`}).join('')}</tbody></table></div>`,'w'));}},
 {n:'Hoje',bg:'w',v:c=>{const A=MG.AN,sla=(MG.hoje-MG.fora)/MG.hoje,vh=MG.rows.filter(r=>r.m>0&&r.m<=579&&r.sit!=='Pendentes').length;
   return mgP(720,mgS('HOJE · 18/11','Só o que aconteceu em 18/11/2026, da meia-noite até as 14:20',mgC.lj)+
    `<div class="mg6">${mgK('ENTRARAM HOJE',171,'todos da busca',mgC.az)}${mgK('SOLUCIONADOS HOJE',MG.hoje,`${A.length} analistas`,mgC.az)}${mgK('DENTRO DO SLA',MG.hoje-MG.fora,'dos solucionados hoje',mgC.vd)}${mgK('FORA DO SLA',MG.fora,'dos solucionados hoje',mgC.vm)}${mgK('SLA DE HOJE',pc(sla,1),'meta 90%',mgC.vd)}${mgK('AINDA VENCEM HOJE',vh,'abertos, até 23:59',mgC.lj)}</div>`+
    `<div class="mg3">${mgB('Solucionados hoje por analista',mgBar(A.map(a=>[a.n,a.t]),mgC.az))}${mgB('Tempo sem fechar chamado (h:min)',mgBar(A.map(a=>[a.n,a.pa]),mgC.lj,MG.hm))}${mgB('Solucionados hoje por hora',mgCol(MG.HR.map((h,i)=>[`${String(h).padStart(2,'0')}h`,sum(A.map(a=>a.h[i]))]),mgC.az))}</div>`);}},
 {n:'Novembro',bg:'w',v:c=>{const g=v=>v>=.9?mgC.az:mgC.lj,f1=v=>pc(v,1);
   return mgP(720,mgS('NOVEMBRO · 01 A 18/11','Acumulado do mês. Solucionados contam pela data de solução.',mgC.vd)+
    `<div class="mg6">${mgK('ENTRARAM NO MÊS',fmt(MG.mes+133),'todos da busca',mgC.az)}${mgK('SOLUCIONADOS NO MÊS',fmt(MG.mes),'SD e SD-1.5',mgC.az)}${mgK('DENTRO DO SLA',fmt(MG.mes-MG.foraM),'dos solucionados no mês',mgC.vd)}${mgK('FORA DO SLA',fmt(MG.foraM),'dos solucionados no mês',mgC.vm)}${mgK('SLA DO MÊS',f1((MG.mes-MG.foraM)/MG.mes),'meta 90%',mgC.vd)}${mgK('MÉDIA POR DIA',fmt(Math.round(MG.mes/18)),'solucionados por dia',mgC.az)}</div>`+
    `<div class="mg2">${mgB('SLA por grupo (azul = na meta de 90%)',mgBar([['SD',.951],['SD-1.5',.918]],g,f1,1))}${mgB('SLA por prioridade (azul = na meta de 90%)',mgBar([['Crítica',.884],['Alta',.907],['Média',.943],['Baixa',.962]],g,f1,1))}</div>`+
    mgB('Solucionados por dia do mês',mgCol(MG.dias,mgC.az),'w'));}},
 {n:'Vão vencer',bg:'w',H:960,v:()=>{const L=MG.rows.filter(r=>r.m>0&&r.sit!=='Pendentes').sort((a,b)=>a.m-b.m);
   return mgL('VÃO VENCER',`${L.length} chamados com o prazo correndo. Os 24 mais urgentes, do que vence antes para o que vence depois.`,mgC.lj,['Alerta','Chamado','Vence em','Prazo','Aberto em','Prioridade','Grupo','Loja','Categoria','Técnico','Tipo'],
    L.slice(0,24).map(r=>[r.m<=120?'<em class="lj">URGENTE</em>':'<em class="am">ATENÇÃO</em>',`<u>${r.id}</u>`,`<b>${MG.tp(r.m)}</b>`,MG.dt(r.m),r.ab,r.prio,r.gr,r.loja,`${r.cat} › ${r.sub}`,r.tec,r.tipo]));}},
 {n:'Vencidos',bg:'w',H:960,v:()=>{const L=MG.rows.filter(r=>r.sit==='Já vencidos').sort((a,b)=>b.m-a.m);
   return mgL('VENCIDOS',`${L.length} chamados que estouraram o SLA e continuam abertos.`,mgC.vm,['Venceu','Chamado','Vencido há','Prazo','Aberto em','Status','Prioridade','Grupo','Loja','Categoria','Técnico'],
    L.map(r=>[`<strong>${r.fx}</strong>`,`<u>${r.id}</u>`,`<b>${MG.tp(r.m)}</b>`,MG.dt(r.m),r.ab,r.st,r.prio,r.gr,r.loja,`${r.cat} › ${r.sub}`,r.tec]));}},
 {n:'Pendentes',bg:'w',H:960,v:()=>{const L=MG.rows.filter(r=>r.sit==='Pendentes').sort((a,b)=>a.m-b.m);
   return mgL('PENDENTES',`${L.length} chamados com o SLA pausado, aguardando algo. Os 24 primeiros.`,mgC.sv,['Motivo da pendência','Chamado','Prazo','Aberto em','Prioridade','Grupo','Loja','Categoria','Técnico','Tipo'],
    L.slice(0,24).map(r=>[`<b>${r.mot}</b>`,`<u>${r.id}</u>`,MG.dt(r.m),r.ab,r.prio,r.gr,r.loja,`${r.cat} › ${r.sub}`,r.tec,r.tipo]));}},
 {n:'Produtividade hoje',bg:'w',v:()=>{const A=MG.AN,mx=Math.max(...A.flatMap(a=>a.h)),cp=v=>v<60?mgC.vd:v<120?mgC.am:mgC.lj;
   return mgP(720,mgS('PRODUTIVIDADE DE HOJE',`${MG.hoje} solucionados da meia-noite até as 14:20 · ${A.length} analistas fecharam chamado`,mgC.az)+
    mgB('Ritmo do dia e solucionados por hora',`<div class="mt1 hm1"><table><thead><tr>${['Analista','Solucio-<br>nados','Média<br>própria','Variação','Fora do<br>SLA','Primeiro','Último','Horas com<br>fechamento','Por<br>hora','Última<br>hora','Sem fechar<br>há'].map(h=>`<th>${h}</th>`).join('')}${MG.HR.map(h=>`<th>${String(h).padStart(2,'0')}h</th>`).join('')}</tr></thead><tbody>${A.map(a=>`<tr><td><b>${a.n}</b></td><td><b style="color:${mgC.az}">${a.t}</b></td><td>${dec(a.me)}</td><td><b style="color:${a.va>=0?mgC.vd:mgC.vm}">${a.va>=0?'▲':'▼'} ${Math.abs(Math.round(a.va*100))}%</b></td><td style="color:${a.fo?mgC.vm:mgC.sv}">${a.fo}</td><td>${MG.hm(a.p)}</td><td>${MG.hm(a.u)}</td><td>${a.ho}</td><td>${dec(a.t/a.ho)}</td><td>${a.uh}</td><td><b style="color:${cp(a.pa)}">${MG.tp(a.pa)}</b></td>${a.h.map(v=>`<td style="background:rgba(28,171,240,${v?(.14+.78*v/mx).toFixed(2):0});color:${v/mx>.6?'#06131d':'#EEF2F8'}">${v||''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,'w')+
    `<p class="mn1">Variação: hoje contra a média da própria pessoa até este horário. Sem fechar há: verde até 1h, amarelo até 2h, laranja acima. Não desconta almoço nem pausa.</p>`);}},
 {n:'Produtividade do mês',bg:'w',H:960,v:()=>mgP(960,mgS('PRODUTIVIDADE DO MÊS',`${fmt(MG.mes)} solucionados do SD e SD-1.5, de 01 a 18/11`,mgC.vd)+
    mgB('Solucionados por dia',mgCol(MG.dias,mgC.az),'w0')+
    `<div class="mg2 g2b">${mgB('Solucionados por analista (20 maiores)',mgBar(MG.AM,mgC.az))}${mgB('Solucionados por categoria (15 maiores)',mgBar(MG.CM,mgC.lj))}</div>`)}
]};

/* ---------- motor de renderização ---------- */
function Viewer(root,reports,opts={}){
  let rep=reports[0],pg=0,charts=[],lastW=0,tid=0,PH=720;
  const cv=root.querySelector('.cv'),tabs=root.querySelector('.ptabs'),chips=root.querySelector('.chips'),sw=root.querySelector('.rsw');
  if(sw){sw.innerHTML=reports.map((r,i)=>`<button type="button" data-r="${i}" aria-pressed="${i===0}">${esc(r.name)}</button>`).join('');
    sw.onclick=e=>{const b=e.target.closest('button');if(!b)return;rep=reports[+b.dataset.r];pg=0;sw.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()}}
  const ctx=()=>({
    F:(rows,ex)=>{const fl=Object.entries(rep.f).filter(([k,v])=>v!=null&&k!==ex);return fl.length?rows.filter(r=>fl.every(([k,v])=>!(k in r)||r[k]===v)):rows},
    sel:d=>rep.f[d]??null,
    on:d=>v=>{rep.f[d]=rep.f[d]===v?null:v;draw()}});
  function frame(v,body){
    const t=v.t?`<header class="${v.meta?'m':''}"><span>${esc(v.t)}</span>${v.meta?`<em>● ${esc(v.meta)}</em>`:''}</header>`:'';
    return`<div class="v ${v.plain?'pl':''} ${v.soft||v.dark?'soft':''} ${v.dark?'dk':''} ${v.cls||''}" style="${pos(v)}${v.ts?`;--ts:${v.ts}`:''}">${t}${body}</div>`;
  }
  const pos=v=>v.x==null?'':`left:${v.x/12.8}%;top:${v.y/(PH/100)}%;width:${v.w/12.8}%;height:${v.h/(PH/100)}%`;
  function html(v,i){
    switch(v.k){
      case'title':return`<h3 class="pt ${v.cls||''}" style="${pos(v)}">${esc(v.text)}${v.sub?`<small>${esc(v.sub)}</small>`:''}</h3>`;
      case'ln':return`<i class="ln ${v.w>=v.h?'h':'vt'}" style="${pos(v)}" aria-hidden="true"></i>`;
      case'lg':return`<div class="lg" style="${pos(v)}" aria-hidden="true"><i></i><b>prestador</b><em>TI</em></div>`;
      case'hc':return`<div class="hc ${v.v==null?'pn':''}" style="${pos(v)};--c:${v.col||'#16207A'};--hb:${v.hb||'#112B99'};--hh:${v.hh||58};--hs:${v.hs||17}"><b>${esc(v.t)}</b>${v.v!=null?`<span>${esc(v.v)}</span>`:''}${v.go!=null?`<button type="button" class="ar" data-go="${v.go}" aria-label="Abrir detalhe">&#8594;</button>`:''}</div>`;
      case'bgv':return`<div class="bgv" style="${pos(v)};--c:${v.col}"><span>${esc(v.v)}</span><small>${esc(v.sub)}</small></div>`;
      case'kc':return`<div class="kc ${v.cls||''}" style="${pos(v)};--c:${v.col}"><span>${esc(v.v)}</span><b>${esc(v.t)}</b></div>`;
      case'btns':{const L=v.lab||{};return`<div class="btns ${v.col?'col':''} ${v.cls||''}" style="${pos(v)}">${v.all?`<button type="button" data-dim="${v.dim}" data-val="" aria-pressed="${rep.f[v.dim]==null}">${esc(v.all)}</button>`:''}${v.opts.map(o=>`<button type="button" data-dim="${v.dim}" data-val="${esc(o)}" aria-pressed="${rep.f[v.dim]===o||(rep.f[v.dim]==null&&v.def===o)}">${esc(L[o]||o)}</button>`).join('')}</div>`;}
      case'tag':return`<div class="tg" style="${pos(v)}">${esc(v.text)}</div>`;
      case'h1':return`<div class="h1" style="${pos(v)}"><b>${esc(v.text)}</b><span>${esc(v.sub)}</span></div>`;
      case'bh':return`<div class="bh"><div class="lg" aria-hidden="true"><i></i><b>prestador</b><em>TI</em></div><b>${esc(v.text)}</b>${v.sub?`<span>${esc(v.sub)}</span>`:''}<em>${esc(rep.cli||'')}</em></div>`;
      case'hx':return`<div class="hx ${v.cls||''}" style="${pos(v)}${v.st?';'+v.st:''}">${v.html}</div>`;
      case'slicer':return`<label class="sl" style="${pos(v)}">${esc(v.t)}<select data-dim="${v.dim}"><option value="">Todos</option>${v.opts.map(o=>`<option ${rep.f[v.dim]===o?'selected':''}>${esc(o)}</option>`).join('')}</select></label>`;
      case'slist':return frame(v,`<div class="slist">${v.opts.map(o=>`<button type="button" data-dim="${v.dim}" data-val="${esc(o)}" aria-pressed="${v.sel===o}">${esc(o)}</button>`).join('')}</div>`);
      case'card':return`<div class="v cd ${v.plain?'pl':''} ${v.sq?'sq':''} ${v.acc?'acc':''} ${v.thin?'thin':''} ${v.cls||''}" style="${pos(v)}"><b>${esc(v.t)}</b>${v.sub?`<small>${esc(v.sub)}</small>`:''}<span>${esc(v.v)}</span></div>`;
      case'mini':return`<div class="v mi" style="${pos(v)};--c:${v.col}"><b>${esc(v.t)}</b><span>${esc(v.v)}</span></div>`;
      case'kpi':return`<div class="kp" style="${pos(v)};--c:${v.col}"><b>${esc(v.t)}</b><small>${esc(v.sub)}</small><span>${esc(v.v)}</span><i>${esc(v.note)}</i></div>`;
      case'kpi2':return`<div class="k2" style="${pos(v)};--c:${v.col}"><span>${esc(v.t)} <small>${esc(v.v)}</small></span><b>${esc(v.s)}</b></div>`;
      case'stat':return`<div class="st ${v.row?'row':''}" style="${pos(v)}"><b>${esc(v.t)}</b><span>${esc(v.v)}</span></div>`;
      case'note':return`<div class="nt ${v.cls||''}" style="${pos(v)}">${v.html}</div>`;
      case'box':return`<div class="v soft bx" style="${pos(v)}"><b>${esc(v.t)}</b><span>${esc(v.sub)}</span></div>`;
      case'cmp':return`<div class="cmp" style="${pos(v)}"><b>${esc(v.t)}</b><span>${esc(v.v)} <em class="${v.dir}">${v.dir==='down'?'↓ queda':'↓ volume'}</em></span><i style="--w:${v.dir==='down'?18:35}%"></i></div>`;
      case'rep':return`<div class="rp" style="${pos(v)};--c:${v.col}"><b>${esc(v.t)}</b><span>${esc(v.v)}</span></div>`;
      case'table':{
        const n=new Set(v.num||[]),raw=new Set(v.raw||[]);
        const td=(x,j)=>`<td class="${n.has(j)?'n':''}">${raw.has(j)?x:esc(x)}</td>`;
        return frame(v,`<div class="tb ${v.hd||''}"><table><thead><tr>${v.head.map((h,j)=>`<th class="${n.has(j)?'n':''}">${esc(h)}</th>`).join('')}</tr></thead><tbody>${v.rows.map(r=>`<tr ${v.click?`data-row="${esc(r[0])}" class="${v.sel===r[0]?'on':v.sel?'off':''}"`:''}>${r.map(td).join('')}</tr>`).join('')}</tbody>${v.foot?`<tfoot><tr>${v.foot.map((x,j)=>`<td class="${n.has(j)?'n':''}">${esc(x)}</td>`).join('')}</tr></tfoot>`:''}</table></div>`);}
      case'inv':{
        const g=(a,c)=>a.map(x=>`<td class="${c}">${x}</td>`).join('');
        return`<div class="v inv" style="${pos(v)}"><div class="tb"><table><thead><tr><th rowspan="2">Descrição</th><th rowspan="2" class="n">Total com fornecedor</th><th rowspan="2" class="n">Estoque para uso</th><th colspan="3" class="gE">Estoque</th><th colspan="3" class="gL">Laboratório</th><th colspan="3" class="gD">Descarte</th></tr><tr>${['E','L','D'].map(k=>['RJ','SP','Demais'].map(r=>`<th class="g${k}">${r}</th>`).join('')).join('')}</tr></thead><tbody>${v.I.map(r=>`<tr><td>${esc(r.n)}</td><td class="n b">${r.tot}</td><td class="n b">${r.est}</td>${g(r.e,'cE')}${g(r.l,'cL')}${g(r.d,'cD')}</tr>`).join('')}</tbody><tfoot><tr><td>TOTAL</td>${v.tot.map(x=>`<td class="n">${fmt(x)}</td>`).join('')}</tr></tfoot></table></div></div>`;}
      default:return frame(v,`<div class="ch" data-i="${i}"></div>`);
    }
  }
  function draw(){
    charts.forEach(c=>c.dispose());charts=[];
    const W=cv.clientWidth,stk=W<640;cv.classList.toggle('stk',stk);S=stk?.78:W/1280;lastW=W;
    cv.classList.toggle('book',!!rep.book);cv.classList.toggle('bz',rep.id==='z');
    const page=rep.pages[pg];PH=page.H||720;cv.style.aspectRatio=stk?'':`1280/${PH}`;const vs=page.v(ctx());cv.classList.toggle('w',page.bg==='w');
    cv.innerHTML=vs.map(html).join('');
    cv.querySelectorAll('.ch').forEach(el=>{
      const v=vs[+el.dataset.i];if(!v.o)return;
      const ch=echarts.init(el,null,{renderer:'canvas'});ch.setOption(v.o);charts.push(ch);
      if(v.click)ch.on('click',p=>{if(p.seriesName==='_t')return;v.click(v.map?.[p.name]??p.name)});
    });
    cv.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{pg=+b.dataset.go;draw()});
    cv.querySelectorAll('select[data-dim]').forEach(s=>s.onchange=()=>{rep.f[s.dataset.dim]=s.value||null;draw()});
    cv.querySelectorAll('button[data-dim]').forEach(b=>b.onclick=()=>{if(!b.dataset.val){rep.f[b.dataset.dim]=null;draw()}else ctx().on(b.dataset.dim)(b.dataset.val)});
    vs.forEach((v,i)=>{if(v.k==='table'&&v.click)cv.querySelectorAll(`.v:nth-child(${i+1}) tr[data-row]`).forEach(tr=>tr.onclick=()=>v.click(tr.dataset.row))});
    tabs.innerHTML=rep.pages.map((p,i)=>`<button type="button" aria-current="${i===pg}" data-p="${i}">${esc(p.n)}</button>`).join('');
    const act=Object.entries(rep.f).filter(([,v])=>v!=null);
    if(chips)chips.innerHTML=act.length?`<span>Filtros ativos:</span>${act.map(([k,v])=>`<button type="button" data-k="${k}">${esc(v)} ×</button>`).join('')}<button type="button" data-k="*">Limpar tudo</button>`:'<span>Clique em barras, fatias ou linhas da tabela para filtrar a página, como no Power BI.</span>';
    if(opts.count)opts.count.textContent=`${pg+1} / ${rep.pages.length}`;
  }
  tabs.onclick=e=>{const b=e.target.closest('button');if(b){pg=+b.dataset.p;draw()}};
  if(chips)chips.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k==='*')rep.f={};else rep.f[b.dataset.k]=null;draw()};
  if(opts.prev)opts.prev.onclick=()=>{pg=(pg+rep.pages.length-1)%rep.pages.length;draw()};
  if(opts.next)opts.next.onclick=()=>{pg=(pg+1)%rep.pages.length;draw()};
  const ro=new ResizeObserver(()=>{if(Math.abs(cv.clientWidth-lastW)<3)return;clearTimeout(tid);tid=setTimeout(draw,120)});ro.observe(cv);
  root.addEventListener('keydown',e=>{if(e.target.closest('select'))return;if(e.key==='ArrowRight'){pg=(pg+1)%rep.pages.length;draw()}if(e.key==='ArrowLeft'){pg=(pg+rep.pages.length-1)%rep.pages.length;draw()}});
  draw();
}

function start(){
  if(!window.echarts){document.querySelectorAll('.cv').forEach(c=>c.innerHTML='<p class="err">Não foi possível carregar a biblioteca de gráficos. Recarregue a página.</p>');return}
  Viewer(document.getElementById('dash'),[repM,repB,repA,repC]);
  Viewer(document.getElementById('bookv'),[bookA,bookZ],{prev:document.getElementById('bprev'),next:document.getElementById('bnext'),count:document.getElementById('bcount')});
}
if(document.readyState==='complete')start();else window.addEventListener('load',start);
}
