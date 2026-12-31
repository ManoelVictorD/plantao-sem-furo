# Architecture

See `docs/ARQUITETURA.md` for the full description in Portuguese.

## Passada ESP-01 a ESP-07 de 2026-12-23, arquitetura (ESP-02)

Quadro de contextos delimitados (Fowler e Evans): Contextos delimitados: Fonte (plantão, feriados e autoridades nomeadas; linguagem: provavel, feriado, nomes ficticios na demonstracao), Quadro (setor e uso viram responsável e preparacao; linguagem: frente, obrigacao derivada), Tenant (itens, tarefas e trilha isolados; linguagem: tenant, papel, trilha). Fonte nao conhece tenant, Quadro le a Fonte sem reescrever autoridade, Tenant guarda o que a empresa confirmou. Termo que muda de sentido: frente, que na Fonte e tema do plantão e no Tenant e item confirmado pela empresa.

Topologia de times (Skelton e Pais): um unico time alinhado ao fluxo do produto, dono de todos os contextos, sem time de plataforma nem de subsistema complicado nesta escala; interacao por colaboracao dentro do time e servico apenas onde ha contrato testado. Carga cognitiva avaliada: contextos nomeados acima sao o limite do que o time precisa segurar.

CQRS: N/A justificado sem assimetria de leitura e escrita que pague modelo separado; leitura e escrita usam o mesmo nucleo e a mesma definicao. Feature toggles: N/A sem lancamento gradual de funcionalidade para publico; mudanca entra versionada com teste. Saga e inbox: N/A sem transacao distribuida entre servicos.
