---
layout: default
title: "Análise de Conjuntura Memética"
description: "Boletins do coLAB/UFF sobre os memes que marcam a conjuntura política."
permalink: /museudememes/conjuntura/
custom_color: museudememes
custom_font: space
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

  <section class="wrapper bg-soft-primary">
    <div class="container pt-10 pb-14 pt-md-14 pb-md-17 text-center">
      <div class="row">
        <div class="col-lg-8 mx-auto">
          <h1 class="display-2 mb-3">{{ page.title }}</h1>
          <p class="lead fs-lg px-md-10">{{ page.description }}</p>
        </div>
      </div>
    </div>
  </section>

  <section class="wrapper bg-white">
    <div class="container py-14 py-md-16">
      <div class="row g-8">
        {% assign relatorios = site.conjuntura | sort: "numero" | reverse %}
        {% for r in relatorios %}
        <div class="col-md-6 col-lg-4 blog grid-view">{% include components/conjuntura/card.html item=r %}</div>
        {% endfor %}
      </div>
    </div>
  </section>

  {% include components/footer/footer.html
      style="default"
      bg_color="bg-primary"
      text_color="text-white"
      widget_title_class="text-white"
      container_padding="pt-14 pb-13 pt-md-16 pb-md-15"
      cta=false
  %}
</div>
