# Design: Plantão Sem Furo

## Identidade

Quadro de plantão de parede: verde-escuro de quadro de avisos (#123524), papel quadriculado claro, laranja de alerta (#c2410c) só no furo, Palatino nos títulos e mono nas coordenadas. Linha de furo destacada na tabela, cartões de cobertura à esquerda.

## Referências de direção

Arsenal aplicado: prometheus/prometheus (alerta por regra declarada, não por olhar: furo e descanso são regras do núcleo com teste) e n8n-io/n8n (fluxo de aprovação em etapas visíveis: pedir, confirmar, aprovar, registrar). Evidência: src/lib/escala.js (furos, aprovarTroca) e tests/escala.test.js.

## Estados da interface

Vazio: nenhuma troca pedida e nenhum furo têm texto próprio. Erro: troca recusada nomeia o motivo e afirma que o turno não mudou. Carregamento: estrutura e fonte nascem no HTML.

## Práticas de UX (ESP)

Jornada da tarefa principal: entrada guiada até o resultado com fonte. Blueprint de serviço: interface local, núcleo puro, saída exportável. Percurso cognitivo: perguntas fechadas, sem campo de dado sensível. Divulgação progressiva: ajuda contextual e detalhe no resultado. Validação por tree testing registrada como hipótese.
