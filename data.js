/* Nomes de pessoas fictícios (dados anonimizados, LGPD). */
const NOMES=['Ana Souza','Bruno Lima','Camila Rocha','Diego Martins','Eduarda Alves','Felipe Costa','Gabriela Nunes','Henrique Dias','Isabela Freitas','João Ramos','Juliana Teixeira','Lucas Moreira','Mariana Lopes','Matheus Carvalho','Natália Pires','Otávio Mendes','Paula Ribeiro','Rafael Barros','Renata Gomes','Rodrigo Farias','Sabrina Castro','Thiago Monteiro','Vanessa Araújo','Vinícius Correia','Larissa Batista','Gustavo Pinto','Beatriz Cardoso','Caio Azevedo'],GRN=['Marcos Vieira','Patrícia Melo','Ricardo Nogueira','Simone Duarte','André Cunha','Cláudia Prado','Fábio Rezende','Helena Siqueira','Leandro Moura','Adriana Torres','Sérgio Paiva','Débora Fontes','Rogério Antunes'];
/* Dados fictícios gerados com semente fixa (mesmo resultado a cada carga).
   Estrutura de colunas espelha as bases dos relatórios originais; nenhum valor é real. */
{
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R=rng(73105582);
const pickW=a=>{let s=0;for(const x of a)s+=x[1];let r=R()*s;for(const x of a){if((r-=x[1])<0)return x[0]}return a[a.length-1][0]};
const ri=(a,b)=>a+Math.floor(R()*(b-a+1));
const gauss=()=>{let u=0,v=0;while(!u)u=R();while(!v)v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const logn=(m,s)=>m*Math.exp(s*gauss());

const sum=a=>a.reduce((x,y)=>x+(y||0),0);
const CITIES=['CURITIBA','SALVADOR','RIO DE JANEIRO','GOIANIA','FLORIANOPOLIS','SOROCABA','GUARUJA','CAMPINAS','RECIFE','FORTALEZA','BELO HORIZONTE','PORTO ALEGRE','MANAUS','BRASILIA','NATAL','VITORIA','SANTOS','RIBEIRAO PRETO','LONDRINA','JOINVILLE','BELEM','CUIABA','MACEIO','SAO LUIS','UBERLANDIA','NITEROI','OSASCO','GUARULHOS','SAO PAULO','ARACAJU'];
const MARCAS=['Marca A','Marca B','Marca C','Corporativo'];
const PRIOS=['1 - Crítica','2 - Alta','3 - Moderada','4 - Baixa'];
const PRIOM=['P1 - 1h','P2 - 2h','P3 - 4h','P4 - 8h'];
const AGES=['0 a 2 dias','03 a 5 dias','06 a 15 dias','16 a 25 dias','26 a 30 dias','31 a 59 dias','Mais de 60 dias'];
const ageB=d=>d<=2?AGES[0]:d<=5?AGES[1]:d<=15?AGES[2]:d<=25?AGES[3]:d<=30?AGES[4]:d<60?AGES[5]:AGES[6];
const DIAS=25,wkend=d=>{const w=new Date(2026,10,d).getDay();return w===0||w===6};

/* ---------- Cliente A · rede de food service (Service Desk + Field) ---------- */
const A={AGES,DIAS};
{
  const CATS=[['PDV',29,['Pinpad | Não passa cartão débito/crédito','Caixa PDV | Conexão de rede','Impressora PDV | Não imprime','Sistema de vendas | Erro na aplicação','Caixa PDV | Atualização do SO','Sistema em modo offline','Caixa PDV | Não liga','Caixa PDV | Estrutura danificada','Lentidão na finalização da venda','PDV travado']],
    ['Totem',17,['Tela travada','Sem comunicação','Não imprime senha']],['PC da Gerência',8,['Lentidão','Não liga','Acesso remoto']],
    ['Tempo de Entrega',5.5,['Monitor de pedidos parado','Sem atualização']],['Relógio de Ponto - Facial',4.4,['Não reconhece face','Sem rede']],
    ['KDS',7.2,['Tela apagada','Pedido não aparece']],['Impressora Estufa',3.1,['Não imprime','Papel enroscado']],['Delivery',2.6,['Integração com app','Pedido duplicado']],
    ['Servidor',2.9,['Lentidão','Reiniciando']],['CFTV',3.8,['Câmera sem imagem','Gravador offline']],['Internet',2.3,['Sem link','Link instável']],['Firewall',1.4,['VPN caiu','Bloqueio indevido']]];
  const lojas=[];
  for(let i=0;i<160;i++)lojas.push({n:`${ri(10000,32999)} - LOJA ${CITIES[(i*7)%30]}`,m:i%37===9?'Corporativo':pickW([['Marca A',58],['Marca B',26],['Marca C',16]]),w:1/(i+4)});
  const LW=lojas.map(l=>[l,l.w]);
  const G=['SERVICE DESK N1','SERVICE DESK REVISÃO'];
  const sd=[];
  for(let d=1;d<=DIAS;d++){
    const n=wkend(d)?ri(70,95):ri(105,140);
    for(let q=0;q<n;q++){
      const L=pickW(LW),p=pickW([[0,5],[1,14],[2,27],[3,54]]),c=CATS[pickW(CATS.map((c,j)=>[j,c[1]]))];
      const open=R()<(d>=23?.21:d>=17?.03:.004),ageD=open?DIAS-d+R()*.95:0;
      const st=open?pickW([['Aberto',11],['Aguardando Atendimento',31],['Em Atendimento',34],['Pendente',24]]):'Encerrado';
      const ok=R()<[.86,.88,.90,.93][p]-(L.m==='Marca B'?.05:L.m==='Corporativo'?.03:0);
      sd.push({marca:L.m,loja:L.n,prioL:PRIOS[p],prioM:PRIOM[p],cat:c[0],sub:c[2][Math.floor(R()**1.7*c[2].length)],day:d,open,st,
        sday:open?null:Math.min(DIAS,d+(R()<.72?0:R()<.7?1:ri(2,4))),grupo:R()<.69?G[0]:G[1],age:ageB(ageD),ageH:ageD*24,
        pend:st==='Pendente'?pickW([['1ª Tentativa de Contato',61],['2ª Tentativa de Contato',39]]):null,inter:ri(1,4)+(R()<.3?ri(1,3):0),
        prazo:ok?'Dentro do Prazo':'Fora do Prazo',reab:R()<.036?'Reaberto':'Sem reabertura',tmr:open?null:logn([36,71,165,290][p],.45)});
    }
  }
  A.sd=sd;A.G=G;
  const ent=[3180,3390,2970,3260,3440,sd.length];
  A.hist={m:['jun 2026','jul 2026','ago 2026','set 2026','out 2026','nov 2026'],
    sd:{ent,inter:ent.map((x,i)=>i<5?Math.round(x*(2.35+R()*.3)):sum(sd.map(r=>r.inter))),enc:ent.map((x,i)=>i<5?Math.round(x*(.93+R()*.06)):sd.filter(r=>!r.open).length),meta:9200}};

  /* Field: backlog aberto */
  const UFS=[['SP',83],['RS',14],['MG',26],['ES',11],['RJ',34],['GO',9],['PE',13],['PR',18],['CE',10],['BA',15],['SC',8],['PA',4],['AL',3],['MA',3],['PB',2],['SE',2],['DF',6],['MS',3],['RN',2]];
  const regOf=u=>u==='SP'?'SP':u==='ES'||u==='RJ'?'ES & RJ':'Demais Regiões';
  const EQ=[['PDV',21],['Totem',17],['CFTV',7],['KDS',11],['Menu Board',5],['Impressora Estufa',9],['Pin Pad',8],['Tablet',6],['Relógio de Ponto',3],['PC da Gerência',5],['Impressora Validade',2],['Tempo de Entrega',4],['Câmera - CFTV',3],['Internet',3],['Telecom',2]];
  const fs=[];
  for(let i=0;i<276;i++){
    const est=pickW([['Aguardando Atendimento',18],['Em Atendimento',21],['Pendente',61]]);
    const mot=est==='Pendente'?pickW([['Peça cliente',37],['Peça em trânsito',41],['Liberação loja',14],['Não informado',3],['Processo cliente',5]]):null;
    const uf=pickW(UFS),a=Math.min(120,logn(9,1.05));
    fs.push({marca:pickW([['Marca A',61],['Marca B',22],['Marca C',13],['Corporativo',4]]),estado:est,motivo:mot,
      own:mot==='Peça em trânsito'||!mot?'Prestador':'Cliente',uf,regiao:regOf(uf),age:ageB(a),eq:pickW(EQ)});
  }
  A.fs=fs;A.UFS=UFS.map(x=>x[0]);
  const MOT=['Liberação loja','Não informado','Peça cliente','Peça em trânsito','Processo cliente'];A.MOT=MOT;

  /* Field: chamados encerrados no mês */
  const PRIOMF=['P1 - 4h','P2 - 8h','P3 - 12h','P4 - 24h'];A.PRIOMF=PRIOMF;
  const fc=[],fe=[];
  for(let d=1;d<=DIAS;d++){
    const n=wkend(d)?ri(28,41):ri(49,68);
    for(let q=0;q<n;q++){
      const L=pickW(LW),uf=pickW(UFS),rg=regOf(uf),p=pickW([[0,4],[1,17],[2,38],[3,41]]),c=CATS[pickW(CATS.map((c,j)=>[j,c[1]]))];
      fc.push({marca:L.m,loja:L.n,uf,regiao:rg,prioL:PRIOS[p],prioM:PRIOMF[p],cat:c[0],sub:c[2][Math.floor(R()**1.7*c[2].length)],sday:d,
        prazo:R()<({'SP':.92,'ES & RJ':.89,'Demais Regiões':.91}[rg]-[.05,.04,.02,0][p])?'Dentro do Prazo':'Fora do Prazo',
        reab:R()<.045?'Reaberto':'Sem reabertura',tmr:logn([185,395,680,1040][p],.35),inter:1+(R()<.22?1:0)});
    }
    fe.push(wkend(d)?ri(27,40):ri(48,70));
  }
  A.fc=fc;
  const fsol=Array.from({length:DIAS},(_,i)=>fc.filter(r=>r.sday===i+1).length);
  let b=0;const raw=fe.map((e,i)=>b+=e-fsol[i]),off=fs.length-raw[DIAS-1];
  A.fdays=fe.map((e,i)=>({dia:String(i+1),ent:e,sol:fsol[i],back:raw[i]+off}));
  const fent=[1360,1290,1445,1410,1325,sum(fe)];
  A.hist.fs={ent:fent,inter:fent.map((x,i)=>i<5?Math.round(x*(1.1+R()*.2)):sum(fc.map(r=>r.inter))),enc:fent.map((x,i)=>i<5?Math.round(x*(.97+R()*.07)):fc.length),meta:1700};
}

/* ---------- Cliente B · rede de farmácias (Daily: SD + Field + inventário) ---------- */
const B={};
{
  const days=[];let back=190;
  for(let d=1;d<=18;d++){
    const we=wkend(d);
    let ent=we?ri(105,190):ri(270,415);if(d===1)ent=ri(110,150);if(d===18)ent=ri(70,110);
    const sol=Math.round(ent*(d===1?.3:(.78+R()*.32)));
    back=Math.max(140,Math.min(340,back+Math.round((ent-sol)*.12+ri(-60,90)*.25)));
    days.push({dia:String(d),ent,sol,mas:(ri(2,10),d===4||d===12||d===17?1:0),back:d===18?null:back});
  }
  B.days=days;
  /* backlog SD atual */
  B.GR=['SD','SD-1.5','Plantão TI'];B.AH=['00h a 03h','04h a 07h','08h a 11h','Mais de 12h'];B.AD=['0 a 1 dia','02 dias','03 dias','Mais de 4 dias'];
  const sdb=[];
  for(let i=0;i<857;i++){
    const h=pickW([[0,27],[1,11],[2,16],[3,46]]);
    sdb.push({grupo:pickW([['SD',38],['SD-1.5',51],['Plantão TI',11]]),tipo:R()<.86?'Incidente':'Requisição',area:pickW([['Sistemas',57],['Hardware',31],['Outros',12]]),
      ageH:B.AH[h],ageD:h===3?B.AD[pickW([[0,41],[1,24],[2,13],[3,22]])]:null});
  }
  B.sdb=sdb;
  /* chamados do mês por sistema e ocorrência */
  const SIS=[['PDV',31,['Lentidão / travamento na aplicação','Cadastro','Mensagem de erro','Reset de senha de usuário','Não finaliza venda','Cupom não imprime']],
    ['Balcão',22,['Cupom de desconto não imprime','Busca de produtos / adicionar à cesta','Consulta de estoque com erro','Digitalização de receita','Consulta de CPF']],
    ['Vitrine virtual',9,['Página não carrega','Sistema não consulta produto','Embarque no terminal','Erro de acesso (matrícula)','Lentidão na consulta de produto']],
    ['Farmácia Popular',14,['Digitalizar receita','Autorização','Consulta de CPF','Digitalização (balcão)','Receita recusada']],
    ['Outros sistemas',24,['E-mail / Office','Acesso à rede','Impressora de etiquetas','Portal do colaborador','VPN']]];
  const T=sum(days.map(d=>d.ent)),oc=[];
  for(const [s,w,cs] of SIS){const tot=Math.round(T*w/100);let left=tot;
    cs.forEach((c,j)=>{const ab=j===cs.length-1?left:Math.round(tot*[.28,.23,.17,.13,.10,.05][j]*(.9+R()*.2));left-=ab;
      oc.push({sis:s,path:`Tecnologia > Sistemas > ${s} > ${c}`,ab,so:Math.round(ab*(.9+R()*.09))})});}
  B.oc=oc;B.SIS=SIS.slice(0,4).map(x=>x[0]);
  /* field */
  B.REGS=['FIELD-SP','FIELD-RJ','FIELD-CO','FIELD-NO'];B.ST=['1º Atendimento','Peça em trânsito','Pendente Peça'];
  B.AGEF=['0 a 2 dias','03 a 5 dias','06 a 15 dias','16 a 25 dias','26 a 30 dias','31 a 59 dias','Mais de 60 dias'];
  const fs=[];
  for(let i=0;i<602;i++){
    const reg=pickW([['FIELD-SP',42],['FIELD-RJ',24],['FIELD-CO',21],['FIELD-NO',13]]);
    const st=pickW([['1º Atendimento',34],['Peça em trânsito',39],['Pendente Peça',27]]);
    const a=st==='1º Atendimento'?logn(3,.8):logn(11,.95);
    fs.push({reg,st,peca:st==='Pendente Peça'?pickW([['Tira-teima',reg==='FIELD-SP'?62:0],['Micro',38],['Impressora balcão',6]]):null,
      ageF:a<=2?B.AGEF[0]:a<=5?B.AGEF[1]:a<=15?B.AGEF[2]:a<=25?B.AGEF[3]:a<=30?B.AGEF[4]:a<60?B.AGEF[5]:B.AGEF[6]});
  }
  B.fs=fs;
  B.fd={};const RW={'FIELD-SP':[.41,96],'FIELD-RJ':[.23,58],'FIELD-CO':[.21,49],'FIELD-NO':[.15,37]};
  for(const r of B.REGS){const [w,end]=RW[r];const ent=[],sol=[];
    for(let d=1;d<=17;d++){const we=wkend(d);ent.push(Math.max(0,Math.round((we?22:81)*w*(.7+R()*.6))));sol.push(Math.max(0,Math.round((we?24:83)*w*(.6+R()*.8))))}
    let b=0;const raw=ent.map((e,i)=>b+=e-sol[i]),off=end-raw[16];
    B.fd[r]=ent.map((e,i)=>({dia:String(i+1),ent:e,sol:sol[i],back:Math.max(4,Math.round(end+(raw[i]+off-end)*.45))}));}
  B.fd.all=B.fd['FIELD-SP'].map((x,i)=>{const o={dia:x.dia,ent:0,sol:0,back:0};for(const r of B.REGS){o.ent+=B.fd[r][i].ent;o.sol+=B.fd[r][i].sol;o.back+=B.fd[r][i].back}return o});
  const INV=['Impressora de PDV','Teclado Gertec','Teclado convencional','Gaveta horizontal','Monitor 15"','Leitor de código de barras','Micro','Impressora balcão I9','Impressora balcão L42','Display do cliente','Tira-teima','Estabilizador','Modem 4G','Switch','Scanner','Firewall'];
  B.inv=INV.map((n,i)=>{const base=Math.round(1150/(i+1.9));const e=[0,0,0].map(()=>ri(0,base/3|0)),l=[0,0,0].map(()=>ri(0,base/5|0)),d=[0,0,0].map(()=>ri(0,base/6|0));
    const est=e[0]+e[1]+e[2];return{n,tot:est+l[0]+l[1]+l[2]+d[0]+d[1]+d[2]+ri(0,base/4|0),est,e,l,d}});
}

/* ---------- Cliente B · Service Desk (produtividade e SLA) ---------- */
const C={};
{
  const ANA=Array.from({length:28},(_,i)=>[NOMES[i],.45+R()*1.3]);
  const CATS=[['Sistema de vendas (PDV)',24],['Pinpad / TEF',14],['Impressora fiscal',12],['Acesso / senha',11],['Rede / internet',9],['Farmácia Popular',8],['Balcão de vendas',7],['E-mail / Office',6],['Vitrine virtual',5],['Leitor de código',4]];
  const GR=[['N1 Service Desk',58],['N1.5 Service Desk',22],['Sistemas',12],['Infraestrutura',8]];
  const PR=['1 - Crítica','2 - Alta','3 - Média','4 - Baixa'];
  const rows=[];
  for(let i=0;i<6100;i++){
    let day=ri(1,19);if(day===19&&R()<.55)day=ri(1,18);
    const open=R()<(day>=16?.17:day>=10?.05:.015);
    const p=pickW([[0,3],[1,12],[2,35],[3,50]]),grupo=pickW(GR);
    const sday=open?null:Math.min(19,day+Math.floor(logn(.35,1.1)));
    const rest=open?Math.round((R()*110-62)*10)/10:null;
    rows.push({id:`INC${(4100000+i*7+ri(0,6))}`,day,open,prio:PR[p],grupo,cat:pickW(CATS),
      st:open?pickW([['Novo',20],['Em atendimento',35],['Pendente solicitante',30],['Pendente fornecedor',15]]):'Solucionado',
      ana:open?'—':(R()<.96?pickW(ANA):'Sem analista'),sday,ok:open?rest>=0:R()<[.9,.91,.935,.945][p]-(grupo==='Sistemas'?.06:0),rest});
  }
  C.rows=rows;C.PR=PR;C.HOJE=19;
}

/* ---------- Books (séries mensais fictícias) ---------- */
const K={};
{
  K.m13=['nov-25','dez-25','jan-26','fev-26','mar-26','abr-26','mai-26','jun-26','jul-26','ago-26','set-26','out-26','nov-26'];
  K.slaSD=[.84,.86,.81,.85,.88,.87,.90,.89,.91,.88,.93,.94,.95];
  K.slaFS=[.90,.88,.91,.87,.89,.92,.93,.90,.94,.91,.92,.96,.94];
  K.slaG=K.slaSD.map((v,i)=>Math.round((v*.8+K.slaFS[i]*.2)*100)/100);
  K.volSD=[8240,7410,9120,8650,9480,8830,8120,7760,8390,9050,8570,8210,7900];
  K.volFS=[1510,1380,1620,1570,1440,1690,1730,1590,1480,1650,1540,1460,1430];
  K.pre={cats:['Impressora fiscal','Sistema PDV','Rede / internet','Leitor de código','Gaveta','Teclado'],
    lojas:['Loja 014','Loja 027','Loja 033','Loja 041','Loja 058','Loja 062','Loja 075','Loja 089','Loja 093','Loja 104'].map(n=>({n,a:[ri(4,12),ri(5,14),ri(2,8),ri(1,6),ri(1,5),ri(0,4)],d:[ri(1,6),ri(2,8),ri(1,5),ri(0,3),ri(0,2),ri(0,2)]})),
    meses:['mai-26','jun-26','jul-26','ago-26','set-26','out-26']};
  K.pre.mes=K.pre.lojas.map(()=>[ri(14,22),ri(15,24),ri(16,25),ri(9,14),ri(6,11),ri(5,10)]);
  K.log=[['Teclado convencional',97],['Mouse',88],['Monitor 15"',63],['Teclado Gertec',59],['Impressora I9',41],['Micro',36],['Gaveta horizontal',33],['Display',25],['Impressora L42',21]]
    .map(([n,t])=>{const s=Math.round(t*(.45+R()*.45));return{n,t,s,e:t-s}});
  K.csd=(()=>{const d=[];let b=150;for(let i=0;i<31;i++){const we=i===0?false:wkend(i);const ent=we?ri(90,170):ri(240,380),sol=Math.round(ent*(.55+R()*.15)),dir=Math.round(ent*(.18+R()*.12));
    b=Math.max(60,Math.min(430,b+Math.round((ent-sol-dir)*.2)+ri(-30,30)));d.push({l:i===0?'31/out':String(i).padStart(2,'0'),ent,sol,dir,inc:[4,12,17,25].includes(i)?1:0,back:b,we})}return d})();  K.prod={a:Array.from({length:16},(_,i)=>i<2?ri(180,210):ri(260,450)),b:Array.from({length:7},()=>ri(215,340)),parc:ri(110,130)};
  K.rep={tipos:['Micro','Impressora','Leitor de código','Gaveta','Teclado','Monitor'],meses:['out-25','nov-25','dez-25','jan-26','fev-26'],
    v:[[4,3,2,1,1,0],[11,9,12,5,8,4],[23,17,19,11,13,6],[37,28,24,16,22,9],[45,39,33,24,28,13]]};
}

/* ---------- complementos para os dailies refeitos a partir dos .pbix ---------- */
{
  /* A · Service Desk: status agrupado, categoria agrupada e série diária com direcionados */
  const GRP=c=>c==='PDV'||c==='Totem'||c==='KDS'?c:'Outros';
  for(const r of A.sd){r.sta=r.st==='Pendente'?'Pendência do Solicitante':'Em atendimento';r.cag=GRP(r.cat);
    if(r.open){r.ageH=r.day>=24?R()*30+(R()<.25?14:0):24*(DIAS-r.day)+R()*20}}
  A.sdd=[];for(let d=1;d<=DIAS;d++){const ab=A.sd.filter(r=>r.day===d).length,s=A.sd.filter(r=>r.sday===d),dir=Math.round(s.length*(.28+R()*.1));
    const bt=A.sd.filter(r=>r.day<=d&&(r.open||r.sday>d)).length,pd=Math.round(bt*(.38+R()*.2));
    A.sdd.push({dia:String(d),ab,sol:s.length-dir,dir,bt,eng:bt-pd,pend:pd})}
  A.fdd=A.fdays.map(x=>{const cli=Math.round(x.back*(.43+R()*.12));return{...x,bt:x.back,eng:x.back-cli,cli}});
  A.REGL={'SP':'Field-SP','ES & RJ':'Field-RJ','Demais Regiões':'Field-Demais Regiões'};

  /* B · histórico de 6 meses */
  const m6=['jun 2026','jul 2026','ago 2026','set 2026','out 2026','nov 2026'];
  const sab=[8390,9050,8570,8210,7980,sum(B.days.map(d=>d.ent))].map((x,i)=>i<5?Math.round(x*(.92+R()*.1)):x);
  B.hist={m:m6,sd:{ab:sab,tr:sab.map(x=>Math.round(x*(1.04+R()*.05))),enc:sab.map((x,i)=>i<5?Math.round(x*(.66+R()*.08)):sum(B.days.map(d=>d.sol)))},
    fs:{ab:[1590,1480,1650,1540,1460,sum(B.fd.all.map(d=>d.ent))],enc:[1545,1510,1585,1570,1420,sum(B.fd.all.map(d=>d.sol))],meta:1500}};
  for(const d of B.days){d.dir=Math.round(d.sol*(.26+R()*.12));d.so=d.sol-d.dir}

  /* B · chamados SD do mês (SLA, ofensores) */
  const GRS=Array.from({length:11},(_,i)=>[GRN[i],1/(i+3)]).concat([['Matriz',.004],['Delivery',.002]]);
  const CAA=[['PDV',38,['Sistemas > PDV > Cadastro','Sistemas > PDV > Lentidão na aplicação','Sistemas > PDV > Mensagem de erro','Sistemas > PDV > Reset de senha de usuário','Sistemas > PDV > Usuário bloqueado','Sistemas > PDV > Não finaliza venda']],
    ['Balcão',21,['Sistemas > Balcão > Cupom de desconto não imprime','Sistemas > Balcão > Consulta de estoque']],['Impressora térmica',13,['Hardware > Impressora térmica > Não imprime']],
    ['Impressora multifuncional',11,['Hardware > Impressora multifuncional > Não imprime']],['Farmácia Popular',8,['Sistemas > Farmácia Popular > Erro na operação']],['Retire na loja',9,['Sistemas > Retire na loja > Erro na conferência do pedido']]];
  const LJ=Array.from({length:90},(_,i)=>[`LOJA ${CITIES[(i*11)%30]} ${['I','II','III','IV','V'][i%5]}`,1/(i+5)]);
  B.sdt=[];
  for(let i=0;i<2740;i++){const p=pickW([['Alta',11],['Baixa',22],['Crítica',3],['Média',64]]),c=CAA[pickW(CAA.map((x,j)=>[j,x[1]]))];
    B.sdt.push({prio:p,gr:pickW(GRS),loja:pickW(LJ),caa:c[0],cpath:c[2][Math.floor(R()**1.4*c[2].length)],
      ok:R()<({'Alta':.90,'Baixa':.97,'Crítica':.89,'Média':.95}[p]),
      sts:pickW([['Em atendimento (atribuído)',12],['Fechado',51],['Pendente',5],['Solucionado',32]])})}
  B.GRS=GRS.map(x=>x[0]);B.PRB=['Alta','Baixa','Crítica','Média'];

  /* B · backlog SD com status (aging) */
  for(const r of B.sdb){r.sta=R()<.33?'Pendente':'Em atendimento (atribuído)';r.dd=r.ageD==='Mais de 4 dias'?ri(1,7):null}
  B.sdb=B.sdb.slice(0,243);

  /* B · backlog Field refeito com os 4 status do relatório */
  const PEC=[['Leitor de código de barras - balcão',5],['Leitor de código de barras - PDV',7],['Micro',4],['Mouse',8],['Teclado Gertec',3],['Teclado convencional',9],['Switch',4],['Display do cliente',3],['Gaveta horizontal',2],['Gaveta aberta',2],['Impressora balcão L42',3],['Pinpad',2],['Tira-teima',1]];
  B.ST4=['1º Atendimento','Peça em Trânsito','Pendente','Pendente Peça'];
  B.fs=[];
  for(let i=0;i<585;i++){const reg=pickW([['FIELD-SP',39],['FIELD-RJ',25],['FIELD-CO',20],['FIELD-NO',16]]);
    const st=pickW([['1º Atendimento',reg==='FIELD-SP'?24:31],['Peça em Trânsito',reg==='FIELD-SP'?33:28],['Pendente',reg==='FIELD-SP'?16:12],['Pendente Peça',reg==='FIELD-SP'?27:29]]);
    const a=st==='1º Atendimento'?logn(4,1):st==='Pendente Peça'?logn(12,.9):logn(8,.9);
    B.fs.push({reg,st,peca:st==='Peça em Trânsito'||st==='Pendente Peça'?pickW(PEC):null,
      ageF:a<=2?B.AGEF[0]:a<=5?B.AGEF[1]:a<=15?B.AGEF[2]:a<=25?B.AGEF[3]:a<=30?B.AGEF[4]:a<60?B.AGEF[5]:B.AGEF[6]})}
  B.fs=B.fs.slice(0,248);
  for(const r of B.REGS)B.fd[r]=B.fd[r].map(x=>{const cli=Math.round(x.back*(.52+R()*.1));return{...x,cli,eng:x.back-cli}});
  B.fd.all=B.fd.all.map((x,i)=>({...x,cli:sum(B.REGS.map(r=>B.fd[r][i].cli)),eng:sum(B.REGS.map(r=>B.fd[r][i].eng))}));

  /* B · chamados Field do mês (SLA por região, ofensores) */
  const PER=[['Teclado',62],['Mouse',55],['Monitor',41],['Display do cliente',33],['Teclado Gertec',28]],HW=[['Impressora PDV',87],['Computador',74],['Impressora balcão',58],['Pinpad',49],['Solicitação de peça',31]];
  B.fc=[];
  for(let i=0;i<930;i++){const reg=pickW([['FIELD-SP',45],['FIELD-RJ',21],['FIELD-CO',19],['FIELD-NO',15]]),p=pickW([['Alta',9],['Baixa',8],['Crítica',2],['Média',81]]);
    const kind=R();B.fc.push({reg,prio:p,ok:R()<({'FIELD-SP':.95,'FIELD-RJ':.94,'FIELD-CO':.93,'FIELD-NO':.96}[reg])-(p==='Alta'?.08:0),
      gr:pickW(GRS.slice(0,11)),loja:pickW(LJ),sts:pickW([['Fechado',64],['Pendente',7],['Solucionado',29]]),
      per:kind<.32?pickW(PER):null,hw:kind>=.32&&kind<.72?pickW(HW):null})}
  B.slaAnt={'FIELD-SP':.94,'FIELD-RJ':.96,'FIELD-CO':.94,'FIELD-NO':.93};
}
/* ---------- C · Produtividade (SD), refeito a partir do .pbix (gerado no fim para não mudar os outros dados) ---------- */
{
  const PR=['Crítica','Alta','Média','Baixa'],SLAH={'Crítica':4,'Alta':8,'Média':24,'Baixa':48};
  const CP=[['Sistemas > PDV > Cadastro',212],['Sistemas > Balcão > Cupom de desconto não imprime',187],['Sistemas > PDV > Mensagem de erro',239],['Sistemas > PDV > Lentidão na aplicação',164],
    ['Sistemas > Farmácia Popular > Erro na operação',73],['Hardware > Impressora Térmica > Não imprime',118],['Hardware > Impressora Multifuncional > Não imprime',81],['Sistemas > PDV > Reset de senha de usuário',96],
    ['Hardware > Pinpad > Mensagem de erro',44],['Sistemas > PDV > Usuário bloqueado',67],['Sistemas > PDV > Problema na impressora',58],['Sistemas > Retire na Loja > Erro na conferência do pedido',71],
    ['Hardware > Impressora Multifuncional > Não digitaliza (scanner)',39],['Hardware > Impressora PDV > Não imprime',62],['Sistemas > PDV > Não finaliza venda',53],['Hardware > Impressora Térmica > Impressão desconfigurada',47],
    ['Sistemas > Sistemas de Loja > Indisponibilidade da aplicação',19],['Hardware > Tira Teima > Mensagem de erro',28],['Sistemas > PDV > Parcelamentos e pagamentos',31],['Hardware > Computador > CPU Balcão > Computador lento',35],
    ['Internet (Navegadores) > Não acessa a página',22],['Hardware > Gaveta de Caixa > Não abre/fecha',26],['Hardware > Pinpad > Não liga',17],['Hardware > Pinpad > Problemas físicos',24],
    ['Periférico > Monitor > Monitor PDV > Não liga',21],['Hardware > Computador > CPU Balcão > Mensagem de erro',15]];
  const ANA=Array.from({length:28},(_,i)=>[NOMES[i],Math.pow(.88,i)+.02]);
  const TB=['<1h','2h','4h','6h','8h','12h','24h+'],TW=[9,18,26,22,17,13,5],TR=[[0,1],[1,2],[2,4],[4,6],[6,8],[8,12],[12,30]];
  const H=19,rows=[];
  for(let i=0;i<3100;i++){
    const day=ri(1,H),open=R()<(day>=16?.2:day>=10?.05:.012);
    const p=pickW([[0,3],[1,13],[2,48],[3,36]]),grupo=R()<.62?'SD':'SD-1.5',cp=pickW(open?CP.map(([k,w])=>[k,Math.pow(w,.35)]):CP);
    const sday=open?null:Math.min(H,day+Math.floor(logn(.35,1.1)));
    let rest=null,bk=null;
    if(open){if(R()<.13)rest=-(R()*40+.2);else{const k=pickW(TW.map((w,j)=>[j,w]));rest=TR[k][0]+R()*(TR[k][1]-TR[k][0]);bk=TB[k]}}
    const okP={'Crítica':.91,'Alta':.90,'Média':.94,'Baixa':.96}[PR[p]]+(grupo==='SD'?.015:-.04);
    rows.push({id:String(7100000+i*23+ri(0,20)),day,open,prio:PR[p],grupo,cat:cp,cat2:cp.split(' > ')[1],tipo:R()<.04?'Requisição':'Incidente',
      st:open?(R()<.65?'Em atendimento':'Pendente'):'Solucionado',ana:open?'—':pickW(ANA),sday,ok:open?rest>=0:R()<okP,rest,bk,slaH:SLAH[PR[p]]});
  }
  C.rows=rows;C.PR=PR;C.HOJE=H;C.TB=TB;
}
window.DATA={A,B,C,K,MARCAS,PRIOS,PRIOM,AGES};
}
