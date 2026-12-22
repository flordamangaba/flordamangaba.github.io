// Vagas da sede 2027. A ficha envia para o Formulário Google "Vagas da Sede 2027 - Flor da Mangaba (site)";
// as respostas ficam na planilha "Vagas da Sede 2027 - Inscrições", no Drive da Associação (automação em Vagas.gs).
(function () {
  const ABERTO = false; // true libera a página. Abrir também o formulário: vagasAbrir() no Apps Script.
  const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSfPZBTkFidgzQxWqEdtkXudwC1fTls6nrts6A-XBOxdW2YaDw/formResponse';
  const CAMPOS = {
    "protocolo": "entry.872797706",
    "turma": "entry.1654670449",
    "nome": "entry.1717014947",
    "apelido": "entry.238899482",
    "nascimento": "entry.1237607056",
    "genero": "entry.16781085",
    "comunidade": "entry.742416495",
    "whatsapp": "entry.1444938395",
    "escola": "entry.2147344029",
    "serie": "entry.30196322",
    "turno": "entry.1579516593",
    "dancarino": "entry.1431303158",
    "social": "entry.408881308",
    "filho": "entry.1502527031",
    "associado": "entry.1847848539",
    "participa": "entry.375880879",
    "resp_nome": "entry.1055842646",
    "resp_parentesco": "entry.1277894010",
    "resp_whatsapp": "entry.443443033",
    "resp_email": "entry.951989202",
    "emergencia": "entry.1636752684",
    "cuidados": "entry.1248094519",
    "a_decl": "entry.102204624",
    "a_part": "entry.2004457271",
    "a_saida": "entry.1951923545",
    "a_reg": "entry.386298847",
    "a_dados": "entry.1721704035",
    "imagem": "entry.1456691902"
};
  const $ = i => document.getElementById(i);
  const previa = !ABERTO && new URLSearchParams(location.search).has('previa');
  if (ABERTO || previa) { $('em-breve').hidden = true; $('conteudo-vagas').hidden = false; $('vg-previa').hidden = !previa; }
  const form = $('vagas-form'), f = form.elements, erro = $('vg-erro');
  const marcados = n => [...form.querySelectorAll('input[name="' + n + '"]:checked')].map(i => i.value);

  function idade() { // em 15/02/2027, início das aulas
    const p = f.nascimento.value.split('-').map(Number); if (p.length !== 3 || p[0] < 1900) return null;
    return 2027 - p[0] - (p[1] > 2 || (p[1] === 2 && p[2] > 15) ? 1 : 0);
  }
  function turma() { const t = f.turno.value; return t === 'Manhã' ? 'Tarde' : t === 'Tarde' ? 'Manhã' : t === 'Integral' ? '' : f.turma.value; }
  function mostra(el, sim) { el.hidden = !sim; el.querySelectorAll('input, select').forEach(i => i.disabled = !sim); }
  function atualiza(e) {
    if (e && e.target.name === 'social' && e.target.checked) form.querySelectorAll('input[name=social]').forEach(i => {
      const nenhum = v => v.startsWith('Nenhum'); if (i !== e.target && (nenhum(i.value) || nenhum(e.target.value))) i.checked = false;
    });
    const a = idade(), t = f.turno.value;
    $('vg-aviso-idade').textContent = a !== null && (a < 12 || a > 17) ? 'As vagas são para quem tem de 12 a 17 anos em 15/02/2027.' : '';
    mostra($('vg-turma'), t === 'Noite' || t.startsWith('Não'));
    mostra($('vg-assoc'), marcados('filho')[0] === 'Sim');
    $('vg-aviso-turma').textContent = t === 'Integral' ? 'As turmas funcionam de manhã e à tarde, então não há turma compatível com o período integral.' : (t === 'Manhã' || t === 'Tarde') ? 'Turma da ' + turma().toLowerCase() + ', no turno contrário ao da escola.' : '';
  }
  function valida() {
    form.querySelectorAll('.campo-invalido').forEach(x => x.classList.remove('campo-invalido'));
    const a = idade();
    if (a !== null && (a < 12 || a > 17)) { f.nascimento.focus(); return 'As vagas são para quem tem de 12 a 17 anos em 15/02/2027.'; }
    if (f.turno.value === 'Integral') { f.turno.focus(); return 'Não há turma compatível com o período integral.'; }
    for (const g of form.querySelectorAll('[data-obrigatorio]')) if (!marcados(g.dataset.obrigatorio).length) {
      g.classList.add('campo-invalido'); g.scrollIntoView({ behavior: 'smooth', block: 'center' }); return 'Marque uma opção em: ' + g.dataset.rotulo + '.';
    }
    if (!form.checkValidity()) { form.reportValidity(); return 'Falta preencher algum campo obrigatório.'; }
    return '';
  }
  function protocolo() {
    const letras = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', b = crypto.getRandomValues(new Uint8Array(6));
    return 'FM27-' + [...b].map(x => letras[x % letras.length]).join('');
  }
  let enviado = '';
  form.addEventListener('change', atualiza); atualiza();
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (f.site.value) return;
    const msg = valida(); erro.textContent = msg; if (msg) return;
    if (!ABERTO) { erro.textContent = 'Ficha completa. Nada foi enviado, porque as inscrições ainda não abriram.'; return; }
    enviado = enviado || protocolo(); // repetir após falha mantém o protocolo
    const dados = new FormData();
    Object.keys(CAMPOS).forEach(n => {
      let v;
      if (n === 'protocolo') v = enviado;
      else if (n === 'turma') v = turma();
      else if (n === 'nascimento') v = f.nascimento.value.split('-').reverse().join('/');
      else if (n.startsWith('a_')) v = f[n].checked ? f[n].nextElementSibling.textContent.trim() : '';
      else if (['dancarino', 'social', 'filho', 'participa', 'imagem'].includes(n)) v = marcados(n).join(', ');
      else v = f[n].disabled ? '' : f[n].value.trim();
      if (v) dados.append(CAMPOS[n], v);
    });
    const b = form.querySelector('button[type=submit]'); b.disabled = true; erro.textContent = 'Enviando…';
    try {
      await fetch(FORM_URL, { method: 'POST', mode: 'no-cors', body: dados });
      erro.textContent = ''; $('vg-protocolo').textContent = enviado; enviado = '';
      form.hidden = true; $('vg-sucesso').hidden = false; $('vg-sucesso').scrollIntoView({ block: 'center' }); $('vg-sucesso').focus({ preventScroll: true });
    } catch (x) { erro.textContent = 'Não foi possível enviar agora. Verifique a internet e tente de novo.'; }
    b.disabled = false;
  });
  $('vg-outra').addEventListener('click', () => { form.reset(); atualiza(); form.hidden = false; $('vg-sucesso').hidden = true; $('ficha').scrollIntoView(); });
})();
