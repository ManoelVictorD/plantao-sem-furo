# Produto: Plantão Sem Furo

SaaS multi-tenant de escala para PME de serviço essencial: troca só vale aprovada em dois toques, com descanso mínimo de 11 horas conferido, alerta de furo por função e horário e registro de quem confirmou.

## Dor validada

A escala de Natal e Réveillon em PME de serviço essencial fura por troca combinada em mensagem, sem registro nem cobertura (análise de mercado de 24/12/2026). O furo só aparece quando o turno começa e ninguém está lá.

## Entrega

- Quadro de turnos do feriado com função, data, horário, responsável e mínimo da função.
- Alerta de furo: turno sem responsável ou cobertura abaixo do mínimo, por função e dia.
- Troca em dois toques: quem recebe confirma e a gestão aprova; sem os dois, o turno não muda.
- Descanso mínimo de 11 horas e sobreposição conferidos antes de aprovar a troca.
- Registro encadeado de quem confirmou cada troca e exportação da escala para a parede em CSV.
- Servidor multi-tenant com isolamento por empresa, papéis, trilha e purga só de admin.

## Limites

Nomes da demonstração são fictícios. Confira a convenção coletiva e a regra trabalhista do seu setor: a ferramenta organiza cobertura e descanso mínimo declarado, não substitui o jurídico nem a folha de ponto.

## Critérios de aceite

- Furo sem responsável e abaixo do mínimo aparece no alerta
- Troca sem os dois toques não muda o turno
- Descanso menor que 11 horas recusa a troca
- Empresa B não lê nem altera dados da empresa A
- Escala exporta para a parede em CSV seguro

## Práticas de produto (ESP-01 a ESP-06)

Árvore de oportunidade: resolver a dor declarada sem coletar dado desnecessário. Classes de Kano: Obrigatória (resultado correto com fonte), Unidimensional (mais conferência, mais confiança), Atrativa (texto e exportação prontos), Indiferente (tema), Reversa (pedir dado sensível, que nunca entra). CD3: atrasar custa a dor repetida. Pré-mortem: se falhar, foi por fonte vencida sem aviso. Hipótese registrada sem amostra: quem confere antes decide melhor.
