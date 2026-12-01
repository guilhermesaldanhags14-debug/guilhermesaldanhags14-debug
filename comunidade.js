const chave='alerta-comunidade-v1';
const inicial={id:'ibura',bairro:'Ibura',local:'Avenida Recife · entrada da comunidade',texto:'Moro aqui no Ibura e sempre que chove forte, a Avenida Recife, bem na entrada da comunidade, costuma alagar. Fica muito difícil entrar e sair do bairro, o trânsito trava e até quem está a pé tem dificuldade para passar. Recomendo evitar esse trecho em dias de chuva forte.',data:'Data não informada',curtiu:false,comentarios:[]};
let relatos;
try{const salvos=JSON.parse(localStorage.getItem(chave));relatos=Array.isArray(salvos)?salvos:[inicial];}catch(e){relatos=[inicial];}
const el=id=>document.getElementById(id);
function salvar(){try{localStorage.setItem(chave,JSON.stringify(relatos));return true;}catch(e){return false;}}
function elemento(tag,classe,texto){const item=document.createElement(tag);if(classe)item.className=classe;if(texto!==undefined)item.textContent=texto;return item;}
function normalizar(texto){return texto.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(); }
function renderizar(){
 const mural=el('relatos');mural.replaceChildren();el('total').textContent=relatos.length+' relato(s)';
 const filtro=el('filtro-bairro'); const anterior=filtro.value;
 const bairros=[...new Set(relatos.map(r=>r.bairro))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 filtro.replaceChildren(new Option('Todos os bairros',''),...bairros.map(b=>new Option(b,b))); filtro.value=bairros.includes(anterior)?anterior:'';
 const busca=normalizar(el('busca').value.trim());
 const visiveis=relatos.filter(r=>(!filtro.value||r.bairro===filtro.value)&&(el('filtro-ordem').value!=='uteis'||r.curtiu)&&(!busca||normalizar([r.bairro,r.local,r.texto].join(' ')).includes(busca)));
 el('contagem').textContent=visiveis.length+' de '+relatos.length+' relato(s)';
 if(!visiveis.length)mural.append(elemento('p','message','Nenhum relato encontrado. Tente outra busca ou filtro.'));
 visiveis.forEach(r=>{
  const card=elemento('article','card post');
  const topo=elemento('div','post-top');const avatar=elemento('div','avatar','M');avatar.setAttribute('aria-hidden','true');
  const info=elemento('div');info.append(elemento('strong','', 'Morador do '+r.bairro),elemento('small','post-date',r.data));topo.append(avatar,info,elemento('span','post-tag','Relato comunitário'));
  const local=elemento('h3','post-local',r.local);const texto=elemento('p','post-text',r.texto);
  const acoes=elemento('div','post-actions');const util=elemento('button','action',r.curtiu?'✓ Útil · 1':'Marcar como útil');util.type='button';util.setAttribute('aria-pressed',String(r.curtiu));util.onclick=()=>{r.curtiu=!r.curtiu;if(!salvar())el('feedback').textContent='Interação registrada apenas nesta sessão.';renderizar();};
  const detalhes=elemento('details','comments');const summary=elemento('summary','', 'Comentários ('+r.comentarios.length+')');detalhes.append(summary);
  r.comentarios.forEach(c=>{const item=elemento('div','comment');item.append(elemento('strong','','Morador'),elemento('p','',c));detalhes.append(item);});
  const form=elemento('form','comment-form');const input=elemento('input');input.required=true;input.maxLength=500;input.placeholder='Escreva um comentário';input.setAttribute('aria-label','Escreva um comentário');const enviar=elemento('button','action','Comentar');enviar.type='submit';form.append(input,enviar);form.onsubmit=e=>{e.preventDefault();const comentario=input.value.trim();if(!comentario)return;r.comentarios.push(comentario);if(!salvar())el('feedback').textContent='Comentário registrado apenas nesta sessão.';renderizar();const cards=mural.querySelectorAll('.post');cards[visiveis.indexOf(r)]?.querySelector('details')?.setAttribute('open','');};
  detalhes.append(form);acoes.append(util);card.append(topo,local,texto,acoes,detalhes);mural.append(card);
 });
}
el('relato-form').addEventListener('submit',e=>{
 e.preventDefault();const bairro=el('bairro').value.trim(),local=el('local').value.trim(),texto=el('relato').value.trim();
 if(!bairro||!local||!texto){el('feedback').textContent='Preencha todos os campos.';return;}
 relatos.unshift({id:Date.now().toString(),bairro,local,texto,data:new Date().toLocaleDateString('pt-BR'),curtiu:false,comentarios:[]});
 const persistiu=salvar();e.target.reset();el('busca').value='';el('filtro-bairro').value='';el('filtro-ordem').value='todos';renderizar();el('feedback').textContent=persistiu?'Relato publicado neste navegador.':'Relato publicado apenas nesta sessão; armazenamento indisponível.';
});
el('busca').addEventListener('input',renderizar); el('filtro-bairro').addEventListener('change',renderizar); el('filtro-ordem').addEventListener('change',renderizar); renderizar();
