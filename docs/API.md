# API

Base local: `http://127.0.0.1:4173`. Cabeçalhos: `x-tenant` obrigatório
(kebab-case), `x-role` em `admin`, `operador` ou `leitor`, `x-actor` para a
trilha. Com `PLANTAO_API_TOKEN` definido, exige `Authorization: Bearer`.

- `GET /api/saude`: saúde pública.
- `GET /api/mapa`: fonte e turnos do tenant.
- `GET /api/escala`: turnos, furos, prontidão e alertas de troca;
  `?formato=csv` exporta a escala para a parede.
- `POST /api/itens`: cadastra turno (título, função, data, início, fim,
  responsável, mínimo), escrita.
- `GET /api/tarefas`, `POST /api/tarefas` (409 se troca duplicada aberta),
  `PATCH /api/tarefas/:id`, `DELETE /api/tarefas/:id`. Concluir uma troca
  exige `confirmacoes: {recebeu: true, gestao: true}` e descanso mínimo;
  sem isso responde 409 com o motivo e o turno não muda.
- `GET /api/trilha`: trilha encadeada por SHA-256 do tenant.
- `GET /api/exportar`: fonte, turnos, trocas e trilha do tenant.
- `DELETE /api/tenant`: purga do tenant, só admin.

Erros: 400 entrada inválida, 401 sem tenant válido, 403 papel sem escrita,
404 fora do tenant ou rota inexistente, 409 duplicada ou troca recusada,
412 If-Match divergente, 429 limite de requisições.

Concorrência otimista (RFC 9110): criar e atualizar troca devolve ETag
forte. PATCH e DELETE de /api/tarefas/:id aceitam If-Match; etiqueta
divergente responde 412 sem aplicar a escrita.
