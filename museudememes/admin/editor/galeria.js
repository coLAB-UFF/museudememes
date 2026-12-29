// Botão "Galeria de imagens" dentro do editor de texto.
// Grava HTML no corpo do texto, com os mesmos estilos e o zoom da galeria do fim do post.
(function () {
  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function desesc(s) {
    return String(s || '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  }
  function html(dados) {
    var colunas = Number(dados.colunas) || 3;
    var imagens = [].concat(dados.imagens || []).filter(Boolean).map(String);
    var legenda = esc(dados.legenda);
    var grupo = 'g-' + (imagens[0] || '').replace(/[^a-z0-9]+/gi, '-').slice(-40);
    return ['<div class="galeria-interna my-6" data-colunas="' + colunas + '">',
      '<div class="blog-gallery-grid" style="--gcols:' + colunas + '">']
      .concat(imagens.map(function (u) {
        return '<figure class="blog-gallery-thumb rounded-3"><a href="' + esc(u) + '" data-glightbox data-gallery="' + grupo + '"><img src="' + esc(u) + '" alt="' + legenda + '" loading="lazy"></a></figure>';
      }))
      .concat(['</div>'])
      .concat(legenda ? ['<p class="text-muted fs-sm text-center mt-2 mb-0">' + legenda + '</p>'] : [])
      .concat(['</div><!-- /galeria -->'])
      .join('\n');
  }

  window.CMS.registerEditorComponent({
    id: 'galeria',
    label: 'Galeria de imagens',
    icon: 'photo_library',
    trigger: 'button', // botão próprio na barra, ao lado do de imagem (sem o menu “Inserir”)
    fields: [
      { label: 'Imagens por linha', name: 'colunas', widget: 'select', default: 3, options: [1, 2, 3, 4, 5, 6, 8], hint: 'Vale para telas grandes.' },
      { label: 'Imagens', name: 'imagens', widget: 'image', multiple: true, hint: 'Pode arrastar várias de uma vez.' },
      { label: 'Legenda (opcional)', name: 'legenda', widget: 'string', required: false }
    ],
    pattern: /^<div class="galeria-interna my-6" data-colunas="(\d+)">\n([\s\S]*?)\n<\/div><!-- \/galeria -->$/m,
    fromBlock: function (m) {
      var miolo = m[2];
      var imagens = [], achado, re = /<img src="([^"]*)"/g;
      while ((achado = re.exec(miolo))) imagens.push(desesc(achado[1]));
      var legenda = /<p class="text-muted[^"]*">([\s\S]*?)<\/p>/.exec(miolo);
      return { colunas: Number(m[1]), imagens: imagens, legenda: legenda ? desesc(legenda[1]) : '' };
    },
    toBlock: html,
    toPreview: html
  });
})();
