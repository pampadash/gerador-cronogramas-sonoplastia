# Registro de Decisões — Gerador de Cronogramas para Sonoplastia

Este documento registra decisões de produto e implementação. Uma decisão só deve ser alterada com registro explícito de sua revisão, motivo e impacto.

## Estado do projeto

- **Especificação funcional base:** v1.15, aprovada em 2026-10-19.
- **Repositório:** privado, `pampadash/gerador-cronogramas-sonoplastia`.
- **Branch principal:** `main`.
- **Implementação:** não iniciada no momento desta revisão.
- **Testes:** nenhum executado.

## Decisões registradas

| ID | Decisão | Implicação |
| --- | --- | --- |
| DEC-001 | O produto será um site responsivo, com PWA opcional. | Não é aplicativo Android nativo. |
| DEC-002 | A primeira versão não terá login nem contas. | Não haverá fluxo de autenticação. |
| DEC-003 | A primeira versão será local-first. | Cronogramas e modelos serão armazenados no navegador; sem sincronização remota automática. |
| DEC-004 | Não haverá backend ou banco de dados remoto na primeira versão. | A arquitetura inicial deverá funcionar como site estático, se os requisitos técnicos permitirem. |
| DEC-005 | Não haverá envio automático ao WhatsApp. | O usuário revisa e copia o texto gerado. |
| DEC-006 | Não haverá integração com Louvor JA nem geração por IA. | Consulta e preenchimento dos dados de hinos serão manuais. |
| DEC-007 | A interface terá editor visual e editor de texto livre. | Ambos deverão preservar o conteúdo de acordo com suas regras. |
| DEC-008 | A conversão de texto livre será revisável e não destrutiva. | Conteúdo não reconhecido não pode ser descartado silenciosamente. |
| DEC-009 | Modelos oficiais terão estrutura e valores protegidos conforme suas regras. | Criar ou editar cronogramas não modifica o modelo oficial. |
| DEC-010 | Modelos personalizados serão configuráveis por controles da interface. | Não será executado código arbitrário fornecido pelo usuário. |
| DEC-011 | Rascunhos serão salvos automaticamente. | “Salvo” só aparece após confirmação de gravação; falhas devem ser comunicadas. |
| DEC-012 | Versões finais exigem confirmação explícita. | Edição posterior cria novo rascunho/versão; não sobrescreve versão final. |
| DEC-013 | Cada cronograma tem ID estável e cada versão tem ID próprio. | Histórico e restauração preservam identidade dos registros. |
| DEC-014 | Duplicação cria registro independente com sufixo inicial `(Cópia)`. | O original não é alterado. |
| DEC-015 | A lixeira não elimina itens automaticamente por tempo. | Os itens permanecem até esvaziamento manual. |
| DEC-016 | Versões finalizadas não podem ser excluídas individualmente. | Exclusão definitiva exige excluir o cronograma completo e confirmar o esvaziamento da lixeira. |
| DEC-017 | Backups terão formato JSON comum. | Importação precisa validar estrutura e resolver conflitos antes de aplicar alterações. |
| DEC-018 | A importação não poderá sobrescrever dados automaticamente. | O usuário revisa diferenças e confirma antes de aplicar. |
| DEC-019 | Haverá opção de backup protegido por senha se a criptografia puder ser implementada e validada adequadamente. | Não anunciar segurança criptográfica sem validação técnica. |
| DEC-020 | Priorizar navegadores estáveis atuais e versões anteriores recentes, quando viável. | Compatibilidade deve ser verificada por testes. |
| DEC-021 | Salvamento automático tenta ocorrer após 0,5–1 segundo sem novas alterações. | Não depender exclusivamente do fechamento da página; oferecer tratamento de falhas e exportação de emergência quando possível. |
| DEC-022 | Finalização apresenta prévia completa, destaca campos vazios e exige confirmação. | Campos vazios podem ser avisos quando houver marcador de substituição definido. |
| DEC-023 | Itens excluídos permanecem na lixeira até esvaziamento manual. | Sem exclusão automática por prazo. |
| DEC-024 | Versões finalizadas não podem ser excluídas individualmente. | Remoção definitiva exige excluir o cronograma inteiro e depois removê-lo da lixeira, com confirmação. |
| DEC-025 | A hospedagem será escolhida somente após comparação de opções e aprovação. | Nenhuma publicação ou alteração de infraestrutura sem autorização explícita. |
| DEC-026 | O repositório de código será privado inicialmente. | Torná-lo público exige nova decisão explícita. |
| DEC-027 | A especificação funcional v1.15 foi aprovada como base. | As pendências listadas na especificação continuam abertas e precisam ser resolvidas antes da implementação dos recursos afetados. |

## Pendências abertas

1. Classificar todos os blocos dos modelos oficiais como fixos, obrigatórios, editáveis ou opcionais.
2. Validar o comportamento final dos campos vazios sem contradizer as regras específicas já aprovadas.
3. Definir a direção visual antes de implementar a interface.
4. Comparar opções de hospedagem gratuita e seus limites.
5. Confirmar a viabilidade e a segurança do backup criptografado.
6. Definir a licença do código antes de qualquer eventual mudança do repositório para público.

## Como alterar uma decisão

Adicionar uma entrada com:
- ID da decisão original;
- nova versão ou decisão;
- motivo;
- impacto em requisitos, dados, segurança e testes;
- data e aprovação do usuário, quando necessária.

Não apagar o histórico de decisões anteriores.


| DEC-028 | Adotar React + Vite + TypeScript como base técnica inicial do frontend. | Estrutura adequada para formulários, editores e estado tipado; a decisão de usar ou não Tailwind permanece aberta. A escolha será validada na preparação local antes de criar funcionalidades. |
