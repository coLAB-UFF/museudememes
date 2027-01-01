---
layout: default
title: "Reserva Técnica"
permalink: /museudememes/reserva/
redirect_from:
  - /museudememes/museu/reserva-tecnica/
custom_color: museudememes
custom_font: space
scroll_top_btn:
  enable: true

features18:
  enable: true
  services:
    - image: "/images_static/page_reserva01.png"
      image_2x: "/images_static/page_reserva01.png"
      alt: "Reserva Técnica do #MUSEUdeMEMES"
      image_right: true
      icon: "/assets/img/icons/lineal/server.svg"
      icon_bg: "bg-pale-primary"
      icon_color: "text-primary"
      list_color: "bullet-soft-primary"
      title: "Datasets abertos para pesquisa"
      description: "A Reserva Técnica reúne os conjuntos de dados produzidos e organizados pelo #MUSEUdeMEMES, disponibilizados gratuitamente para pesquisadores mediante cadastro e compromisso ético."
      list_items:
        - "Corpus de memes por tema, período e plataforma"
        - "Dados de circulação e engajamento nas redes sociais"
        - "Metadados de catalogação museológica"
        - "Documentação de variações e remixagens"
      button:
        url: "#datasets"
        text: "Ver Datasets Disponíveis"
        class: "primary"
---
<div class="content-wrapper">

<header class="wrapper bg-white">
  {% include components/navbar/navbar.html
      classList="center-nav navbar-light"
      centerNav=true
      otherClassList="w-100 d-flex ms-auto"
      otherBtn=true
      otherBtnClassList="btn btn-sm btn-primary rounded"
      otherBtnText="Área Restrita"
      otherBtnLink="/museudememes/admin"
  %}
</header>

<!-- Hero -->
<section class="wrapper bg-soft-primary">
  <div class="container pt-10 pb-14 pt-md-14 pb-md-17 text-center">
    <div class="row">
      <div class="col-lg-9 col-xxl-8 mx-auto">
        <h1 class="display-1 mb-3">Reserva <span class="underline-3 style-2 primary">Técnica</span></h1>
        <p class="lead fs-lg px-md-12">O repositório de dados abertos do #MUSEUdeMEMES — datasets para pesquisa acadêmica sobre memética e cultura digital brasileira.</p>
      </div>
    </div>
  </div>
</section>

<!-- Features Section 18 -->
{% include components/sections/museudememes/features-18.html %}

<!-- Datasets Section -->
{% include components/sections/museudememes/reserva-datasets.html %}

{% include components/footer/footer.html
    style="default"
    bg_color="bg-primary"
    text_color="text-inverse"
    widget_title_class="text-white"
    container_padding="pt-14 pb-13 pt-md-16 pb-md-15"
    cta=false
%}

</div>

<!-- reCAPTCHA (explicit render para suportar múltiplos widgets na página) -->
{% if site.recaptcha_site_key and site.recaptcha_site_key != "" %}
<script>
  // Callback chamado pelo reCAPTCHA após carregar
  window.initRecaptchas = function () {
    document.querySelectorAll('.g-recaptcha').forEach(function (el) {
      if (el.dataset.rendered) return; // evita dupla renderização
      var widgetId = grecaptcha.render(el, {
        sitekey: el.dataset.sitekey
      });
      el.dataset.widgetId = String(widgetId);
      el.dataset.rendered = '1';
    });
  };
</script>
<script src="https://www.google.com/recaptcha/api.js?onload=initRecaptchas&render=explicit" async defer></script>
{% endif %}

<script>
(function () {
  'use strict';

  var SCRIPT_URL = {{ site.datasets_script_url | jsonify }};
  var CONTATO = 'museudememes@midia.uff.br';

  document.querySelectorAll('.dataset-request-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.classList.add('was-validated');
        return;
      }

      var feedback = form.querySelector('.form-feedback');
      var btn = form.querySelector('button[type=submit]');
      var captcha = form.querySelector('.g-recaptcha');
      var widgetId = captcha && captcha.dataset.widgetId !== undefined ? Number(captcha.dataset.widgetId) : null;
      var token = '';

      function avisar(classe, mensagem) {
        feedback.className = 'form-feedback alert mb-3 ' + classe;
        feedback.textContent = mensagem;
        feedback.style.display = 'block';
      }

      if (!SCRIPT_URL) {
        avisar('alert-warning', 'O envio pelo formulário está temporariamente indisponível. Escreva para ' + CONTATO + '.');
        return;
      }
      if (widgetId !== null && window.grecaptcha) {
        token = grecaptcha.getResponse(widgetId);
        form.querySelector('.recaptcha-feedback').style.display = token ? 'none' : 'block';
        if (!token) return;
      }

      var original = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status"></span>Enviando…';
      feedback.style.display = 'none';

      var dados = new URLSearchParams(new FormData(form));
      dados.set('etica', form.querySelector('[name=etica]').checked ? '1' : '0');
      dados.set('dataset_title', form.dataset.datasetTitle);
      dados.set('captcha', token);

      fetch('https://api.ipify.org?format=json')
        .then(function (r) { return r.json(); })
        .catch(function () { return { ip: 'desconhecido' }; })
        .then(function (r) {
          dados.set('ip', r.ip || 'desconhecido');
          // Corpo url-encoded: dispensa preflight e permite ler a resposta do Apps Script.
          return fetch(SCRIPT_URL, { method: 'POST', body: dados });
        })
        .then(function (r) { return r.json(); })
        .then(function (r) {
          if (!r.ok) throw new Error(r.mensagem || 'Não foi possível registrar a solicitação.');
          avisar('alert-success', '✓ Sua solicitação foi enviada! Ela passará por conferência da nossa equipe, e responderemos pelo e-mail informado.');
          btn.innerHTML = '<i class="uil uil-check me-1"></i>Solicitação enviada';
        })
        .catch(function (err) {
          var msg = err instanceof TypeError || err instanceof SyntaxError ? 'Não foi possível enviar agora.' : err.message;
          avisar('alert-danger', msg + ' Se o problema persistir, escreva para ' + CONTATO + '.');
          btn.disabled = false;
          btn.innerHTML = original;
          if (widgetId !== null && window.grecaptcha) grecaptcha.reset(widgetId);
        });
    });
  });
})();
</script>
