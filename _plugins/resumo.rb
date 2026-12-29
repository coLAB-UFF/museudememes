require "cgi"

# `{{ post.content | resumo }}`: início do texto em cerca de 200 caracteres,
# sem títulos, imagens ou galerias, cortado entre palavras.
module ResumoDoTexto
  def resumo(html, limite = 200)
    texto = html.to_s
                .gsub(/<a [^>]*href="#[^"]*"[^>]*>\[?\d+\]?<\/a>/i, "")
                .gsub(%r{<(h[1-6]|figure|script|style|sup|table)\b.*?</\1>}mi, " ")
                .gsub(%r{</(p|li|div|blockquote)>|<br\s*/?>}i, " ")
                .gsub(/<[^>]*>/, "")
    texto = CGI.unescapeHTML(texto.gsub("&nbsp;", " ")).gsub(/[[:space:]]+/, " ").strip
    return CGI.escapeHTML(texto) if texto.length <= limite

    corte = texto[0, limite + 1].sub(/[[:space:]]+[^[:space:]]*\z/, "")
    CGI.escapeHTML(corte.sub(/[[:punct:][:space:]]+\z/, "")) + "…"
  end
end

Liquid::Template.register_filter(ResumoDoTexto)
