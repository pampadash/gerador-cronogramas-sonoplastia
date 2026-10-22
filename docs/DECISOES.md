# Registro de Decisões — Gerador de Cronogramas para Sonoplastia

Este documento registra decisões de produto e implementação. Uma decisão só deve ser alterada com registro explícito de sua revisão, motivo e impacto.

## Estado do projeto

- **Especificação funcional base:** v1.19, aprovada; decisões históricas anteriores permanecem preservadas.
- **Repositório:** privado, `pampadash/gerador-cronogramas-sonoplastia`.
- **Branch principal:** `main`.
- **Branch de trabalho:** `feature/backup-criptografado`.
- **Implementação:** scaffold React + Vite + TypeScript, modelos oficiais, formatador para WhatsApp, interface inicial e validação local de links de vídeo implementados.
- **Backup criptografado:** módulo inicial implementado, mas integração completa, testes de integração e revisão de segurança permanecem pendentes.
- **Verificações locais registradas:** 38 testes automatizados aprovados, build aprovado e lint aprovado na execução relatada em 2026-10-21, após os testes adicionais de criptografia. Revalidar após novas alterações.
- **Hospedagem:** Cloudflare Pages é a opção pretendida, mas ainda não foi integrada nem publicada.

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
| DEC-027 | A especificação funcional v1.15 foi aprovada como base inicial. | Atualizada posteriormente para v1.16 após a aprovação das classificações dos modelos oficiais. |
| DEC-028 | Adotar React + Vite + TypeScript como base técnica inicial do frontend. | Adequado para formulários, editores e estado tipado; a decisão de usar ou não Tailwind permanece aberta. Validar a escolha durante a preparação local antes de criar funcionalidades. |
| DEC-030 | Aprovar a direção visual A — Clean e funcional, com azul como cor principal e densidade equilibrada. | Priorizar interface limpa, hierarquia visual clara, cartões discretos, responsividade e equilíbrio entre legibilidade e quantidade de conteúdo. No desktop, editor e prévia podem ficar lado a lado; em telas menores, empilhados. A direção orienta o design, mas não autoriza iniciar implementação. Aprovado pelo usuário em 2026-10-19. |
| DEC-031 | Selecionar Cloudflare Pages como hospedagem pretendida para o site estático. | Adequado à arquitetura frontend sem backend e compatível com a manutenção do repositório privado. A aprovação é somente da opção pretendida: não autoriza conectar contas, conceder permissões, configurar deploy, criar recursos ou publicar. Antes de qualquer integração, confirmar limites atuais e obter autorização específica. Aprovado pelo usuário em 2026-10-19. |
| DEC-032 | Considerar tecnicamente viável o backup opcional criptografado no navegador, condicionado à implementação e validação. | Proposta para avaliação: Web Crypto API em contexto seguro (HTTPS), AES-GCM-256 com IV aleatório de 96 bits e tag de autenticação de 128 bits; derivar chave a partir da senha usando PBKDF2-HMAC-SHA-256 com salt aleatório de pelo menos 16 bytes e parâmetro inicial de 600.000 iterações, sujeito a benchmark de desempenho nos navegadores suportados. O arquivo deve guardar versão de formato/esquema, parâmetros criptográficos necessários, salt, IV e ciphertext; nunca a senha ou a chave derivada. Validar integridade, senha incorreta, adulteração, compatibilidade e restauração antes de liberar o recurso. A análise documental foi registrada em 2026-10-19. |
| DEC-033 | Aprovar a proposta técnica do backup criptografado como base para planejar a implementação e os testes. | A aprovação original não significava que a segurança já estava validada nem liberava o recurso para uso. O formato inicial, limites, UX de senha e plano de testes foram usados como base da primeira implementação, ainda incompleta. Aprovado em 2026-10-19. |
| DEC-029 | Aprovar as classificações pré-selecionadas de todos os blocos dos modelos oficiais de sábado e domingo. | Blocos fixos preservam estrutura/valores protegidos; obrigatórios permanecem presentes e aceitam apenas edição prevista; opcionais seguem suas condições de ocultação/remoção; campos híbridos permitem editar somente o conteúdo explicitamente liberado. Regras específicas de hinos, mensagens musicais, anúncios, regência e cantor(a) do dia prevalecem. Aprovado pelo usuário em 2026-10-19. |

## DEC-034 — Autorizar início da implementação

- **Decisão:** o usuário aprovou prosseguir após a revisão do plano detalhado e autorizou iniciar a implementação do código.
- **Data:** 2026-10-19.
- **Impacto:** o trabalho começou isolado na branch `feature/backup-criptografado`; a `main` não foi alterada. A autorização não equivale à aprovação de segurança do recurso, integração com hospedagem, publicação ou mudança de visibilidade do repositório.

## Pendências abertas

1. Concluir a validação do esquema, a integração segura de importação e a atomicidade; executar os testes restantes e o benchmark de desempenho antes de liberar o backup criptografado.
2. Implementar e validar as funcionalidades restantes da especificação v1.19, incluindo persistência, histórico e versões, lixeira, modelos personalizados, importação/exportação e experiência PWA, conforme a sequência de implementação aprovada.
3. Manter a documentação técnica e a matriz de testes sincronizadas com as alterações, distinguindo verificações executadas de cenários ainda pendentes.
4. Definir a licença do código antes de qualquer eventual mudança do repositório para público.
5. Obter autorização específica antes de conectar o repositório ao Cloudflare Pages, configurar deploy ou publicar.

## Como alterar uma decisão

Adicionar uma entrada com:
- ID da decisão original;
- nova versão ou decisão;
- motivo;
- impacto em requisitos, dados, segurança e testes;
- data e aprovação do usuário, quando necessária.

Não apagar o histórico de decisões anteriores.
