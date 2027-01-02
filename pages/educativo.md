---
layout: default
title: "Educativo"
description: "Oficinas, palestras e minicursos sobre memes de internet e cultura digital."
permalink: /museudememes/educativo/
custom_color: museudememes
custom_font: space

features6:
  image:
    src: "/assets/img/educativo/foto-1.svg"
    srcset: ""
    alt: "Oficina do programa educativo (foto em breve)"
  title: "Oficinas e treinamentos"
  description: "As oficinas e atividades de treinamento organizadas pelo MemeLAB são destinadas a alunos dos ensinos médio e superior, das redes pública e privada, e a profissionais da educação e da comunicação interessados no universo dos memes de internet e nos fenômenos da cultura digital. O cardápio completo de cursos abrange oficinas de curta e média duração."
  list_color: "primary"
  list_icon: "uil uil-check"
  lists:
    - items:
        - "O humor e a linguagem dos memes"
        - "Uso político e estratégico dos memes"
    - items:
        - "Coleta de dados"
        - "Monitoramento de plataformas digitais"

features5:
  shape_color: "primary"
  title: "Palestras e minicursos"
  description: "O MemeLAB realiza palestras e minicursos gratuitamente em escolas da rede pública. Empresas e instituições públicas e privadas não vocacionadas ao ensino também podem receber oficinas e outras atividades do projeto, desde que arquem com diárias e transporte dos responsáveis pelos cursos."
  list_color: "primary"
  list_icon: "uil uil-check"
  image_columns:
    - images:
        - src: "/assets/img/educativo/foto-2.svg"
          srcset: ""
          alt: "Oficina do programa educativo (foto em breve)"
          classes: "mb-5"
        - src: "/assets/img/educativo/foto-3.svg"
          srcset: ""
          alt: "Oficina do programa educativo (foto em breve)"
          classes: ""
    - images:
        - src: "/assets/img/educativo/foto-4.svg"
          srcset: ""
          alt: "Oficina do programa educativo (foto em breve)"
          classes: "mb-5"
        - src: "/assets/img/educativo/foto-5.svg"
          srcset: ""
          alt: "Oficina do programa educativo (foto em breve)"
          classes: ""
  lists:
    - items:
        - "Gratuito para escolas públicas"
    - items:
        - "Disponível para empresas e instituições"

cta4:
  bg_class: "bg-primary"
  subtitle: "Fale Conosco"
  title: "Quer levar uma"
  title_highlight: "oficina"
  highlight_style: "underline-3 style-2 yellow"
  title_end: "até você?"
  button:
    label: "Solicitar oficina"
    url: "mailto:museudememes@midia.uff.br?subject=Solicita%C3%A7%C3%A3o%20de%20oficina"
    style: "btn btn-white rounded-pill"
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
        <h1 class="display-1 mb-3"><span class="underline-3 style-1 primary"><em>Educativo</em></span></h1>
        <p class="lead fs-lg px-md-12">Oficinas, palestras e minicursos sobre memes de internet e cultura digital.</p>
      </div>
    </div>
  </div>
</section>

{% include components/sections/museudememes/features-6.html %}
{% include components/sections/museudememes/features-5.html %}
{% include components/sections/museudememes/cta-4.html topo="pt-6" %}

{% include components/footer/footer.html
    style="default"
    bg_color="bg-primary"
    text_color="text-inverse"
    widget_title_class="text-white"
    container_padding="pt-14 pb-13 pt-md-16 pb-md-15"
    cta=false
%}
</div>
