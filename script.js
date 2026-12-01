const {pontos,trechos,niveis,textos}=Mapa;
const $=id=>document.getElementById(id);
const cores={alto:'#b83b45',moderado:'#a96816',baixo:'#307761',sem:'#637987'};
const nivel=t=>Regras.nivelDoTrecho(t);
const badge=t=>'<span class="badge '+(niveis[t.nivel]?t.nivel:'sem')+'"><i class="dot"></i>'+nivel(t).nome+'</span>';
$('aviso').textContent=textos.aviso;
$('orientacao').textContent=textos.orientacao;
['origem','destino'].forEach(id=>{$(id).innerHTML='<option value="">Selecione um ponto</option>'+pontos.map(p=>'<option value="'+p.id+'">'+p.id+' — '+p.bairro+'</option>').join('');});
$('origem').value='E1';$('destino').value='E4';
$('bloqueios').innerHTML=trechos.map(t=>'<label><input type="checkbox" value="'+t.id+'"><span>'+t.id+' · '+t.de+'–'+t.para+'</span><small>'+nivel(t).nome+'</small></label>').join('');
function atualizarTabela(){ const q=$('busca-trecho').value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); const filtro=$('filtro-nivel').value; const visiveis=trechos.filter(t=>{const bairros=pontos.filter(p=>p.id===t.de||p.id===t.para).map(p=>p.bairro).join(' '); return (!filtro||t.nivel===filtro)&&(!q||[t.id,t.de,t.para,bairros,nivel(t).nome].join(' ').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(q));}); $('contagem-trechos').textContent=visiveis.length+' de '+trechos.length+' trecho(s)'; $('tabela').innerHTML=visiveis.map(t=>'<tr><td><strong>'+t.id+'</strong></td><td>'+t.de+' – '+t.para+'</td><td>'+t.tempo+' min</td><td>'+badge(t)+'</td><td>+'+nivel(t).penalidade+'</td><td><strong>'+Regras.calcularCustoTrecho(t)+'</strong></td></tr>').join('')||'<tr><td colspan="6">Nenhum trecho encontrado.</td></tr>'; } $('busca-trecho').addEventListener('input',atualizarTabela); $('filtro-nivel').addEventListener('change',atualizarTabela); atualizarTabela();
$('legend').innerHTML=Object.entries(niveis).map(([id,n])=>'<span class="'+id+'"><i class="dot"></i>'+n.nome+'</span>').join('');
function desenharMapa(bloqueados,rota){
 const ativos=rota?rota.trechos.map(t=>t.id):[];
 const labels={T1:[195,99],T2:[435,99],T3:[195,267],T4:[435,267],T5:[355,180]};
 let svg='<svg viewBox="0 0 640 360" role="img" aria-labelledby="map-title map-desc"><title id="map-title">Mapa dos bairros A a D</title><desc id="map-desc">Cinco trechos ligam quatro pontos, com cores indicando o histórico.</desc>';
 for(let x=20;x<640;x+=30)for(let y=20;y<360;y+=30)svg+='<circle cx="'+x+'" cy="'+y+'" r="1" fill="#d5e2e8"/>';
 trechos.forEach(t=>{
  const a=pontos.find(p=>p.id===t.de), b=pontos.find(p=>p.id===t.para);
  const bloqueado=bloqueados.includes(t.id), ativo=ativos.includes(t.id);
  const l=labels[t.id];
  const path=' x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" ';
  if(ativo)svg+='<line'+path+'stroke="#b4dce9" stroke-width="15" stroke-linecap="round"/>';
  svg+='<line'+path+'stroke="'+(bloqueado?'#89969b':cores[t.nivel])+'" stroke-width="'+(ativo?7:4)+'" stroke-linecap="round" '+(bloqueado?'stroke-dasharray="8 9"':'')+'/>';
  svg+='<g><title>'+t.id+' · '+nivel(t).nome+' · '+t.tempo+' min</title><rect x="'+(l[0]-34)+'" y="'+(l[1]-14)+'" width="68" height="28" rx="5" fill="#fff" stroke="#d3e0e5"/><text x="'+l[0]+'" y="'+(l[1]+4)+'" text-anchor="middle" font-size="12" font-weight="650" fill="#21333e">'+t.id+' · '+t.tempo+'m</text></g>';
  if(bloqueado)svg+='<text x="'+l[0]+'" y="'+(l[1]+28)+'" text-anchor="middle" fill="#96343a" font-size="11" font-weight="700">BLOQUEADO</text>';
 });
 pontos.forEach(p=>{
 const selected=p.id===$('origem').value||p.id===$('destino').value;
 svg+='<g><title>'+p.bairro+' · '+niveis[p.nivel].nome+'</title><circle cx="'+p.x+'" cy="'+p.y+'" r="30" fill="#fff" stroke="'+(selected?'#175c76':cores[p.nivel])+'" stroke-width="'+(selected?4:2)+'"/><text x="'+p.x+'" y="'+(p.y+6)+'" font-size="20" text-anchor="middle" font-weight="750" fill="#20313d">'+p.id+'</text><text x="'+p.x+'" y="'+(p.y+(p.id==='E3'?48:-40))+'" font-size="13" text-anchor="middle" font-weight="650" fill="#304d5d">'+p.bairro+'</text></g>';
 });
 $('mapa').innerHTML=svg+'</svg>';
}
function cartao(r,kind,selecionada=false){
 return '<article class="route '+(selecionada?'selected':'')+'"><div class="route-kind">'+kind+'</div><div class="route-name">'+r.pontos.join(' → ')+'</div><div class="metrics"><div><strong>'+r.tempo+' min</strong><small>Tempo de referência</small></div><div><strong>+'+r.penalidade+'</strong><small>Penalidade</small></div><div><strong>'+r.custo+'</strong><small>Custo total</small></div></div><ul>'+r.trechos.map(t=>'<li><strong>'+t.id+' · '+t.de+'–'+t.para+'</strong> '+badge(t)+'<span>'+nivel(t).descricao+'</span></li>').join('')+'</ul></article>';
}
function atualizar(){
 const bloqueados=[...$('bloqueios').querySelectorAll('input:checked')].map(i=>i.value);
 $('blocked-count').textContent=bloqueados.length?bloqueados.length+' bloqueado(s)':'Nenhum';
 const evitar=$('evitar').checked;
 const r=Regras.calcularRotas($('origem').value,$('destino').value,bloqueados,evitar);
 desenharMapa(bloqueados,r.recomendada);
 let html='<div class="result-title"><div><p class="eyebrow">RESULTADO DA CONSULTA</p><h2>Rotas disponíveis</h2></div><p>'+r.rotas.length+' caminho(s) cadastrado(s)</p></div>';
 if(r.erro)html+='<p class="message error" role="alert">'+r.erro+'</p>';
 else if(!r.recomendada)html+='<p class="message error">Sem rota. Não existe rota alternativa cadastrada para esse percurso com os bloqueios selecionados.</p>';
 else{
  if(r.fallback)html+='<p class="message warning"><strong>Não existe rota que evite todos os trechos com histórico moderado ou alto.</strong> A rota recomendada da v0.1 (sem a opção) passa por pontos de atenção. Os bloqueios continuam aplicados.</p>';
  else if(evitar)html+='<p class="message">Preferência v0.2 aplicada. Trechos evitados: '+(r.evitados.join(', ')||'nenhum disponível')+'.</p>';
  if(!r.alternativas.length)html+='<p class="message">Não existe outra rota alternativa cadastrada para esse percurso.</p>';
  const outras=[...r.alternativas].sort((a,b)=>(a===r.maisRapida?-1:b===r.maisRapida?1:0));
  html+='<div class="route-grid">'+cartao(r.recomendada,r.fallback?'Rota sem a opção · v0.1':'Rota recomendada'+(r.recomendada===r.maisRapida?' · mais rápida':''),true)+outras.map(a=>cartao(a,(a===r.maisRapida?'Rota mais rápida':'Outra alternativa')+(evitar&&a.trechos.some(t=>['alto','moderado'].includes(t.nivel))?' · não atende à preferência':''))).join('')+'</div>';
 }
 html+='<p class="fine"><strong>Lembrete:</strong> '+textos.aviso+' '+textos.orientacao+'</p>';
 $('resultado').innerHTML=html;
}
$('form').addEventListener('submit',e=>{e.preventDefault();atualizar();});
$('form').addEventListener('change',atualizar);
$('reset').addEventListener('click',()=>{$('origem').value='E1';$('destino').value='E4';$('evitar').checked=false;$('bloqueios').querySelectorAll('input').forEach(i=>i.checked=false);atualizar();});
atualizar();

