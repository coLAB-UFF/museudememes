---
layout: default
title: "MemeMoriza ODS"
description: "Jogo da memória educativo sobre a Agenda 2030 e os Objetivos de Desenvolvimento Sustentável."
permalink: /museudememes/mememoriza/
image: /assets/img/jogos/mememoriza-cartas.webp
custom_color: museudememes
custom_font: space

fotos:
  - src: /assets/img/jogos/foto-1.webp
    legenda: "Aline Carvalho e Graciella Faico"
  - src: /assets/img/jogos/foto-2.webp
    legenda: "Cartas de ODS e de memes do jogo"
  - src: /assets/img/jogos/foto-3.webp
    legenda: "Aplicação do jogo"
  - src: /assets/img/jogos/foto-4.webp
    legenda: "Aplicação do jogo"
  - src: /assets/img/jogos/foto-5.webp
    legenda: "Aplicação do jogo"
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
  <div class="container py-14 py-md-16">
    <div class="row gy-8 align-items-center">
      <div class="col-lg-6">
        <a href="/museudememes/outros-projetos/#jogos-e-prototipos" class="more hover mb-4">Jogos e Protótipos</a>
        <h1 class="display-1 mb-4">MemeMoriza <span class="underline-3 style-1 primary"><em>ODS</em></span></h1>
        <p class="lead fs-lg">Um jogo da memória divertido e educativo, criado para promover o conhecimento sobre a Agenda 2030.</p>
        <a href="https://github.com/coLAB-UFF/data_mememorizaods/" class="btn btn-primary rounded-pill" target="_blank" rel="noopener">Baixar o jogo</a>
      </div>
      <div class="col-8 col-md-6 col-lg-5 mx-auto">
        <img class="img-fluid" src="/assets/img/jogos/mememoriza-cartas.webp" alt="Baralhos de cartas ODS e Memes do MemeMoriza" />
      </div>
    </div>
  </div>
</section>

<section class="wrapper bg-white">
  <div class="container py-14 py-md-16">
    <div class="row gy-10">
      <div class="col-lg-8">
        <h2 class="h1 mb-4">Sobre o jogo</h2>
        <p>A Agenda 2030 é um pacto global criado pela Organização das Nações Unidas (ONU) e organizado de forma multitemática e interdisciplinar em torno de 17 Objetivos de Desenvolvimento Sustentável (os ODS). De forma complementar, o Brasil criou novos ODS (18, 19 e 20) para ampliar o debate em torno da sustentabilidade do ponto de vista do Sul Global, também incorporados neste jogo.</p>
        <p>Mais detalhes sobre a Agenda 2030 podem ser consultados no <a href="https://brasil.un.org/pt-br/sdgs" target="_blank" rel="noopener">site oficial da ONU Brasil</a>.</p>

        <h2 class="h1 mt-10 mb-4">Download e aplicação</h2>
        <p>O material está disponível para livre utilização para fins didáticos e instrucionais, não lucrativos, com o objetivo de proporcionar discussão e reflexão pedagógica sobre temas concernentes aos Objetivos de Desenvolvimento Sustentável. Baixe as cartas e as facas gráficas do jogo:</p>
        <a href="https://github.com/coLAB-UFF/data_mememorizaods/" class="btn btn-primary rounded-pill" target="_blank" rel="noopener">Download</a>

        <h2 class="h1 mt-10 mb-4">Créditos</h2>
        <p>Jogo desenvolvido no âmbito do Programa de Pós-Graduação em Cultura e Territorialidades da UFF, sob orientação da professora Aline Carvalho, junto aos alunos Bruno Costa, Clara Rosa Cruz, Ezequiel Nunes, Hanna Bulha, Isabela Starepravo, Manuel Alcausa, Maria Julia Erthal, Melissa Vilela, Tacyo Alves, Taina Gonçalves, Thiago Araújo e Wellington de Oliveira, com consultoria de Graciella Faico.</p>
        <p>O presente trabalho foi realizado com apoio do CNPq, Conselho Nacional de Desenvolvimento Científico e Tecnológico – Brasil (processo nº 152722/2024-6).</p>
      </div>
      <div class="col-8 col-lg-4 mx-auto">
        <img class="img-fluid" src="/assets/img/jogos/mememoriza-logo.webp" alt="Logotipo do MemeMoriza ODS" />
      </div>
    </div>

    <h2 class="h1 mt-14 mb-6">Galeria</h2>
    <div class="row g-4">
      {% for foto in page.fotos %}
      <div class="col-6 col-md-4">
        <a href="{{ foto.src }}" data-glightbox="title: {{ foto.legenda }}" data-gallery="mememoriza">
          <img class="rounded w-100" src="{{ foto.src }}" alt="{{ foto.legenda }}" style="aspect-ratio: 4/3; object-fit: cover;" loading="lazy" />
        </a>
        <p class="small text-muted mt-2 mb-0">{{ foto.legenda }}</p>
      </div>
      {% endfor %}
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
