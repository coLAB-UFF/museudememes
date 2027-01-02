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
<section id="contato-oficina" class="wrapper bg-light">
    <div class="container py-14 py-md-16">
      <div class="card bg-soft-primary">
        <div class="card-body p-12">
          <div class="row gx-md-8 gx-xl-12 gy-10">
            <div class="col-lg-6">
              <img src="/assets/img/icons/lineal/email.svg" class="svg-inject icon-svg icon-svg-sm mb-4" alt="" />
              <h2 class="display-4 mb-3 pe-lg-10">Fale Conosco</h2>
              <p class="lead pe-lg-12 mb-0">Quer levar uma oficina, palestra ou minicurso à sua escola, empresa ou instituição? Conte para nós o público, a cidade, o tema de interesse e as datas pretendidas.</p>
            </div>
            <div class="col-lg-6">
              <form class="contact-form" method="POST" action="{{ site.formspree_doacao_url }}">
                <input type="hidden" name="_subject" value="[Solicitação de oficina — #MUSEUdeMEMES]">
                <input type="text" name="_gotcha" style="display:none">
                <div class="messages"></div>
                <div class="row gx-4">
                  <div class="col-md-6">
                    <div class="form-floating mb-4">
                      <input id="frm_oficina_name" type="text" name="name" class="form-control border-0" placeholder="Nome" required>
                      <label for="frm_oficina_name">Nome *</label>
                    </div>
                  </div>
                  <div class="col-md-6">
                    <div class="form-floating mb-4">
                      <input id="frm_oficina_email" type="email" name="email" class="form-control border-0" placeholder="email@exemplo.com" required>
                      <label for="frm_oficina_email">E-mail *</label>
                    </div>
                  </div>
                  <div class="col-12">
                    <div class="form-floating mb-4">
                      <textarea id="frm_oficina_message" name="message" class="form-control border-0" placeholder="Sua mensagem" style="height: 150px" required></textarea>
                      <label for="frm_oficina_message">Mensagem *</label>
                    </div>
                  </div>
                  <div class="col-12">
                    <input type="submit" class="btn btn-outline-primary rounded-pill btn-send mb-3" value="Enviar mensagem">
                  </div>
                </div>
              </form>
            </div>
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
