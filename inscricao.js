// Ficha de inscrição 2027 da Associação Flor da Mangaba.
// Envia para o Formulário Google "Inscrições 2027 - Flor da Mangaba (site)"; as respostas ficam na planilha
// "Inscrições 2027 - Associação Flor da Mangaba" no Drive da Associação. Os IDs dos campos estão em CAMPOS.
(function () {
  const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSeH-9Xv22QCuD9k9ubtohZtnGzxEvtyuA0A8RwxONHyRnkVFw/formResponse';
  const CAMPOS = {
    "Tipo de inscrição": 'entry.443970869',
    "Vaga de dança": 'entry.923964685',
    "Nome completo": 'entry.161735912',
    "Como gosta de ser chamado(a)": 'entry.1304506591',
    "Data de nascimento": 'entry.1934093704',
    "Idade": 'entry.87047978',
    "Gênero": 'entry.1477133040',
    "WhatsApp do participante": 'entry.1054443654',
    "Comunidade ou bairro": 'entry.668432247',
    "Cidade": 'entry.450812558',
    "Como quer participar": 'entry.1839144634',
    "Qual item do boi": 'entry.584265277',
    "Já participou da Flor da Mangaba": 'entry.135107185',
    "Como ficou sabendo": 'entry.1679654458',
    "Como pode contribuir": 'entry.1859284707',
    "Camisa (tamanho)": 'entry.261096358',
    "Camisa (modelo)": 'entry.736425935',
    "Short (tamanho)": 'entry.939402708',
    "Calçado (número)": 'entry.1185904268',
    "Altura": 'entry.1382302213',
    "Dias disponíveis": 'entry.459079313',
    "Turnos disponíveis": 'entry.929902427',
    "Responsável: nome": 'entry.1965772872',
    "Responsável: parentesco": 'entry.1430400488',
    "Responsável: WhatsApp": 'entry.1497117690',
    "Contato de emergência": 'entry.1540939460',
    "Quem pode buscar": 'entry.1442004499',
    "Escola e série": 'entry.105520029',
    "O que mais gosta de fazer": 'entry.1348813406',
    "O que quer aprender na Flor": 'entry.1701281230',
    "Parte do boi que mais gosta / item que sonha ser": 'entry.369760274',
    "Quem admira": 'entry.1636142346',
    "Qual é o seu sonho": 'entry.1003346260',
    "Uma coisa que faz muito bem": 'entry.2032367477',
    "O que a Flor significa para você": 'entry.1262946978',
    "Raça/cor": 'entry.1500478606',
    "Povo ou comunidade tradicional": 'entry.1961130559',
    "Escolaridade": 'entry.1340709311',
    "Pessoa com deficiência": 'entry.1896351191',
    "Autorização de participação": 'entry.881403134',
    "Autorização de uso dos dados": 'entry.663246285',
    "Autorização de uso de imagem": 'entry.369350002',
    "Declaração do responsável": 'entry.1139391409',
    "Cuidados ou informações para a equipe (opcional)": 'entry.1351709742',
    "Origem": 'entry.1632191949'
  };

  const TEXTOS = {
    dados: {
      adulto: 'Autorizo a Associação Flor da Mangaba a guardar e usar os meus dados desta ficha para organizar as atividades, como explicado acima.',
      menor: 'Autorizo a Associação Flor da Mangaba a guardar e usar os dados da criança ou do adolescente desta ficha para organizar as atividades, como explicado acima, sempre no melhor interesse dele(a).'
    },
    imagem: {
      adulto: 'Você autoriza o uso da sua imagem e voz (fotos e vídeos) no site, nas redes sociais e nos materiais da Associação, sem fins lucrativos? Você pode mudar de ideia a qualquer momento.',
      menor: 'Você autoriza o uso da imagem e voz da criança ou do adolescente (fotos e vídeos) no site, nas redes sociais e nos materiais da Associação, sem fins lucrativos? Você pode mudar de ideia a qualquer momento.'
    }
  };
  const EQUIPE = ['Dançarino(a) (16 anos ou mais)', 'Dançarino(a) infantil (5 a 15 anos)', 'Item do boi', 'Coreógrafo(a)', 'Coordenador(a)'];

  const form = document.getElementById('insc-form');
  if (!form) return;
  const f = form.elements;
  const $ = s => form.querySelector(s);
  const resto = document.getElementById('resto');
  const erro = document.getElementById('insc-erro');
  const avisoVaga = document.getElementById('aviso-vaga');
  const sucesso = document.getElementById('insc-sucesso');

  const tipo = () => { const r = form.querySelector('input[name=tipo]:checked'); return r ? (r.value.startsWith('Maior') ? 'adulto' : 'menor') : ''; };
  const marcados = n => [...form.querySelectorAll('input[name="' + n + '"]:checked')].map(i => i.value);
  function idade() {
    const v = f.nascimento.value; if (!v) return null;
    const n = new Date(v + 'T12:00:00'), h = new Date();
    let a = h.getFullYear() - n.getFullYear();
    if (h.getMonth() < n.getMonth() || (h.getMonth() === n.getMonth() && h.getDate() < n.getDate())) a--;
    return a >= 0 && a < 120 ? a : null;
  }
  function escondido(el) {
    const t = form.dataset.tipo;
    return !!el.closest('[hidden]') || (t === 'adulto' && !!el.closest('.so-menor, .so-menor-bloco')) || (t === 'menor' && !!el.closest('.so-adulto'));
  }

  function atualiza() {
    const t = tipo();
    form.dataset.tipo = t;
    resto.hidden = !t;
    const a = idade();
    const adulto = form.querySelector('[data-danca=adulto]'), infantil = form.querySelector('[data-danca=infantil]');
    adulto.hidden = !(a !== null && a >= 16);
    infantil.hidden = !(a !== null && a >= 5 && a <= 15);
    [adulto, infantil].forEach(l => { if (l.hidden) l.querySelector('input').checked = false; });

    let aviso = '';
    if (a === null) aviso = 'Preencha a data de nascimento para ver as vagas de dança (45 vagas a partir de 16 anos e 15 vagas infantis de 5 a 15 anos).';
    else if (t === 'adulto' && a < 18) aviso = 'Quem tem menos de 18 anos é inscrito pelo responsável. Volte ao passo 1 e escolha "Sou responsável por uma criança ou adolescente".';
    else if (t === 'menor' && a >= 18) aviso = 'Pela data de nascimento, a pessoa já tem 18 anos. Volte ao passo 1 e escolha "Tenho 18 anos ou mais".';
    else if (a < 5) aviso = 'A dança infantil é a partir de 5 anos. A criança pode participar das outras atividades.';
    avisoVaga.textContent = aviso;

    const part = marcados('participacao');
    document.getElementById('campo-item').hidden = !part.includes('Item do boi');
    document.getElementById('bloco-equipe').hidden = !part.some(p => EQUIPE.includes(p));
    form.querySelectorAll('.so-menor-bloco').forEach(b => b.hidden = t !== 'menor');

    document.getElementById('txt-dados').textContent = TEXTOS.dados[t || 'adulto'];
    document.getElementById('txt-imagem-pergunta').textContent = TEXTOS.imagem[t || 'adulto'];
    f.aut_responsavel.required = f.aut_participacao.required = t === 'menor';

    [...form.querySelectorAll('input, select, textarea')].forEach(el => {
      if (el.name === 'tipo' || el.name === 'site') return;
      el.disabled = escondido(el);
    });
  }

  function valida() {
    form.querySelectorAll('.campo-invalido').forEach(e => e.classList.remove('campo-invalido'));
    if (!tipo()) return 'Escolha quem está fazendo a inscrição.';
    const a = idade();
    if (a === null) { f.nascimento.focus(); return 'Preencha a data de nascimento.'; }
    if (tipo() === 'adulto' && a < 18) return 'Quem tem menos de 18 anos precisa ser inscrito pelo responsável (passo 1).';
    if (tipo() === 'menor' && a >= 18) return 'Para quem tem 18 anos ou mais, escolha "Tenho 18 anos ou mais" no passo 1.';
    for (const g of form.querySelectorAll('[data-obrigatorio]')) {
      if (escondido(g)) continue;
      if (!form.querySelector('input[name="' + g.dataset.obrigatorio + '"]:checked')) {
        g.classList.add('campo-invalido'); g.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return 'Marque uma opção em: ' + g.dataset.rotulo + '.';
      }
    }
    if (!form.checkValidity()) { form.reportValidity(); return 'Falta preencher algum campo obrigatório.'; }
    return '';
  }

  function valor(nome) {
    const el = f[nome];
    if (!el) return '';
    if (el instanceof RadioNodeList || (el.length && el[0] && el[0].type)) {
      const lista = [...el].filter(i => !i.disabled && i.checked).map(i => i.value);
      return lista.join(', ');
    }
    if (el.disabled) return '';
    if (el.type === 'checkbox') return el.checked ? el.nextElementSibling.textContent.trim() : '';
    return String(el.value).trim();
  }

  form.addEventListener('change', atualiza);
  form.addEventListener('input', e => { if (e.target.name === 'nascimento') atualiza(); });
  atualiza();

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (f.site.value) return; // robô
    const msg = valida();
    erro.textContent = msg;
    if (msg) return;

    const part = marcados('participacao');
    const vaga = part.includes(EQUIPE[0]) ? 'Dança – vaga 16+' : part.includes(EQUIPE[1]) ? 'Dança – vaga infantil (5 a 15)' : '';
    const nasc = f.nascimento.value.split('-').reverse().join('/');
    const d = {
      'Tipo de inscrição': valor('tipo'), 'Vaga de dança': vaga, 'Nome completo': valor('nome'), 'Como gosta de ser chamado(a)': valor('apelido'),
      'Data de nascimento': nasc, 'Idade': String(idade()), 'Gênero': valor('genero'), 'WhatsApp do participante': valor('whatsapp'),
      'Comunidade ou bairro': valor('comunidade'), 'Cidade': valor('cidade'), 'Como quer participar': part.join(', '), 'Qual item do boi': valor('item_boi'),
      'Já participou da Flor da Mangaba': valor('ja_participou'), 'Como ficou sabendo': valor('como_soube'), 'Como pode contribuir': valor('contribuir'),
      'Camisa (tamanho)': valor('camisa'), 'Camisa (modelo)': valor('camisa_modelo'), 'Short (tamanho)': valor('short'), 'Calçado (número)': valor('calcado'),
      'Altura': valor('altura') ? valor('altura') + ' cm' : '', 'Dias disponíveis': valor('dias'), 'Turnos disponíveis': valor('turnos'),
      'Responsável: nome': valor('resp_nome'), 'Responsável: parentesco': valor('resp_parentesco'), 'Responsável: WhatsApp': valor('resp_whatsapp'),
      'Contato de emergência': valor('emergencia'), 'Quem pode buscar': valor('buscar'),
      'Escola e série': valor('escola'), 'O que mais gosta de fazer': valor('gosta'), 'O que quer aprender na Flor': valor('aprender'),
      'Parte do boi que mais gosta / item que sonha ser': valor('boi_gosta'), 'Quem admira': valor('admira'), 'Qual é o seu sonho': valor('sonho'),
      'Uma coisa que faz muito bem': valor('faz_bem'), 'O que a Flor significa para você': valor('significa'),
      'Raça/cor': valor('raca'), 'Povo ou comunidade tradicional': valor('tradicional'), 'Escolaridade': valor('escolaridade'), 'Pessoa com deficiência': valor('deficiencia'),
      'Autorização de participação': valor('aut_participacao'), 'Autorização de uso dos dados': valor('aut_dados'),
      'Autorização de uso de imagem': valor('aut_imagem'), 'Declaração do responsável': valor('aut_responsavel'),
      'Cuidados ou informações para a equipe (opcional)': valor('cuidados'), 'Origem': 'Site (inscricao.html)'
    };
    const dados = new FormData();
    Object.keys(d).forEach(k => { if (CAMPOS[k] && d[k]) dados.append(CAMPOS[k], d[k]); });

    const botao = form.querySelector('button[type=submit]');
    botao.disabled = true; erro.textContent = 'Enviando…';
    try {
      await fetch(FORM_URL, { method: 'POST', mode: 'no-cors', body: dados });
      erro.textContent = '';
      if (window.afmConversao) window.afmConversao('inscricao');
      document.getElementById('sucesso-nome').textContent = d['Como gosta de ser chamado(a)'] || d['Nome completo'];
      document.getElementById('outra-crianca').hidden = tipo() !== 'menor';
      form.hidden = true; sucesso.hidden = false;
      sucesso.scrollIntoView({ behavior: 'smooth', block: 'center' }); sucesso.focus({ preventScroll: true });
    } catch (err) {
      erro.textContent = 'Não foi possível enviar agora. Verifique a internet e tente de novo, ou fale com a gente pelo WhatsApp.';
    }
    botao.disabled = false;
  });

  // Nova inscrição; "outra criança" mantém os dados do responsável e o endereço
  const MANTER = ['resp_nome', 'resp_parentesco', 'resp_whatsapp', 'emergencia', 'buscar', 'comunidade', 'cidade', 'como_soube'];
  function recomeca(manter) {
    const guardado = {}; const t = form.querySelector('input[name=tipo]:checked');
    if (manter) MANTER.forEach(n => guardado[n] = f[n].value);
    form.reset();
    if (manter) { t.checked = true; MANTER.forEach(n => f[n].value = guardado[n]); }
    atualiza();
    sucesso.hidden = true; form.hidden = false;
    document.getElementById('formulario').scrollIntoView({ behavior: 'smooth' });
  }
  document.getElementById('outra-crianca').addEventListener('click', () => recomeca(true));
  document.getElementById('nova-inscricao').addEventListener('click', () => recomeca(false));
})();
