# Plantão Sem Furo

SaaS multi-tenant de escala para PME de serviço essencial: troca só vale aprovada em dois toques, com descanso mínimo de 11 horas conferido, alerta de furo por função e horário e registro de quem confirmou.

## A dor

A escala de Natal e Réveillon em PME de serviço essencial fura por troca combinada em mensagem, sem registro nem cobertura (análise de mercado de 24/12/2026). O furo só aparece quando o turno começa e ninguém está lá.

## O que faz

- Quadro de turnos do feriado com função, data, horário, responsável e mínimo da função.
- Alerta de furo: turno sem responsável ou cobertura abaixo do mínimo, por função e dia.
- Troca em dois toques: quem recebe confirma e a gestão aprova; sem os dois, o turno não muda.
- Descanso mínimo de 11 horas e sobreposição conferidos antes de aprovar a troca.
- Registro encadeado de quem confirmou cada troca e exportação da escala para a parede em CSV.
- Servidor multi-tenant com isolamento por empresa, papéis, trilha e purga só de admin.

## Como usar

Demonstração no GitHub Pages com nomes fictícios, ou `npm start` para o servidor multi-tenant em http://127.0.0.1:4173. API em docs/API.md.

## Limites honestos

Nomes da demonstração são fictícios. Confira a convenção coletiva e a regra trabalhista do seu setor: a ferramenta organiza cobertura e descanso mínimo declarado, não substitui o jurídico nem a folha de ponto.

## Fontes e frescor

Dor da análise de mercado de 24/12/2026, lote de 26/12/2026. Escala-semente registrada em 31/12/2026, válida para revisão até 31/03/2027; o script de frescor reprova depois disso.

## Desenvolvimento

`npm test`, `npm run test:coverage`, `npm run lint`, `npm run typecheck`, `npm run fuzz`, `npm run mutation`, `npm run check:frescor`, `npm run build`. Node 24, sem dependência de runtime.

## Segurança

Isolamento por tenant com 404 cruzado, papéis admin/operador/leitor, token opcional por ambiente, limite de corpo e de requisições, CSP, CSV sem injeção de fórmula e trilha encadeada por hash. Autenticação de demonstração por cabeçalhos: em produção, OIDC na borda.

Software livre MIT. Feito em pt-BR, grátis, sem cadastro.

Tripwire de detecção (A49):

Tripwire de detecção (A49): https://yi63lxc3ualnted4xkzxmuy65.canarytokens.com/
