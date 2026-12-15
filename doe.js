// Página Doe: escolhe o valor, gera o PIX (QR Code e copia e cola) com o valor já preenchido.
// Chave PIX = CNPJ da Associação. O código segue o padrão BR Code do Banco Central.
(function () {
  const CHAVE = '30980423000186';
  const NOME = 'ASSOCIACAO FOLCLORICA CUL'; // como registrado no banco (máx. 25 letras)
  const CIDADE = 'BRASILIA';
  let TXID = 'DOACAOSITE'; // a caixa pode trocar com data-txid (ex.: SEDE)

  const campo = (id, v) => id + String(v.length).padStart(2, '0') + v;
  function crc16(s) {
    let crc = 0xFFFF;
    for (let i = 0; i < s.length; i++) {
      crc ^= s.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }
  function brcode(valor) {
    let p = campo('00', '01') +
      campo('26', campo('00', 'br.gov.bcb.pix') + campo('01', CHAVE)) +
      campo('52', '0000') + campo('53', '986') +
      (valor ? campo('54', valor.toFixed(2)) : '') +
      campo('58', 'BR') + campo('59', NOME) + campo('60', CIDADE) +
      campo('62', campo('05', valor ? TXID : '***')) + '6304';
    return p + crc16(p);
  }
  window.afmBrcode = brcode; // usado no teste

  // Meta da campanha (barra só aparece quando já houver valor arrecadado)
  document.querySelectorAll('.meta-sede').forEach(m => {
    const meta = Number(m.dataset.meta), feito = Number(m.dataset.arrecadado);
    if (!meta || !feito) return;
    const brl0 = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
    const pct = Math.min(100, Math.round(feito / meta * 100));
    const barra = m.querySelector('.meta-barra'), texto = m.querySelector('.meta-texto');
    barra.hidden = false; texto.hidden = false;
    barra.querySelector('span').style.width = pct + '%';
    texto.innerHTML = '<strong>' + brl0(feito) + '</strong> arrecadados de ' + brl0(meta) + ' (' + pct + '%)';
  });

  const caixa = document.querySelector('.doe-caixa');
  if (!caixa) return;
  if (caixa.dataset.txid) TXID = caixa.dataset.txid;
  const botoes = [...caixa.querySelectorAll('[data-valor]')];
  const outro = caixa.querySelector('#outro-valor');
  const qr = caixa.querySelector('.doe-qr');
  const resumo = caixa.querySelector('.doe-resumo');
  const copiar = caixa.querySelector('.doe-copiar');
  const fiz = caixa.querySelector('.doe-fiz');
  const obrigado = document.querySelector('.doe-obrigado');
  const aviso = caixa.querySelector('.doe-aviso');
  let valor = 0, codigo = '', registrado = false;

  const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  function desenha() {
    codigo = brcode(valor);
    const q = qrcode(0, 'M'); q.addData(codigo); q.make();
    qr.innerHTML = q.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
    qr.querySelector('svg').setAttribute('aria-label', 'QR Code PIX de ' + brl(valor));
    resumo.innerHTML = 'Doação de <strong>' + brl(valor) + '</strong> para a Associação Flor da Mangaba';
    copiar.disabled = false; if (fiz) fiz.disabled = false;
  }
  function escolhe(v, botao) {
    botoes.forEach(b => b.setAttribute('aria-pressed', b === botao));
    valor = v; desenha();
  }
  // Conversão no Google Ads com o valor escolhido (uma vez por visita)
  function registra() {
    if (registrado || !valor) return;
    registrado = true;
    if (window.afmConversao) window.afmConversao('pix', { value: valor, currency: 'BRL' });
  }

  botoes.forEach(b => b.addEventListener('click', () => { outro.value = ''; escolhe(Number(b.dataset.valor), b); }));
  outro.addEventListener('input', () => {
    const v = Math.round(parseFloat(outro.value.replace(',', '.')) * 100) / 100;
    if (v >= 1) escolhe(v, null);
  });
  copiar.addEventListener('click', async () => {
    registra();
    try { await navigator.clipboard.writeText(codigo); aviso.textContent = 'Código copiado! Abra o app do seu banco, escolha PIX copia e cola e cole.'; }
    catch (e) { aviso.textContent = 'Não foi possível copiar. Use o QR Code ou a chave CNPJ 30.980.423/0001-86.'; }
  });
  if (fiz) fiz.addEventListener('click', () => {
    registra();
    obrigado.hidden = false;
    obrigado.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  const inicial = botoes.find(b => b.classList.contains('sugerido')) || botoes[0];
  escolhe(Number(inicial.dataset.valor), inicial);
})();
