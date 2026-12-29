# Faz o filtro `date` do Liquid escrever nomes de meses e dias em português
# (%b, %h, %B, %a, %A). Os demais formatos seguem sem alteração.
module DatasEmPortugues
  MESES = %w[janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro].freeze
  DIAS  = %w[domingo segunda-feira terça-feira quarta-feira quinta-feira sexta-feira sábado].freeze

  def date(input, format)
    return super unless format.to_s.match?(/%[bhBaA]/)

    data = Liquid::Utils.to_date(input)
    return super unless data.respond_to?(:month)

    mes = MESES[data.month - 1]
    dia = DIAS[data.wday]
    nomes = { "b" => mes[0, 3], "h" => mes[0, 3], "B" => mes, "a" => dia[0, 3], "A" => dia }
    super(input, format.to_s.gsub(/%([bhBaA])/) { nomes[Regexp.last_match(1)] })
  end
end

Liquid::Template.register_filter(DatasEmPortugues)
