---
layout: default
title: "MemeMoriza ODS"
description: "Jogo da memória educativo sobre a Agenda 2030 e os Objetivos de Desenvolvimento Sustentável."
permalink: /museudememes/mememoriza/
image: /assets/img/jogos/mememoriza-cartas.webp?v=2
custom_color: museudememes
custom_font: space

features6:
  image:
    src: "/assets/img/jogos/mememoriza-cartas.webp?v=2"
    srcset: ""
    alt: "Baralhos de cartas ODS e Memes do MemeMoriza"
  title: "Sobre o jogo"
  description: "A Agenda 2030 é um pacto global criado pela Organização das Nações Unidas (ONU) e organizado de forma multitemática e interdisciplinar em torno de 17 Objetivos de Desenvolvimento Sustentável (os ODS). De forma complementar, o Brasil criou novos ODS (18, 19 e 20) para ampliar o debate em torno da sustentabilidade do ponto de vista do Sul Global, também incorporados neste jogo. Mais detalhes sobre a Agenda 2030 podem ser consultados no <a href='https://brasil.un.org/pt-br/sdgs' target='_blank' rel='noopener'>site oficial da ONU Brasil</a>."
  list_color: "primary"
  list_icon: "uil uil-check"
  lists:
    - items:
        - "Jogo da memória educativo"
        - "Pares de cartas de memes e ODS"
    - items:
        - "Agenda 2030 da ONU"
        - "ODS 18, 19 e 20 incluídos"

features5:
  shape_color: "primary"
  title: "Download e aplicação"
  description: "O material está disponível para livre utilização para fins didáticos e instrucionais, não lucrativos, com o objetivo de proporcionar discussão e reflexão pedagógica sobre temas concernentes aos Objetivos de Desenvolvimento Sustentável."
  list_color: "primary"
  list_icon: "uil uil-check"
  image_columns:
    - images:
        - src: "/assets/img/jogos/foto-2.webp"
          srcset: ""
          alt: "Cartas de ODS e de memes do jogo"
          classes: "mb-5"
        - src: "/assets/img/jogos/foto-3.webp"
          srcset: ""
          alt: "Aplicação do jogo"
          classes: ""
    - images:
        - src: "/assets/img/jogos/foto-4.webp"
          srcset: ""
          alt: "Aplicação do jogo"
          classes: "mb-5"
        - src: "/assets/img/jogos/foto-5.webp"
          srcset: ""
          alt: "Aplicação do jogo"
          classes: ""
  lists:
    - items:
        - "Cartas do jogo"
        - "Facas gráficas para impressão"
    - items:
        - "Uso didático e instrucional"
        - "Sem fins lucrativos"

cta4:
  bg_class: "bg-primary"
  subtitle: "MemeMoriza ODS"
  title: "Baixe o jogo e"
  title_highlight: "leve para a sala"
  highlight_style: "underline-3 style-2 yellow"
  title_end: "de aula"
  button:
    label: "Download"
    url: "https://github.com/coLAB-UFF/data_mememorizaods/"
    style: "btn btn-white rounded-pill"

fotos:
  - src: /assets/img/jogos/foto-1.webp
    legenda: "Aline Carvalho e Graciella Faico"
  - src: /assets/img/jogos/foto-6.webp
    legenda: "Graciella Faico e representantes do MEC"
---
<div class="content-wrapper">
<header class="wrapper bg-white">
  {% include components/navbar/navbar.html
      classList="center-nav navbar-light"
      centerNav=true
      logoAlt=false
      otherClassList="w-100 d-flex ms-auto"
      otherBtn=true
      otherBtnClassList="btn btn-sm btn-primary rounded"
      otherBtnText="Área Restrita"
      otherBtnLink="/museudememes/admin"
  %}
</header>

<section class="wrapper bg-soft-primary">
  <div class="container pt-10 pb-14 pt-md-14 pb-md-17 text-center">
    <div class="row">
      <div class="col-lg-9 col-xxl-8 mx-auto">
        <h1 class="display-1 mb-3">MemeMoriza <span class="underline-3 style-1 primary"><em>ODS</em></span></h1>
        <p class="lead fs-lg px-md-12">Um jogo da memória divertido e educativo, criado para promover o conhecimento sobre a Agenda 2030.</p>
      </div>
    </div>
  </div>
</section>

{% include components/sections/museudememes/features-6.html %}
{% include components/sections/museudememes/features-5.html %}
{% include components/sections/museudememes/cta-4.html topo="pt-6" %}

<section class="wrapper bg-white">
  <div class="container py-14 py-md-17">
    <div class="row gy-10 gx-lg-8">
      <div class="col-lg-6">
        <img class="mb-5" src="/assets/img/jogos/mememoriza-logo.webp" alt="Logotipo do MemeMoriza ODS" width="140" height="140" loading="lazy" />
        <h3 class="display-4 mb-5">Créditos</h3>
        <p>Jogo desenvolvido no âmbito do Programa de Pós-Graduação em Cultura e Territorialidades da UFF, sob orientação da professora Aline Carvalho, junto aos alunos Bruno Costa, Clara Rosa Cruz, Ezequiel Nunes, Hanna Bulha, Isabela Starepravo, Manuel Alcausa, Maria Julia Erthal, Melissa Vilela, Tacyo Alves, Taina Gonçalves, Thiago Araújo e Wellington de Oliveira, com consultoria de Graciella Faico.</p>
        <p>O presente trabalho foi realizado com apoio do CNPq, Conselho Nacional de Desenvolvimento Científico e Tecnológico – Brasil (processo nº 152722/2024-6).</p>
      </div>
      <div class="col-lg-6">
        <div class="row g-4">
          {% for foto in page.fotos %}
          <div class="col-6">
            <a href="{{ foto.src }}" data-glightbox="title: {{ foto.legenda }}" data-gallery="mememoriza">
              <img class="img-fluid rounded shadow-lg" src="{{ foto.src }}" alt="{{ foto.legenda }}" loading="lazy" />
            </a>
            <p class="small text-muted mt-2 mb-0">{{ foto.legenda }}</p>
          </div>
          {% endfor %}
        </div>
      </div>
    </div>
  </div>
</section>

{% include components/footer/footer.html
    style="default"
    bg_color="bg-primary"
    text_color="text-inverse"
    widget_title_class="text-white"
    container_padding="pt-14 pb-13 pt-md-16 pb-md-15"
    cta=false
%}
</div>
