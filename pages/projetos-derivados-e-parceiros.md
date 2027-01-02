---
layout: default
title: "Projetos Derivados e Parceiros"
permalink: /museudememes/projetos-derivados-e-parceiros/
custom_color: museudememes
custom_font: space

features18:
  enable: true
  services:
    - image: /assets/img/placeholder-em-breve.svg
      image_2x: /assets/img/placeholder-em-breve.svg
      image_right: false
      icon: /assets/img/icons/lineal/rocket.svg
      icon_bg: bg-pale-primary
      icon_color: icon-svg-primary
      title: "MemeLAB"
      description: "Laboratório de pesquisa aplicada que reúne bolsistas, pesquisadores e projetos financiados em torno de questões emergentes da memética digital."
      list_items:
        - "Projetos com financiamento CNPq e FAPEMIG"
        - "Parcerias com grupos nacionais e internacionais"
        - "Produção científica em acesso aberto"
      button:
        url: "/museudememes/memelab/"
        text: "Saiba mais"
        class: "primary"
    - image: /images_static/outros_memeclubes.png
      image_2x: /images_static/outros_memeclubes.png
      image_right: true
      icon: /assets/img/icons/lineal/browser.svg
      icon_bg: bg-pale-violet
      icon_color: icon-svg-violet
      title: "Exposições e Curadorias Temáticas"
      description: "Experiências expositivas imersivas que levam o acervo e a pesquisa do museu a públicos amplos, por meio de plataformas digitais e instalações presenciais."
      list_items:
        - "Exposições temáticas com curadoria científica"
        - "Plataformas de visitação virtual"
        - "Catálogos digitais em acesso aberto"
      button:
        url: "/museudememes/exposicoes/"
        text: "Ver exposições"
        class: "violet"
    - image: /images_static/outros_oficinas.png
      image_2x: /images_static/outros_oficinas.png
      image_right: false
      icon: /assets/img/icons/lineal/award.svg
      icon_bg: bg-pale-yellow
      icon_color: icon-svg-yellow
      title: "Programa Educativo e Oficinas"
      description: "Ações de alfabetização midiática voltadas a estudantes, professores e pesquisadores, com oficinas, materiais didáticos e eventos de divulgação científica."
      list_items:
        - "Oficinas para escolas públicas"
        - "Materiais didáticos gratuitos para download"
        - "Seminários e eventos abertos à comunidade"
      button:
        url: "/museudememes/educativo/"
        text: "Conhecer o programa"
        class: "yellow"
    - image: /images_static/outros_lives.png
      image_2x: /images_static/outros_lives.png
      image_right: true
      alt: "Lives do #MUSEUdeMEMES"
      icon: /assets/img/icons/lineal/video.svg
      icon_bg: bg-pale-red
      icon_color: icon-svg-red
      title: "Lives do #MUSEU"
      description: "A partir de 2020, durante o isolamento social provocado pela pandemia de covid-19, o #MUSEUdeMEMES passou a realizar uma série de lives e encontros online com criadores de memes e pesquisadores, brasileiros e estrangeiros."
      list_items:
        - "Cultura de fãs, memes em sala de aula e ativismo digital"
        - "Apoio da Secretaria de Cultura e Economia Criativa do Estado do Rio de Janeiro, pelo edital Cultura Presente"
        - "Disponíveis no canal do #MUSEUdeMEMES no YouTube"
      button:
        url: "https://youtube.com/c/museudememes"
        text: "Assistir no YouTube"
        class: "red"
    - image: /assets/img/jogos/jogos-e-produtos.webp
      image_2x: /assets/img/jogos/jogos-e-produtos.webp
      image_right: false
      alt: "Ilustração de três crianças jogando videogame na sala"
      icon: /assets/img/icons/lineal/puzzle-2.svg
      icon_bg: bg-pale-green
      icon_color: icon-svg-green
      title: "Jogos e Outros Produtos"
      description: "Produtos lúdicos e educativos do #MUSEUdeMEMES e de projetos parceiros. O primeiro deles é o MemeMoriza ODS, um jogo da memória que usa memes para promover o conhecimento sobre a Agenda 2030 e os Objetivos de Desenvolvimento Sustentável."
      list_items:
        - "MemeMoriza ODS: jogo da memória educativo"
        - "Livre utilização para fins didáticos e não lucrativos"
        - "Cartas e facas gráficas para download"
      button:
        url: "/museudememes/mememoriza/"
        text: "Conhecer o MemeMoriza ODS"
        class: "green"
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
        <h1 class="display-1 mb-3">Projetos Derivados e <span class="underline-3 style-1 primary"><em>Parceiros</em></span></h1>
        <p class="lead fs-lg px-md-12">Iniciativas, programas e ações do #MUSEUdeMEMES além do acervo — pesquisa aplicada, exposições e educação midiática.</p>
      </div>
    </div>
  </div>
</section>

{% include components/sections/museudememes/features-18.html %}

{% include components/footer/footer.html
    style="default"
    bg_color="bg-primary"
    text_color="text-inverse"
    widget_title_class="text-white"
    container_padding="pt-14 pb-13 pt-md-16 pb-md-15"
    cta=false
%}
</div>
