# Modelo de ameaças: Plantão Sem Furo

## Ativos

- Escala e responsáveis de cada empresa
- Registro de quem confirmou cada troca
- Isolamento entre empresas

## Ameaças consideradas

- Troca combinada fora do sistema furando a cobertura
- Empresa acessando escala de outra
- Troca aprovada sem descanso mínimo
- Adulteração do registro de confirmações
- Injeção de fórmula no CSV da parede

## Tratadas

- Troca só com dois toques e descanso conferido no núcleo puro
- Tenant isolado, acesso cruzado responde 404
- Trilha encadeada por hash com verificação
- CSV com neutralização de fórmula
- Limite de corpo, rate limit e papéis

## Fora de escopo declarado

- Folha de ponto e cálculo trabalhista completo
- Notificação por mensagem externa
- Autenticação real, que entra por OIDC na borda em produção

## Segurança do produto

Isolamento por tenant com 404 cruzado, papéis admin/operador/leitor, token opcional por ambiente, limite de corpo e de requisições, CSP, CSV sem injeção de fórmula e trilha encadeada por hash. Autenticação de demonstração por cabeçalhos: em produção, OIDC na borda.

Canário de detecção do mantenedor (A49, nunca acessado por nós):

Tripwire de detecção (A49): https://yi63lxc3ualnted4xkzxmuy65.canarytokens.com/

## Cobertura por catalogo de ameacas (A57 a A64)

Matriz viva deste SaaS multi-tenant de escala de feriado, revisada
em 31/12/2026. Cobertura absoluta nao e declarada.

| Item | Leitura neste repositorio | Evidencia |
|---|---|---|
| A57 catalogo autoritativo | Ameacas acima: troca fora do sistema, acesso cruzado, descanso furado, trilha adulterada e formula no CSV | Esta secao e as listas de ameacas e tratadas |
| A58 ASVS por risco | Controles de sessao, papel e isolamento por tenant com 404 cruzado, leitor 403 e duplicada 409 | `src/server.mjs`, `tests/servidor.test.js` |
| A59 LLM, agente e MCP | N/A por superficie inexistente: sem modelo nem agente, regra deterministica de cobertura e descanso | `src/lib/escala.js`, `docs/MODEL-CARD.md` |
| A60 KEV e inventario diario | Dependencias vigiadas no CI e alerta novo corrigido na mesma passada | Workflows do CI, `package-lock.json` |
| A61 SLSA e proveniencia | Release por tag com SBOM SPDX e atestacao do GitHub | `.github/workflows/release.yml` |
| A62 superficies cloud, IoT, mobile e desktop | Web, PWA e servidor Node; sem nuvem propria, hardware ou desktop | `public/manifest.webmanifest`, `src/server.mjs` |
| A63 humano e social | Demonstracao com nomes ficticios declarada na tela e no quadro exportado | `index.html`, `docs/PRODUTO.md` |
| A64 deteccao e resposta exercitada | Canario A49 plantado, trilha encadeada por hash, uptime horario e runbook com rollback | `docs/RUNBOOK.md`, `docs/INCIDENT-RESPONSE.md` |

## Matriz de testes por camada (A65)

| Camada | Evidencia executavel |
|---|---|
| Unidade de dominio | `tests/escala.test.js`: furo, descanso de 11 horas, dois toques e trilha |
| Servidor e HTTP adversarial | `tests/servidor.test.js`: isolamento, papeis, corpo grande e travessia |
| Rede e inventario de rotas | `tests/rede-inventario.test.js` reconciliando `docs/API.md` e `docs/openapi.json` |
| Estados da interface | `tests/estados-ui.test.js`: carregando, vazio e erro com recuperacao |
| Regressao de CLS | `tests/regressao-cls-fonte-vazia.test.js` |
| Coverage com threshold | `npm run test:coverage` com pisos no comando |
| Visual, axe e console | `scripts/qa-visual.mjs` na matriz de larguras com baselines |
| Fuzz e mutacao | `scripts/fuzz.mjs` e `scripts/mutation-check.mjs` com quebra travada |
| Performance | `scripts/perf-budget.mjs` com budget gzip |
| Firmware e HIL | N/A por superficie inexistente: sem hardware neste produto |
