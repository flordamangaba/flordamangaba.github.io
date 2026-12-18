// Script comum do site da Associação Flor da Mangaba

// Medição de conversões do Google Ad Grants (conta Google Ads 432-421-7811).
// Enquanto AW_ID estiver vazio, nada é carregado nem enviado.
// Rótulos: Google Ads > Metas > Conversões > (ação) > Configuração da tag.
const AFM_ADS = {
  AW_ID: 'AW-18634574788',
  // Google Analytics 4 (conta "Associação Flor da Mangaba", propriedade flordamangaba.com)
  GA4_ID: 'G-5XM2Y6XLPZ',
  ROTULOS: { inscricao: 'co9qCOW2_cwdEMSX1LVF', newsletter: '9LMYCJuDhM0dEMSX1LVF', whatsapp: 'tk1rCJ6DhM0dEMSX1LVF', pix: '2wTJCJmEhM0dEMSX1LVF' }
};
(function () {
  if (!AFM_ADS.AW_ID) { window.afmConversao = function () {}; return; }
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', AFM_ADS.AW_ID, { allow_ad_personalization_signals: false });
  if (AFM_ADS.GA4_ID) gtag('config', AFM_ADS.GA4_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + AFM_ADS.AW_ID;
  document.head.appendChild(s);
  window.afmConversao = function (tipo, extra) {
    const r = AFM_ADS.ROTULOS[tipo];
    if (r) gtag('event', 'conversion', Object.assign({ send_to: AFM_ADS.AW_ID + '/' + r }, extra || {}));
  };
  // Cliques em qualquer link de WhatsApp do site
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href*="wa.me/"], a[href*="api.whatsapp.com"]');
    if (a) window.afmConversao('whatsapp');
  }, true);
})();
(function () {
  const btn = document.querySelector('.menu-btn');
  const menu = document.querySelector('.menu');
  if (btn && menu) {
    btn.addEventListener('click', () => {
      const aberto = menu.classList.toggle('aberto');
      btn.setAttribute('aria-expanded', aberto);
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('aberto')));
  }

  // Botões "copiar" do PIX
  const aviso = document.querySelector('.aviso');
  document.querySelectorAll('[data-copiar]').forEach(b => b.addEventListener('click', async () => {
    window.afmConversao('pix');
    try { await navigator.clipboard.writeText(b.dataset.copiar); aviso.textContent = 'Copiado! Agora é só colar no app do seu banco.'; }
    catch (e) { aviso.textContent = 'Não foi possível copiar. Chave: ' + b.dataset.copiar; }
    aviso.classList.add('visivel');
    setTimeout(() => aviso.classList.remove('visivel'), 3500);
  }));

  // Newsletter: envia para o Formulário Google da Associação (respostas na planilha do Drive)
  const CAMPOS = { nome: 'entry.1140441831', email: 'entry.570637387', whatsapp: 'entry.1372885303', aceite: 'entry.1768518739' };
  const TEXTO_ACEITE = 'Autorizo a Associação Flor da Mangaba a guardar meus dados para me enviar novidades. Posso pedir para sair a qualquer momento.';
  document.querySelectorAll('.news-form').forEach(form => form.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = form.querySelector('.news-msg');
    const f = form.elements;
    if (f.site.value) return; // robô
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const dados = new FormData();
    dados.append(CAMPOS.nome, f.nome.value.trim());
    dados.append(CAMPOS.email, f.email.value.trim());
    dados.append(CAMPOS.whatsapp, f.whatsapp.value.trim());
    dados.append(CAMPOS.aceite, TEXTO_ACEITE);
    const botao = form.querySelector('button');
    botao.disabled = true;
    msg.textContent = 'Enviando…';
    try {
      await fetch(form.dataset.form, { method: 'POST', mode: 'no-cors', body: dados });
      form.reset();
      window.afmConversao('newsletter');
      msg.textContent = 'Pronto! Você vai receber as novidades da Flor da Mangaba.';
    } catch (err) {
      msg.textContent = 'Não foi possível enviar agora. Tente de novo ou fale com a gente pelo WhatsApp.';
    }
    botao.disabled = false;
  }));

  // Slider da capa: Inscrições 2027 + as 2 notícias mais recentes de noticias.html
  const slider = document.querySelector('.slider-home');
  if (slider) {
    const slides = () => [...slider.querySelectorAll('.slide')];
    const pontos = slider.querySelector('.slider-pontos');
        let atual = 0, timer = null;

    const desenharPontos = () => {
      pontos.textContent = '';
      slides().forEach((s, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-label', 'Slide ' + (i + 1) + ' de ' + slides().length);
        b.addEventListener('click', () => { ir(i); reiniciar(); });
        pontos.appendChild(b);
      });
    };
    const ir = n => {
      const lista = slides();
      atual = (n + lista.length) % lista.length;
      lista.forEach((s, i) => {
        const ativo = i === atual;
        s.classList.toggle('ativo', ativo);
        s.setAttribute('aria-hidden', ativo ? 'false' : 'true');
        s.inert = !ativo;
      });
      [...pontos.children].forEach((b, i) => b.setAttribute('aria-selected', i === atual ? 'true' : 'false'));
    };
    const reiniciar = () => {
      clearInterval(timer);
      timer = setInterval(() => { if (!document.hidden) ir(atual + 1); }, 5000);
    };

    slider.querySelector('.slider-ant').addEventListener('click', () => { ir(atual - 1); reiniciar(); });
    slider.querySelector('.slider-prox').addEventListener('click', () => { ir(atual + 1); reiniciar(); });
    slider.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { ir(atual - 1); reiniciar(); }
      if (e.key === 'ArrowRight') { ir(atual + 1); reiniciar(); }
    });
    let toqueX = null;
    slider.addEventListener('touchstart', e => { toqueX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', e => {
      if (toqueX === null) return;
      const dx = e.changedTouches[0].clientX - toqueX;
      if (Math.abs(dx) > 45) { ir(atual + (dx < 0 ? 1 : -1)); reiniciar(); }
      toqueX = null;
    });

    // Busca as 2 notícias mais recentes na página de notícias e atualiza os slides
    const resumir = (txt, max) => {
      txt = txt.replace(/\s+/g, ' ').trim();
      return txt.length <= max ? txt : txt.slice(0, txt.lastIndexOf(' ', max)) + '…';
    };
    fetch('noticias.html', { cache: 'no-cache' }).then(r => r.ok ? r.text() : Promise.reject())
      .then(html => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const noticias = [...doc.querySelectorAll('article[id]:not([data-slider="nao"])')]
          .map(a => {
            const tempo = a.querySelector('time'), titulo = a.querySelector('h3'), p = a.querySelector('p'), img = a.querySelector('img');
            return {
              id: a.id,
              link: a.dataset.link || '',
              data: tempo ? tempo.getAttribute('datetime') || '' : '',
              dataTexto: tempo ? tempo.textContent.trim() : '',
              titulo: titulo ? titulo.textContent.trim() : '',
              resumo: p ? resumir(p.textContent, 230) : '',
              imagem: a.dataset.imagem || (img && img.getAttribute('src')) || 'img/quadra.webp'
            };
          })
          .filter(n => n.titulo)
          .sort((a, b) => b.data.localeCompare(a.data))
          .slice(0, 2);
        if (!noticias.length) return;
        const modelos = [...slider.querySelectorAll('[data-noticia]')];
        modelos.forEach((s, i) => {
          const n = noticias[i];
          if (!n) { s.remove(); return; }
          s.querySelector('img').src = n.imagem;
          const t = s.querySelector('time');
          t.setAttribute('datetime', n.data);
          t.textContent = n.dataTexto;
          s.querySelector('h2').textContent = n.titulo;
          s.querySelector('.slide-resumo').textContent = n.resumo;
          s.querySelector('.btn-amarelo').href = n.link || ('noticias.html#' + n.id);
        });
        desenharPontos();
        ir(Math.min(atual, slides().length - 1));
      }).catch(() => {});

    desenharPontos();
    ir(0);
    slider.classList.add('slider-pronto');
    reiniciar();
  }
})();
