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
