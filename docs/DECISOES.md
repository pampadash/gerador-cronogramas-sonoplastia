# Registro de Decisões — Gerador de Cronogramas para Sonoplastia

Este documento registra decisões de produto e implementação. Uma decisão só deve ser alterada com registro explícito de sua revisão, motivo e impacto.

## Estado do projeto

- **Especificação funcional base:** v1.23, autorizada na 027-A; etapas 03 e 04 consolidadas, 05.01–05.02 validadas no escopo; integração de backup e ampliação da automação ainda pendentes; infraestrutura inicial 027-B consolidada em 58a1fc1; C1 consolidada em 6e2efe1; C2 consolidada em 2fd8b99; C3 consolidada em 290cd4c; C4 consolidada em 917a704; D1 consolidada em 8516f0d; D2A consolidada em 07084d9; D2B validada localmente; consolidação D2B e demais etapas pendentes.
- **Repositório:** privado, `pampadash/gerador-cronogramas-sonoplastia`.
- **Branch de trabalho:** `feature/backup-criptografado`.
- **Implementado e coberto por testes:** modelos oficiais, formatador WhatsApp, validação de links, camada local de persistência, rascunhos editáveis, versões e validador de backups.
- **Backup criptografado:** módulo e testes unitários existentes; integração completa e revisão de segurança continuam pendentes.
- **Verificações locais relatadas em 2026-10-28:** build e lint aprovados; 86 testes automatizados aprovados.
- **Validação manual em 2026-10-28:** separação por modelo, data e nova sessão; autosave sem criação de versão histórica. Não equivale à validação completa do histórico.
- **Hospedagem:** Cloudflare Pages é a opção pretendida, mas ainda não foi integrada nem publicada.
- **Observação:** confirmar o estado real de cada funcionalidade nos arquivos e nos testes antes de declará-la concluída.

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
| DEC-012 | A criação de uma nova versão exige confirmação explícita. | A edição de uma versão histórica cria uma nova versão independente, sem sobrescrever a versão de origem. |
| DEC-013 | Cada cronograma tem ID estável e cada versão tem ID próprio. | Histórico e restauração preservam identidade dos registros. |
| DEC-014 | Duplicação cria registro independente com sufixo inicial `(Cópia)`. | O original não é alterado. |
| DEC-015 | A lixeira não elimina itens automaticamente por tempo. | Os itens permanecem até esvaziamento manual. |
| DEC-016 | A exclusão de versões segue as regras gerais do histórico e da lixeira. | Revisada pela DEC-046: exclusão definitiva de cronograma completo ou versão individual já na lixeira, mediante confirmação explícita. Sem restrição por finalização (DEC-043). |
| DEC-017 | Backups terão formato JSON comum. | Importação precisa validar estrutura e resolver conflitos antes de aplicar alterações. |
| DEC-018 | A importação não poderá sobrescrever dados automaticamente. | O usuário revisa diferenças e confirma antes de aplicar. |
| DEC-019 | Haverá opção de backup protegido por senha se a criptografia puder ser implementada e validada adequadamente. | Não anunciar segurança criptográfica sem validação técnica. |
| DEC-020 | Priorizar navegadores estáveis atuais e versões anteriores recentes, quando viável. | Compatibilidade deve ser verificada por testes. |
| DEC-021 | Salvamento automático tenta ocorrer após 0,5–1 segundo sem novas alterações. | Não depender exclusivamente do fechamento da página; oferecer tratamento de falhas e exportação de emergência quando possível. |
| DEC-022 | A criação de nova versão apresenta prévia completa, destaca campos vazios e exige confirmação. | Campos vazios podem ser avisos quando houver marcador de substituição definido. |
| DEC-023 | Itens excluídos permanecem na lixeira até esvaziamento manual. | Sem exclusão automática por prazo. |
| DEC-024 | A exclusão de versões segue as regras gerais do histórico e da lixeira. | Remoção definitiva exige excluir o cronograma inteiro e depois removê-lo da lixeira, com confirmação. A restrição especial anterior foi revogada pela DEC-043. |
| DEC-025 | A hospedagem será escolhida somente após comparação de opções e aprovação. | Nenhuma publicação ou alteração de infraestrutura sem autorização explícita. |
| DEC-026 | O repositório de código será privado inicialmente. | Torná-lo público exige nova decisão explícita. |
| DEC-027 | A especificação funcional v1.15 foi aprovada como base inicial. | Atualizada posteriormente para v1.16 após a aprovação das classificações dos modelos oficiais. |
| DEC-028 | Adotar React + Vite + TypeScript como base técnica inicial do frontend. | Adequado para formulários, editores e estado tipado; a decisão de usar ou não Tailwind permanece aberta. Validar a escolha durante a preparação local antes de criar funcionalidades. |
| DEC-029 | Aprovar as classificações pré-selecionadas de todos os blocos dos modelos oficiais de sábado e domingo. | Blocos fixos preservam estrutura/valores protegidos; obrigatórios permanecem presentes e aceitam apenas edição prevista; opcionais seguem suas condições de ocultação/remoção; campos híbridos permitem editar somente o conteúdo explicitamente liberado. Regras específicas de hinos, mensagens musicais, anúncios, regência e cantor(a) do dia prevalecem. Aprovado pelo usuário em 2026-10-19. |
| DEC-030 | Aprovar a direção visual A — Clean e funcional, com azul como cor principal e densidade equilibrada. | Priorizar interface limpa, hierarquia visual clara, cartões discretos, responsividade e equilíbrio entre legibilidade e quantidade de conteúdo. No desktop, editor e prévia podem ficar lado a lado; em telas menores, empilhados. A direção orienta o design, mas não autoriza iniciar implementação. Aprovado pelo usuário em 2026-10-19. |
| DEC-031 | Selecionar Cloudflare Pages como hospedagem pretendida para o site estático. | Adequado à arquitetura frontend sem backend e compatível com a manutenção do repositório privado. A aprovação é somente da opção pretendida: não autoriza conectar contas, conceder permissões, configurar deploy, criar recursos ou publicar. Antes de qualquer integração, confirmar limites atuais e obter autorização específica. Aprovado pelo usuário em 2026-10-19. |
| DEC-032 | Considerar tecnicamente viável o backup opcional criptografado no navegador, condicionado à implementação e validação. | Proposta para avaliação: Web Crypto API em contexto seguro (HTTPS), AES-GCM-256 com IV aleatório de 96 bits e tag de autenticação de 128 bits; derivar chave a partir da senha usando PBKDF2-HMAC-SHA-256 com salt aleatório de pelo menos 16 bytes e parâmetro inicial de 600.000 iterações, sujeito a benchmark de desempenho nos navegadores suportados. O arquivo deve guardar versão de formato/esquema, parâmetros criptográficos necessários, salt, IV e ciphertext; nunca a senha ou a chave derivada. Validar integridade, senha incorreta, adulteração, compatibilidade e restauração antes de liberar o recurso. A análise documental foi registrada em 2026-10-19. |
| DEC-033 | Aprovar a proposta técnica do backup criptografado como base para planejar a implementação e os testes. | A aprovação original não significava que a segurança já estava validada nem liberava o recurso para uso. O formato inicial, limites, UX de senha e plano de testes foram usados como base da primeira implementação, ainda incompleta. Aprovado em 2026-10-19. |

## DEC-034 — Autorizar início da implementação

- **Decisão:** o usuário aprovou prosseguir após a revisão do plano detalhado e autorizou iniciar a implementação do código.
- **Data:** 2026-10-19.
- **Impacto:** o trabalho começou isolado na branch `feature/backup-criptografado`; a `main` não foi alterada. A autorização não equivale à aprovação de segurança do recurso, integração com hospedagem, publicação ou mudança de visibilidade do repositório.

## DEC-035 — Indicadores da Home
- **Decisão:** remover o contador separado de rascunhos da Home; manter um contador de cronogramas ativos/salvos.
- **Motivo:** os contadores anteriores não forneciam uma distinção útil ao usuário.
- **Estado:** implementado localmente; validação manual da interface aprovada.

## DEC-036 — Atividade recente da Home
- **Decisão:** exibir no máximo três cronogramas distintos, ordenados pela atualização mais recente.
- **Implicação:** versões do mesmo cronograma não devem ocupar múltiplas posições.
- **Estado:** implementado localmente; validação manual da interface aprovada.

## DEC-037 — Limite de cronogramas ativos
- **Decisão:** permitir até 10 cronogramas ativos. Mover um cronograma para a lixeira libera uma vaga; restaurar exige espaço disponível.
- **Implicação:** ao atingir o limite, bloquear a criação com mensagem personalizada; não excluir nem sobrescrever dados automaticamente.
- **Estado:** requisito aprovado; verificar a implementação existente e os avisos.

## DEC-038 — Limite de versões ativas
- **Decisão:** permitir até 10 versões ativas por cronograma. Qualquer versão pode ser movida para a lixeira para liberar vagas.
- **Implicação:** o limite de 10 versões ativas permanece. Qualquer versão pode ser movida para a lixeira conforme as regras gerais, independentemente de seu conteúdo ou origem.
- **Estado:** requisito aprovado; verificar a implementação existente, a restauração e os avisos personalizados.

## DEC-039 — Editar uma versão específica
- **Decisão:** permitir iniciar a edição a partir de uma versão histórica selecionada, criando um rascunho independente.
- **Implicação:** a versão de origem permanece intacta; salvar cria nova versão e não sobrescreve o histórico.
- **Estado:** requisito aprovado; implementado em 2026-11-13 e validado nos cenários manuais MAN-08-A/B (15 verificações aprovadas) e na suíte automatizada existente (100/100). A edição em rascunho preservou a origem e o salvamento criou nova versão no mesmo cronograma sem mudar a data. A regressão de edição histórica com seleção inicial de modelo foi aprovada na solicitação 004 (MAN-12-G). Permanecem pendentes testes integrados adicionais de limites, mudança de data, troca de modelo e conflitos; ver `docs/TESTES.md`. Não equivale à aprovação de todo o histórico.

## DEC-040 — Conflitos e janelas personalizadas
- **Decisão:** usar diálogos próprios e acessíveis para limites, exclusão, restauração e conflitos.
- **Implicação:** nenhuma substituição silenciosa. Alterações em versões históricas devem respeitar a DEC-039 e criar uma nova versão independente, sem modificar a origem.
- **Estado:** requisito aprovado; implementação e testes pendentes.

## DEC-041 — Integridade dos textos em português
- **Decisão:** investigar os caracteres corrompidos no site antes de fazer substituições em massa.
- **Implicação:** verificar arquivos UTF-8 e conteúdo renderizado; corrigir apenas corrupção confirmada e adicionar teste de regressão.
- **Estado:** pendente de diagnóstico e correção.

## DEC-042 — Identidade de cronogramas e autosave
- **Decisão:** a identidade de um cronograma é independente de modelo e data; a data não pode ser usada para agrupar cronogramas distintos.
- **Implicação:** nova criação gera identidade própria; mudar a data e salvar uma nova versão cria outro cronograma; sábado e domingo não compartilham histórico. Autosave atualiza somente o rascunho e não cria versão histórica.
- **Estado:** correção local testada manualmente em 2026-10-28 nos cenários registrados em `docs/TESTES.md`. Em 2026-11-13, a solicitação 004 corrigiu E01: seleção inicial de modelo preserva texto e data, prepara nova sessão com a identidade do cronograma quando aplicável e mantém a origem; cinco cenários C–G aprovados (MAN-12). Não altera a decisão de separação por modelo/data nem autoriza conversão automática. Mudança de data após a transição, falhas e conflitos ainda pendentes.

## DEC-043 — Remoção do conceito de versões finalizadas

- **Decisão:** não existe distinção entre versões finalizadas e não finalizadas. Todas as versões seguem as mesmas regras de edição, histórico, exclusão recuperável, restauração e exclusão definitiva.
- **Implicação:** versões não possuem estado de finalização, indicador visual, data de finalização ou proteção especial baseada nesse conceito. A edição de uma versão histórica cria uma nova versão independente, preservando a origem, conforme DEC-039.
- **Persistência:** o banco IndexedDB passa à versão 3, removendo o índice e os campos legados de finalização sem descartar os registros existentes.
- **Backups:** o schema atual passa a ser a versão 2. Backups do schema 1 continuam aceitos; os campos legados de finalização são validados durante a importação e descartados na normalização.
- **Histórico decisório:** esta decisão revisa as disposições conflitantes das DEC-012, DEC-016, DEC-022 e DEC-024 que pressupunham finalização ou proteções associadas a ela. As demais disposições dessas decisões permanecem válidas. As DEC-038 e DEC-040 permanecem inalteradas.
- **Estado:** decisão aprovada; remoção implementada e validada pelos testes automatizados. Validação funcional integrada permanece pendente.

## Registro de implementação — contrato compartilhado (DEC-009 e DEC-010)

- **Data:** 2026-11-13; solicitação 006, subtarefa 03.04-A.
- **Implementação:** `TemplateDefinition<TId>`, `BlockDefinition`, `BlockKind` e `FieldDefinition` em contrato comum. Os modelos oficiais preservam os IDs, blocos, valores e tipos públicos compatíveis. O formatador continua aceitando a projeção mínima do contrato.
- **Evidência:** 104 testes aprovados, incluindo quatro novos casos de compatibilidade, isolamento de cópia em memória e formatação; build e lint aprovados. Ver `docs/TESTES.md`.
- **Limites:** não altera a especificação, não libera personalização na interface e não define ainda regras declarativas completas nem persistência histórica das definições. A escolha entre snapshot e versionamento permanece em avaliação na 03.04-C; nenhuma mudança de schema foi aprovada nesta solicitação.

## Registro de implementação — regras declarativas (DEC-009 e DEC-010)

- **Data:** 2026-11-13/14; solicitação 008, subtarefa 03.04-B.
- **Implementação:** `BlockFormatting`, cabeçalho, limites e dependências declarativas; regras oficiais transferidas para suas definições, sem inferência por IDs no formatador. Preservação de saídas oficiais vazias/preenchidas, inclusive formatação literal e remoção opcional, nos cenários executados.
- **Evidências:** 114 testes aprovados, build e lint; quatro cenários manuais H–K aprovados em 2026-11-14; ver `docs/TESTES.md`.
- **Limites:** manter temporariamente divergências preexistentes da v1.20: anúncios limitados a dez (4.5) e prefixo `Link:` nas mensagens musicais (4.4). A refatoração não altera o contrato funcional aprovado. Validação das definições persistidas, estratégia histórica e interface personalizada permanecem pendentes.

## Melhoria solicitada — remoção conjunta no modelo de sábado (2026-11-14)

- **Solicitação do usuário:** ao remover Momentos Prévios 2, remover também os Hinos Congregacionais (Culto); realizar junto a uma etapa futura para evitar atrasar a conclusão funcional.
- **Encaminhamento:** agrupar na 03.06, com testes de prévia, editor, persistência e regressões. Preservar cronogramas históricos. Proposta técnica ainda a detalhar: manter valores no rascunho, permitindo recuperação ao reinserir o bloco.
- **Estado:** não implementada na 008/009; implementada na 012 e aprovada no MAN-15-S em 14/11/2026. MAN-13-J registra o comportamento legado (grupo permanece na saída); snapshots anteriores não são alterados.
- **Prioridade:** concluir programação funcional e validações necessárias, depois estética, antes de deploy autorizado.

## Registro de implementação — snapshots históricos (DEC-009, DEC-010 e DEC-012)

- **Data:** 2026-11-14; solicitação 010, subtarefas 03.04-C/D, estratégia de snapshots aprovada pelo usuário. Consolidação 011 autorizada.
- **Motivo:** preservar cronogramas existentes ao editar/remover modelos, conforme seção 7 da v1.20; cópias independentes simplificam armazenamento local e restauração em relação a referências para revisões de modelos.
- **Implementação:** `templateSnapshot.ts` valida e copia as definições; conteúdo visual de rascunhos e versões inclui `templateSnapshot`. Autosave, prévia, restauração e histórico usam a definição armazenada. Novas gravações visuais sem snapshot válido são rejeitadas.
- **Persistência e backup:** IndexedDB v5, schema de backup 3, schemas 1 e 2 aceitos na normalização; migração oficial utiliza referência congelada do commit `c745a2a`. Personalizados legados sem definição comprovável mantêm dados e snapshot nulo, sem substituição pela definição atual. Texto livre, IDs e histórico preservados nos testes. Envelope e algoritmo criptográfico não mudam.
- **Evidências:** 123 testes, build/lint aprovados; MAN-14-L/M/N aprovados em ambiente isolado com dados fictícios. Ver `docs/TESTES.md`.
- **Limites:** não reconstitui definições nunca armazenadas; alterações futuras do formatador precisam preservar compatibilidade. CRUD de personalizados, integração genérica ao editor, validação integral de registros de modelos e fluxo de importação/exportação seguem pendentes. Não altera a v1.20 nem autoriza deploy. Não confundir backups de código com cópia dos dados reais.

## Registro de implementação — modelos personalizados e integração (DEC-009, DEC-010, DEC-012 e DEC-014)

- **Data:** 2026-11-14; 012/012-rev2, tarefas 03.05/03.06; consolidação 013 autorizada.
- **Implementação:** gestão local por controles da interface, criação/edição/duplicação/exclusão confirmada, campos canônicos por tipo e regras declarativas. Oficiais protegidos; duplicações independentes. Operações gerenciadas validam definições e verificam concorrência pelo `updatedAt`; exclusão não remove cronogramas nem rascunhos com snapshot. Legados inválidos permanecem preservados e indisponíveis para uso/edição.
- **Remoção conjunta:** `removeTogetherWith` expande omissões na cópia atual; nova definição de sábado associa Momentos Prévios 2 aos Hinos Congregacionais (Culto). Valores são mantidos, restauráveis; snapshots antigos mantêm suas regras. Aprovada pelo usuário no MAN-15-S.
- **Evidências:** 128 testes aprovados, build e lint após correção de tipagem rev2, cinco cenários MAN-15-O a S aprovados sem observações. Ver `docs/TESTES.md`.
- **Limites:** sem nova migração, sem mudança da v1.20, do schema 3, do envelope ou das dependências. Validação integral de registros no fluxo de importação, conversão revisável, revisão antes de salvar e regressões adicionais permanecem pendentes. Não autoriza publicação.

## Registro de implementação — conversão revisável e revisão de versões (DEC-008)

- **Data:** 2026-11-14; 014/014-rev2, tarefas 03.07/03.08; consolidação 015 autorizada.
- **Motivo:** atender às seções 6 e 8.2 da v1.20, sem descartar o original nem sobrescrever valores silenciosamente. Reconhecimento local conservador por definição; não usar serviço externo ou código arbitrário.
- **Conversão:** apresentar original e resultado, classificação e conflitos; exigir confirmação explícita. Preservar trechos não reconhecidos/recusados como `freeTextBlocks`, em ordem relativa após a estrutura visual. Manter original integral como versão independente antes de persistir o rascunho visual. Reconhecimento insuficiente mantém texto livre; cancelamento não cria versão. Verificar espaço no histórico e não declarar conversão concluída sem persistência confirmada.
- **Revisão:** destacar campos obrigatórios vazios, links e limites; distinguir avisos de bloqueios; permitir voltar a editar antes de confirmar nova versão. Autosave não cria versões por si só.
- **Persistência:** IndexedDB v6, schema 4, legados 1/2/3 aceitos; fragmentos normalizados para lista vazia quando ausentes nos legados, snapshots preservados; quatro armazenamentos, sem alteração do envelope, criptografia ou dependências.
- **Evidências:** 145 testes, build/lint aprovados após rev2; MAN-16-T a Y (37 verificações previstas) aprovados sem observações, dados fictícios e ambiente isolado. Ver `docs/TESTES.md`.
- **Limites:** não garante reconhecer texto arbitrário; não valida migração dos dados reais nem toda a integração, backup, compatibilidade ou PWA. Não altera v1.20 nem autoriza deploy; regressões gerais e avaliação da v1.21 seguem pendentes.

## DEC-044 — Consolidação de editores e modelos na v1.21

- **Data e aprovação:** 2026-11-14; 016-A/B e 017. Revisão explícita da seção 4.5 da v1.20: manter dez anúncios no oficial de sábado por prioridade de otimização e previsibilidade, conforme decisão do usuário. Não há benchmark comprovando travamento com onze; reavaliar apenas com evidência e autorização.
- **Adequações à v1.20:** separador de hinos ` - `, links musicais sem `Link:` nos oficiais atuais, preservando marcador de domingo e regras dos demais vídeos. Definições históricas e personalizados armazenados mantêm seus próprios formatos; não alterar os padrões legados do formatador.
- **Requisitos consolidados:** remoção conjunta dos Momentos Prévios 2 e Hinos Congregacionais (Culto), snapshots independentes, conversão local revisável com conflitos resolvidos explicitamente, fragmentos literais e versão original integral, confirmação antes de salvar. Complementa DEC-008/009/010/012/022 e os registros anteriores; não revoga as proteções gerais do histórico.
- **Impacto e evidência:** 016-B alterou dois módulos e seis testes, 154 testes/build/lint aprovados e oito cenários MAN-17 aprovados pelo usuário em ambiente isolado. IndexedDB v6/schema 4 mantidos, sem alteração de dependências ou criptografia. 017 autoriza seis documentos e commit/push restrito à branch de trabalho.
- **Limites:** etapa 03 encerrada no escopo validado; etapa 04, integração de backup, PWA, segurança, desempenho, acessibilidade, compatibilidade e publicação não estão concluídos. Não autoriza deploy.

## Registro de implementação — integridade da persistência (DEC-011, DEC-012, DEC-013, DEC-021, DEC-039, DEC-040 e DEC-042)

- **Data:** 2026-11-17, solicitações 018-A/B; consolidação 019 autorizada. Não introduz novo requisito ou número de decisão.
- **Motivo:** auditoria E05/E06/E12 identificou sobrescrita permitida na camada de armazenamento, conflitos entre abas e risco de reutilizar origem excluída. Proteger histórico e rascunhos antes de ampliar operações de domínio.
- **Implementação:** `saveDraft` rejeita IDs de versão existentes, preserva metadados e permite criação estrita; gravações derivadas verificam origem ativa na mesma transação. `saveEditableDraft` usa `expectedUpdatedAt` como revisão otimista, avança revisão monotonicamente e não cria revisão artificial por conteúdo igual; conflitos não são mesclados automaticamente. Hook preserva conteúdo em memória, tenta persistir em eventos de ciclo de vida e oferece exportação de emergência local dos dois modos. A exportação não é backup completo, criptografado ou importável automaticamente.
- **Evidência:** 165 testes, build e lint aprovados; MAN-18-A a H aprovados pelo usuário, sem observações, em ambiente isolado planejado. v1.21, IndexedDB v6, schema 4 e criptografia mantidos.
- **Limites:** E05 corrigida, E06 corrigida nos fluxos testados, E12 parcial (recuperação de sessões anteriores pendente). Não garante recuperação após fechamento abrupto ou todas as corridas. E07–E11, diálogos próprios, duplicação, esvaziamento da lixeira e validação ampla permanecem pendentes; definir decisões de cópia e esvaziamento antes de implementar. Sem autorização de deploy.

## DEC-045 — Duplicação de cronogramas com escolha de escopo (complementa DEC-014)

- **Data:** 2026-11-17; opção C aprovada pelo usuário antes da implementação 020. Consolidação 021 autorizada.
- **Decisão:** permitir duplicar somente a versão selecionada (padrão) ou todo o histórico ativo; excluir da cópia versões na lixeira e rascunhos não salvos. Novo cronograma e novas versões com IDs independentes, sufixo `(Cópia)`, datas da programação, conteúdo e snapshots/fragmentos preservados; novas datas de criação conservam a ordem. Original intacto. Limite de dez cronogramas ativos, máximo de dez versões ativas e operação atômica; mudança do histórico ativo após confirmação preparada exige atualizar antes de copiar integralmente.
- **Justificativa:** oferecer flexibilidade sem impor cópia de todo o histórico. Filtros e ordem por data usam a última versão ativa; busca aceita nome, modelo, data ISO/brasileira e acentos normalizados. Home mantém sua ordenação própria.
- **Esclarecimento (DEC-042):** alternar visual/texto livre mantém a sessão; iniciar novo cronograma cria identidade independente mesmo na mesma data. MAN-19-C parcial inicialmente por alternância, não falha de identidade comprovada. Rev2 corrige E13 (largura dos controles) e E14 (clareza e nova criação após autosave), sem mudança do banco ou hook e sem alterar registros anteriores.
- **Evidência:** 175/175 testes, build e lint nas duas execuções; MAN-19-A a I aprovados após rev2, sem observações. Sem mudança de v1.21, IndexedDB v6/schema 4 ou dependências. E07/E08/E13 corrigidas e E14 resolvida no escopo. E09/E10/E11/E12, responsividade ampla e demais etapas seguem pendentes. Não autoriza deploy.

## DEC-046 — Exclusão definitiva individual e esvaziamento seletivo (revisa DEC-016)

- **Data:** 2026-11-17; opção A inicialmente aprovada na 022, ampliação solicitada após MAN-20-A a I e autorizada na 022-rev3. Consolidação 023 autoriza v1.22.
- **Decisão:** somente cronogramas ou versões que já estejam na lixeira podem ser eliminados definitivamente. Um cronograma excluído leva todas as suas versões, incluindo as excluídas individualmente; uma versão individual de cronograma ativo pode ser eliminada sem excluir o pai ou outras versões. Última versão purgada não elimina automaticamente o pai, que continua contando como cronograma ativo. Sem exclusão automática por tempo (DEC-015/023); sem estado de finalização (DEC-043).
- **Modalidades:** todos os cronogramas excluídos; todas as versões excluídas individualmente de cronogramas ativos; toda a lixeira; seleção manual mista. Seleção manual inicial vazia e limpa após atualização ou conclusão. Exclusão individual também disponível; confirmação explícita com quantidade, aviso irreversível e cancelamento. Não contar duas vezes versões dos cronogramas completos.
- **Integridade:** revalidar os alvos, estados e revisão do pai na mesma transação de cronogramas/versões, exigir conjunto completo nos modos coletivos, rejeitar alvos duplicados/sobrepostos/obsoletos; falha reverte toda a operação. Preservar rascunhos editáveis sem associação presumida e bloquear gravações derivadas de origens purgadas. Atualizar atividade do pai após operação individual de versão. Limites 10/10 preservados.
- **Evidência:** 022-rev2 187 testes, build/lint e MAN-20-A a I; rev3 197 testes, build/lint e J a M aprovados, sem observações pendentes. E09/E10/E11 corrigidas no escopo; E12 parcial. IndexedDB v6/schema 4, dependências e criptografia inalterados. Diálogos fora de histórico/lixeira, recuperação de sessões anteriores e regressões amplas pendentes. Sem autorização de deploy.

## DEC-047 — Recuperação independente de rascunhos (opção A)

- **Decisão:** permitir listar rascunhos persistidos de sessões anteriores e recuperar o conteúdo como nova cópia independente, com confirmação explícita. Preservar original, data, dois modos, modo ativo, valores, omissões, fragmentos e snapshot histórico. Não restaurar vínculo histórico antigo por inferência, nem criar versão automaticamente.
- **Motivo:** E12; vínculo de sessão parcialmente em sessionStorage, sem identidade histórica persistente no registro editável. A opção A evita reutilizar identidade anterior ou reinterpretar modelo. Opção B (retomar vínculo persistente) não aprovada nesta etapa.
- **Integridade:** conferir revisão na transação de cópia, usar novo ID e `add`, não alterar cronogramas/versões/modelos; salvar versão explicitamente respeita 10/10. Origem purgada não é recriada. Rascunhos não são eliminados automaticamente, inclusive vazios. Snapshots não resolvidos permanecem preservados com aviso. Não adicionar contador na Home. Se ativação da sessão falhar após cópia, registro permanece disponível.
- **Evidências:** 024-A em leitura, escolha A e 024-B autorizadas; 206/206 testes, build/lint e MAN-21-A a I aprovados sem observações. E15 (diálogo de remoção de trecho) e E16 (acentuação no escopo) também corrigidas. 025 autorizada para consolidar 12 arquivos e encerrar etapa 04 no escopo, v1.22/IndexedDB v6/schema 4/dependências inalterados.
- **Limites:** não equivale a backup externo ou garantia de persistência após fechamento abrupto; legados não resolvidos não são reinterpretados. Backup integrado, segurança, PWA, acessibilidade ampla e compatibilidade permanecem pendentes. Nenhuma autorização de deploy.

## DEC-048 — Backup completo com rascunhos editáveis (opção B)

- **Data:** 2026-11-18; escolha B na 026-A, implementação 026-B/rev2 e consolidação 027-A autorizadas.
- **Decisão:** evoluir o schema de backup de 4 para 5, com `schedules`, `versions`, `customTemplates` e `drafts`; contrato `EditableDraftRecord` compartilhado. Preservar conteúdo dos dois modos, snapshots, omissões, fragmentos, ID, data e revisões; não incluir identidade temporária de `sessionStorage`. Não confundir backup com JSON de emergência.
- **Motivo:** proteger trabalhos em andamento ainda sem versões históricas; recuperação independente DEC-047 não substitui cópia externa.
- **Compatibilidade:** schemas 1–4 normalizam para 5 com coleção vazia de rascunhos; não descartar rascunhos locais na futura importação. Rejeitar rascunhos não vazios em schema legado e versões não suportadas. Admitir data vazia e estados incompletos legítimos; preservar snapshot personalizado legado não resolvido sem reinterpretar. Validar definições modernas e IDs reservados, conservar definições legadas incompletas admitidas sem ativação automática. Não sobrescrever automaticamente, aplicar somente após prévia/decisão e transação com limites revalidados.
- **Impacto:** v1.23; IndexedDB v6, formato 1, envelope 1, algoritmo e dependências inalterados. A validação estrutural não implementa exportação/importação, atomicidade de importação ou segurança integral.
- **Evidência:** 026-B 222/222, lint aprovado, build reprovado por estreitamento de tipos (seis erros); rev2 222/222, build/lint/diff check aprovados, 14 testes novos de backup e dois de banco. Sem nova bateria visual; cinco arquivos de código/testes e seis documentos autorizados na 027-A.

### Planejamento de automação aprovado (18/11/2026)

Reduzir testes manuais repetitivos e permitir inspeção visual por capturas reais. Bloco transversal 027-B–F: Playwright, cenários MAN, regressões visuais, GitHub Actions/relatórios e consolidação, antes de retomar 05.03. Dados fictícios e isolamento obrigatório; referências visuais finais aprovadas pelo usuário na etapa estética. Manter 222 testes existentes, prever axe-core e múltiplos motores, sem confundir automação com validação humana. Nenhuma dependência, workflow, publicação ou acesso a dados reais autorizado automaticamente; cada solicitação exige escopo específico. Ver `CONTEXTO-IA.md` e `docs/TESTES.md`.

## Registro de implementação — 027-B (infraestrutura de automação)

- Base `4592e6a5740bd53796e0fc9caac33be21e6060f7` (027-A confirmada); autorização local da 027-B em 18/11/2026, sem commit/push.
- Auditoria AUT-01–06: executor E2E ausente; isolamento de origem/contexto; tipagem do config; exclusão de artefatos; fontes externas; validação unificada. São lacunas de infraestrutura, não falhas funcionais reproduzidas.
- `@playwright/test` 1.65.1 exato (devDependency); Chromium instalado pelo CLI local; contexto descartável, origem `http://127.0.0.1:5196`, servidor Vite com porta estrita e sem reutilização; 1440×900, pt-BR, America/Belem, um worker, zero retries, headless, service workers bloqueados. Fixture restringe requisições HTTP(S) à origem local, inclusive Google Fonts; não é teste de produção/offline ou barreira de segurança de rede completa.
- `npm test` mantém as oito suítes; `npm run validate` encadeia build, testes Node, lint e E2E com interrupção por falha. Config e testes E2E incluídos no TypeScript real; relatório HTML local, trace e screenshot em falhas, sem vídeo.
- E2E-001 inicialização/Home e ausência de exceções de página durante o cenário; E2E-002 navegação pelas seis páginas; E2E-003 marcadores fictícios em IndexedDB de teste, localStorage e sessionStorage isolados entre contextos. Não comprova persistência completa do banco da aplicação, concorrência, segurança ou regressão visual.
- Alterados: package.json, package-lock.json, .gitignore, eslint.config.js, tsconfig.node.json; criados: playwright.config.ts, tests/e2e/fixtures.ts, tests/e2e/smoke.spec.ts. Documentos: CONTEXTO-IA.md, docs/DECISOES.md, docs/TESTES.md, docs/ARQUITETURA-TECNICA.md, README.md. Sem mudança de src/, v1.23, IndexedDB v6, schema 5, formato/envelope 1, dependências de produção ou CI/deploy.
- Documentar decisões, motivos, alterações, correções, resultados efetivos, limites e próximos passos em cada solicitação, não somente na 027-F. Preservar histórico e distinguir planejado de executado; registrar falhas e revisões quando ocorrerem. Nenhuma autorização automática de escrita ou versionamento.
- Primeira execução 027-B em 18/11/2026: CheckOnly aprovado; 274 arquivos não rastreados preservados, porta 5196 livre; três pacotes instalados em 22 s, lockfile conferido sem mudanças de dependências anteriores. Chrome for Testing e Headless Shell 159.0.8154.6 (Chromium v1255), FFmpeg v1013 instalados. Build Vite 8.3.4 aprovado em 1,23 s (34 módulos; JS 375,18 kB/gzip 106,49 kB; CSS 33,10 kB/gzip 7,56 kB). Node 222/222, zero falhas/cancelados/ignorados/todo, 19563,4966 ms.
- Falha original: ESLint 50 erros de parsing, 0 avisos; raiz TypeScript ambígua entre a raiz do projeto e o backup 027-B contendo eslint.config.js/tsconfig.node.json. ESLint também analisou TS/TSX em backups antigos apesar do .gitignore. E2E não executado por encadeamento fail-fast; documentação não gravada. Não são 50 defeitos funcionais distintos. Avisos LF/CRLF e mojibake na saída do terminal não comprovam corrupção do código. Backups/log originais: backups/solicitacao027B-20261118-161156-432/.
- 027-B-rev2 autorizada: corrigir somente eslint.config.js, adicionar backups/ a globalIgnores e fixar parserOptions.tsconfigRootDir em import.meta.dirname. Preservar regras de lint do código/testes e arquivos históricos; sem reinstalação, exclusão, alteração de src/, commit ou push. Reexecutar validate integralmente antes de atualizar os cinco documentos. A revisão não altera os três E2E ou demais configurações aprovadas.
- Evidência local 027-B-rev2 registrada em 2026-11-18 16:22:17 -03:00; Node v24.18.0, npm 11.16.0, Windows build 26200.
- Comando npm run validate: código 0; build aprovado (803ms), 222/222 Node (19865.6898 ms; zero falhas/cancelados/ignorados/todo), lint aprovado e 3/3 E2E (29.7s). Relatório playwright-report/index.html gerado. Sem nova bateria manual; ambiente Vite de teste, não artefato de produção.
- Backups da revisão (eslint.config.js e cinco documentos) e log: backups/solicitacao027B-rev2-20261118-162031-480/. Backup/log original preservado. Oito arquivos de infraestrutura conferidos; apenas eslint.config.js corrigido nesta revisão. Nenhum dado real utilizado. Sem reinstalação, commit ou push.

## Pendências abertas

1. Revalidar limites 10/10 ao integrar backup; MAN-17-F, MAN-20-F e MAN-21-I aprovados no escopo.
2. Revalidar Home após futuras alterações; MAN-20-H e MAN-21-I aprovados no escopo.
3. Revalidar histórico DEC-039, lixeira DEC-046 e recuperação DEC-047 após integração de backup; MAN-18/19/20/21 aprovados no escopo. Cobertura definida pela DEC-048; integrar sem apagar rascunhos locais.
4. Validar diálogos de futuras operações de backup e resolução explícita de conflitos; MAN-20-G/M e MAN-21-F aprovados no escopo, acessibilidade ampla pendente.
5. Revalidar codificação e renderização entre navegadores; MAN-21-G aprovado no escopo, sem corrupção identificada na inspeção 024-A.
6. Integrar exportação e importação do schema 5, validação de invariantes, conflitos e atomicidade; executar testes integrados e benchmark antes de liberar o backup criptografado.
   Antes de 05.03, implementar a automação transversal 027-B–F mediante autorizações específicas.
7. Validar PWA/offline, acessibilidade, responsividade e compatibilidade em navegadores.
8. Definir a licença do código antes de qualquer eventual mudança do repositório para público.
9. Obter autorização específica antes de conectar o repositório ao Cloudflare Pages, configurar deploy ou publicar.
## Como alterar uma decisão

Adicionar uma entrada com:
- ID da decisão original;
- nova versão ou decisão;
- motivo;
- impacto em requisitos, dados, segurança e testes;
- data e aprovação do usuário, quando necessária.

Não apagar o histórico de decisões anteriores.

## Consolidação 027-B

- 027-B-consolidação: autorização específica para revisar e versionar exclusivamente os 13 arquivos da 027-B/rev2, na branch feature/backup-criptografado; main, backups, demais arquivos e dados preservados.
- CheckOnly inicial da consolidação interrompido por `git rev-parse refs/heads/main`: referência local inexistente. Nenhuma escrita, commit ou push ocorreu nessa tentativa. Rev2 do script de consolidação aceita a ausência da referência e verifica a preservação de main local, origin/main local e main remota (presença/ausência e SHA), sem criar branches. A correção é do procedimento de versionamento, não da aplicação ou dos testes.
- Revisão antes do commit: oito arquivos de infraestrutura conferidos contra a implementação autorizada e cinco documentos reconstruídos e comparados com os backups e evidências da rev2. Base 4592e6a; 222/222 Node, 3/3 E2E, build/lint aprovados na rev2. Nenhuma nova execução de testes nesta consolidação; relatório local preservado. Não confundir com validação de produção, concorrência integral, backup integrado, regressão visual ou acessibilidade.
- Este registro destina-se ao commit de consolidação; push e SHA remoto devem ser confirmados pelo log posterior, não presumidos antes de executar. Sem CI, deploy, alteração de src/, requisitos v1.23 ou início da 027-C. Após confirmação remota, próximo passo: planejamento somente leitura da 027-C, com autorização específica para sua implementação.

## 027-C1 — Integridade, autosave e concorrência

- 027-B confirmada diretamente no GitHub em 18/11/2026: 58a1fc1bb463e691976703191e155cc0d1b7e3e6, pai 4592e6a, 16:38:49 em Belém, 13 arquivos, +346/-17; push exclusivo da branch de trabalho. Main local ausente e remota preservada segundo log; 274 não rastreados e relatório anterior preservados. Nenhuma reexecução na consolidação. A confirmação remota anterior pendente fica resolvida.
- Planejamento 027-C autorizado em leitura; matriz MAN-18 A–H (E2E-004–011), MAN-19 A–I (012–020), MAN-20 A–M (021–033), MAN-21 A–I (034–042). C1–C4 separados; MAN-17 complementar e rastreado por sobreposição, sem declaração de equivalência integral. IDs das etapas seguintes são planejamento, não execução.
- 027-C1 autorizada para três novos arquivos: tests/e2e/helpers/app.ts, tests/e2e/helpers/storage.ts e tests/e2e/drafts.spec.ts; cinco documentos atualizados após validação. Sem src/, configuração, dependências, esquema, especificação v1.23, CI/deploy, staging, commit ou push. Base 58a1fc1; C2 não iniciada.
- 027-C1-rev2: a primeira tentativa de CheckOnly falhou antes de qualquer execução, com InvalidVariableReferenceWithDrive na linha 710 do PowerShell ($validatedAt seguido de dois-pontos em here-string expansível). Corrigida apenas a delimitação da variável (${validatedAt}); os três arquivos TypeScript e o escopo autorizado permanecem intactos. A falha é do script, não da aplicação, e não produziu novos resultados de teste.
- Execução 027-C1-rev2: CheckOnly e criação dos três arquivos aprovados; 274 não rastreados anteriores preservados; backup/log backups/solicitacao027C1-20261118-165706-710/. Build 1,75 s (34 módulos; JS 375,18 kB/gzip 106,49; CSS 33,10 kB/gzip 7,56), Node 222/222 em 25368.7381 ms, lint aprovado; Playwright 3/11, oito falhas novas E2E-004–011, 5,4 min. Os 225 testes anteriores permaneceram aprovados. Nenhuma documentação gravada nessa tentativa, nenhum commit/push. E2E-004/005/006/007/008/010: seletor exato do campo de texto não encontrado; E2E-011: seletor exato do trecho não encontrado; E2E-009: timeout e erro secundário de limpeza após fechamento da página. Não são oito defeitos funcionais confirmados. Aviso NO_COLOR/FORCE_COLOR não bloqueante.
- 027-C1-rev3 autorizada: corrigir exclusivamente helpers/app.ts e drafts.spec.ts, preservar helpers/storage.ts byte a byte e todas as verificações funcionais. Campo de texto livre localizado pelo placeholder exato já existente; trecho literal por role textbox e nome acessível. Reprodução isolada em Chromium com HTML mínimo equivalente confirmou que getByLabel exato pode falhar com textarea preenchido, enquanto os seletores revisados localizaram o campo. Não é execução do Cronossom. Limpeza da instrumentação não deve mascarar a falha primária; no caminho normal, restauração e hits > 0 continuam obrigatórios. Sem alteração dos timeouts ou retries, sem mudança de src/ ou dependências. Backups dos três arquivos e cinco documentos; cópia e conferência de hashes do relatório, traces, screenshots e contextos de erro da rev2 antes de reexecutar validate. Log da rev2 copiado e preservado. Nenhuma nova falha funcional atribuída sem evidência.
- Resultado rev3: CheckOnly aprovado, 43 arquivos do relatório e 26 de test-results preservados e conferidos; app.ts e drafts.spec.ts atualizados; build 1,18 s (34 módulos, JS 375,18 kB/gzip 106,49 kB; CSS 33,10 kB/gzip 7,56 kB), Node 222/222 (28714,5686 ms), lint reprovado por no-unsafe-finally (drafts.spec.ts:193:25), um erro, zero avisos. E2E não executado, documentos intactos. Backups/log: backups/solicitacao027C1-rev3-20261118-170942-629/. Falha do código de teste, não da aplicação; seletores não validados no Cronossom nessa tentativa.
- 027-C1-rev4 autorizada: somente tratamento de exceções do E2E-009 em drafts.spec.ts. O erro de restauração é capturado no finally e propagado depois dele no caminho normal; falha primária permanece, restauração e hits > 0 continuam obrigatórios. Sem suprimir regras ESLint, sem mudar seletores, helpers, timeouts, retries ou asserções. Lint isolado, oito E2E direcionados e, somente após aprovação, validate completo. Relatórios anteriores e direcionados copiados e conferidos por hash; logs rev2/rev3 preservados.
- Resultado rev4: CheckOnly aprovado; relatório anterior (43 arquivos) e test-results (26 arquivos) preservados e conferidos. Lint isolado aprovado; E2E direcionados 7/8 aprovados em 3,7 min: 004 (21,0 s), 005 (17,7 s), 006 (22,3 s), 007 (17,7 s), 008 (15,7 s), 009 (12,7 s), 010 (11,7 s). E2E-011 timeout 90 s em selectOption no getByLabel exato de Escolha explicitamente (drafts.spec.ts:253), antes de confirmar a conversão. Não comprova defeito funcional; verificações posteriores ainda não executadas. Validate integral e documentação não executados nessa tentativa; nenhum commit/push. Backups/log: backups/solicitacao027C1-rev4-20261118-175457-193/.
- 027-C1-rev5 autorizada: somente seletor de resolução do conflito E2E-011 em drafts.spec.ts. Restringe ao fieldset com legend Regência (role group) e combobox com nome Escolha explicitamente; exige unicidade, seleciona converted e verifica seu valor. Os outros testes e helpers permanecem byte a byte preservados, sem mudar asserções existentes, timeouts, retries ou código de produção. Lint isolado, somente E2E-011 por --grep E2E-011, e validate completo condicionado à aprovação. Relatório, trace, captura e contexto de falha rev4 e logs anteriores preservados por cópia verificada; relatório direcionado preservado antes do validate. A reprodução em formulário equivalente mencionada na auditoria não substitui a execução real.
- AUT-07–14: navegação por estado React; identidade por sessionStorage; autosave assíncrono; diálogos; limites; download Blob; recuperação por revisão; seletores repetidos. São requisitos da automação, não falhas funcionais reproduzidas.
- Dados fictícios criados pela interface, observação somente leitura do IndexedDB v6 real no contexto descartável (schedules, versions, customTemplates, drafts). Não foi necessário inserir registros diretamente no banco nesta C1. Mesma origem 127.0.0.1:5196 e fixture de rede da 027-B. Duas abas do mesmo contexto somente quando intencional; identidade de sessão copiada entre essas abas para conflito, não reutilizada entre testes. Sem espera fixa ou retries adicionais; timeouts locais de 60/90 s para cenários compostos.
- Falha de escrita: instrumentação temporária da operação put na store drafts, somente na página e ID alvo; aborta transação IndexedDB real depois de enfileirar put, comprova que houve interceptação e restaura a função original em finally se a página estiver aberta; uma falha secundária de limpeza não substitui a falha original. Verifica conteúdo anterior e nova tentativa. Não altera código de produção, não simula falhas do disco/encerramento abrupto.
- Limites: conflitos ordenados deterministicamente, não todas as corridas; troca de abas em headless prova resultado persistido, não prova especificamente evento visibilitychange/pagehide. E2E-009 recupera a escrita com nova edição e valida salvamento, não garante recuperação sem nova alteração. Testes de migração real, encerramento completo do navegador, CI, visual, acessibilidade ampla, demais motores, segurança e backup integrado pendentes. Exportação de emergência não é backup completo nem importável. Relatório anterior copiado antes da validação, sem exclusão dos backups anteriores.
- Execução local da 027-C1-rev5 em 2026-11-18 18:11:42 -03:00: lint isolado aprovado; E2E-011 direcionado aprovado (38.6s), relatório e artefatos direcionados preservados; npm run validate, código 0; build aprovado (1.51s), Node 222/222 (18695.6135 ms; zero falhas/cancelados/ignorados/todo), lint aprovado, E2E 11/11 (2.7m). Relatório playwright-report/index.html; backups e log em backups/solicitacao027C1-rev5-20261118-180626-117/. Evidência obtida no ambiente local, não em produção. Nenhum teste novo contado antes da execução.

| MAN | E2E | Verificação executada no escopo | Limite |
| --- | --- | --- | --- |
| 18-A | 004 | Três versões, edição da primeira, IDs e originais intactos | Texto livre sintético |
| 18-B | 005 | Mesma sessão em duas abas, revisão vencedora e conflito, versão bloqueada | Ordem controlada |
| 18-C | 006 | Download JSON da edição obsoleta, recarga com valor vencedor | Texto livre; arquivo de emergência, não backup |
| 18-D | 007 | Excluir versão em outra aba, bloqueio, restaurar, nova versão independente | Ordem controlada |
| 18-E | 008 | Purgar cronograma em outra aba, data diferente, bloqueio e JSON | Ordem controlada |
| 18-F | 009 | Aborto transacional, aviso, dois modos no JSON, nova edição e salvamento | Falha injetada, não falha física |
| 18-G | 010 | Trocar aba, aguardar persistência, recarregar, sem versão automática | Parcial: gatilho de visibilidade não comprovado |
| 18-H | 011 | Sábado/domingo, retorno, texto livre, conflito de conversão, original e visual, fragmentos, snapshot, salvamento idêntico, data nova | Fluxo representativo, não toda combinação |

- Próximo passo: revisar resultados e autorizar consolidação de C1; depois planejamento/implementação C2. Nenhuma nova autorização automática.

## Consolidação 027-C1

- 027-C1-consolidação autorizada para exatamente oito arquivos (três novos testes/helpers e cinco documentos), na branch feature/backup-criptografado, base 58a1fc1bb463e691976703191e155cc0d1b7e3e6. Nenhuma alteração em src/, dependências, configuração, especificação v1.23, IndexedDB v6 ou schema 5.
- Conferência de conteúdo dos três arquivos contra o payload da rev5 e reconstrução dos cinco documentos a partir dos backups-base e evidências efetivas: E2E-011 isolado 1/1 (38,6 s), validate integral código 0, build 1,51 s, 222/222 Node (18695.6135 ms), lint e 11/11 E2E (2,7 min). Nenhuma reexecução de testes na consolidação. Logs, traces, capturas e relatórios anteriores preservados; nenhum dado real utilizado.
- Preservar presença/ausência e SHA das referências main local, origin/main local e main remota; não criar referências nem realizar merge, force-push ou deploy. Commit e push somente dos oito arquivos autorizados. Este registro antecede o commit; confirmar SHA e ponta remota pelo log posterior, sem presumir sucesso.
- Após confirmação remota, próximo passo: planejamento/revisão de C2 em leitura, com autorização específica antes da implementação. C2 não iniciada nesta consolidação. Limitações de MAN-18 permanecem as declaradas na matriz; não é certificação de segurança, cobertura visual, compatibilidade ou backup integrado.

## 027-C2 — Histórico e duplicação

- 027-C1 consolidada e confirmada diretamente no GitHub: 6e2efe13ce67e1df3a2ba5ae210d713b53cd038c, pai 58a1fc1bb463e691976703191e155cc0d1b7e3e6, 18/11/2026 18:20:57 Belém; oito arquivos, +699/-9; main remota 14c64b474c6c02b1a83f3926dfcfb634c3a1be95 preservada. Log backups/solicitacao027C1-consolidacao-20261118-182038-507/execucao.log. Sem reexecução de testes. O registro anterior de confirmação pendente está resolvido.
- 027-C2 planejada em leitura e autorizada para dois arquivos novos, tests/e2e/helpers/history.ts e tests/e2e/history.spec.ts, e cinco documentos. Preserva os 233 testes anteriores, helpers e fixtures, src/, configuração, dependências, IndexedDB v6, schema 5, v1.23, DEC-012/013/014/037/038/039/042/045. Sem staging, commit, push, CI, deploy ou início da C3.
- Preparação de dados pela interface, sem semear diretamente IndexedDB; leitura das quatro coleções para comparar IDs, conteúdo, snapshots, fragmentos, omissões, revisões e registros originais. Contextos descartáveis; duas páginas no mesmo contexto para concorrência; origem 127.0.0.1:5196, Chromium headless, rede externa bloqueada, um worker e zero retries. Sem dados reais.
- Helper de histórico separado preserva app.ts/storage.ts; seleção por cartão, nome/modelo/quantidade, controles semânticos, escopo do diálogo e opção por prefixo do nome acessível. Esperar evidência do autosave e carregamento, sem sleeps. Timeout por cenário: 120 s (012–017), 300 s (018), 90 s (019–020); configuração global inalterada.
- 027-C2 inicial (18/11/2026, backup backups/solicitacao027C2-20261118-183548-999/execucao.log): CheckOnly aprovado, dois arquivos criados, relatório C1 preservado; lint reprovado com 2 erros e 0 avisos por @typescript-eslint/no-unused-vars (helpers/history.ts:5:38 readDatabase; history.spec.ts:5:155 expectOriginalPreserved). E2E, validate e atualização documental não executados. Rev2 autorizada exclusivamente para remover esses dois imports; funções e nove cenários preservados, inclusive expectOriginalPreserved utilizado internamente por expectCopy. Regras ESLint, timeouts, helpers C1 e escopo inalterados.
- Sequência: lint isolado, nove E2E direcionados, preservar relatório direcionado, validate integral, só então atualizar documentos. CheckOnly sem gravação; backups e hashes conferidos antes da escrita; falha interrompe sem reset/descarte/retry automático. Avisos LF/CRLF não equivalem a erro de diff.
- Execução local 027-C2-rev2 em 2026-11-18 18:54:19 -03:00: lint isolado aprovado; 9/9 E2E direcionados (3.5m); npm run validate código 0; build (1.09s), 222/222 Node (24944.4967 ms; zero falhas/cancelados/ignorados/todo), lint aprovado e 20/20 E2E (7.2m); total 242/242, relatório HTML presente. Log: C:\Projetos\gerador-cronogramas-sonoplastia\backups\solicitacao027C2-rev2-20261118-184109-418\execucao.log. Os oito MAN-18 e três smoke permanecem aprovados. Nenhuma mudança de produção ou dependência.

| MAN | E2E | Verificação no escopo | Limite |
| --- | --- | --- | --- |
| 19-A | 012 | Ordem pela programação, atualização fora de ordem, exclusão da última versão e remanescente | Datas distintas; versão remanescente na mesma data |
| 19-B | 013 | Nome, acentos, modelo, ISO/brasileira, múltiplos termos, vazio, controles 1440/768/390 | Geometria funcional, não aprovação visual |
| 19-C | 014 | Sábado/domingo/texto livre na mesma data, IDs, filtros e busca combinada | Modelos oficiais representativos |
| 19-D | 015 | Versão intermediária, opção padrão, cancelar, novos IDs, origem intacta | Um histórico de três versões |
| 19-E | 016 | Cópia integral em ordem, versão na lixeira e rascunho excluídos da cópia | Quatro versões, três ativas |
| 19-F | 017 | Cópia visual, snapshot, omissão, fragmento, edição independente | Modelo oficial; customizados alterados/excluídos na C4 |
| 19-G | 018 | Conjunto obsoleto em outra aba, dez versões, duas confirmações última vaga, limite e liberação | Concorrência representativa, não todas interleavings |
| 19-H | 019 | Editar versão visual anterior, novo rascunho, salvar terceira versão sem sobrescrita | Mesma data, modelo oficial |
| 19-I | 020 | Alternar os dois modos, nova sessão vazia, mesma data e identidades distintas | Sessão anterior preservada, recuperação explícita na C4 |

- Próximo passo: conferir log e autorizar consolidação C2. C3–C4 e 027-D–F pendentes; MAN-17 complementar. Não equivale a validação integral de acessibilidade, compatibilidade, backup integrado, segurança, desempenho ou deploy.

## Consolidação 027-C2

- 027-C2-consolidação autorizada para exatamente sete arquivos (dois novos testes/helpers e cinco documentos), na branch feature/backup-criptografado, base 6e2efe13ce67e1df3a2ba5ae210d713b53cd038c. Nenhuma alteração em src/, configurações, dependências, v1.23, IndexedDB v6 ou schema 5.
- Conferência dos dois arquivos contra o payload rev2 e reconstrução dos cinco documentos a partir dos backups-base e evidências: falha de lint inicial por dois imports não utilizados; rev2 lint aprovado, 9/9 E2E direcionados (3,5 min); validate integral código 0, build 1,09 s, 222/222 Node (24944.4967 ms), lint e 20/20 E2E (7,2 min), total 242/242. Nenhum teste reexecutado na consolidação. Logs, traces C1, relatórios anteriores e direcionado preservados. Nenhum dado real utilizado.
- Preservar presença/ausência e SHA das referências main local, origin/main local e main remota; sem merge, force-push ou deploy. Commit e push exclusivamente dos sete arquivos autorizados. Este registro antecede o commit; confirmar SHA e ponta remota pelo log posterior, sem presumir sucesso.
- Após confirmação remota, próximo passo: planejamento/revisão C3 em leitura, com autorização específica. C3 não iniciada. Limites da matriz MAN-19 permanecem: geometria funcional não é aprovação estética; concorrência representativa; Chromium, modelos oficiais e fluxos exercitados. Backup integrado, outros motores, segurança e acessibilidade ampla pendentes.

## 027-C3 — Lixeira, diálogos e Home

- 027-C2 consolidada e confirmada no GitHub: 2fd8b996f8398a4f206a8d374c151aa5c8c11d28, pai 6e2efe13ce67e1df3a2ba5ae210d713b53cd038c, 18/11/2026 19:02:00 Belém; sete arquivos, +658/-8; main remota 14c64b474c6c02b1a83f3926dfcfb634c3a1be95 preservada. Log backups/solicitacao027C2-consolidacao-20261118-190141-523/execucao.log. Sem reexecução de testes. Confirmação pendente anterior resolvida.
- 027-C3 autorizada após inspeção somente leitura do MAN-20-A a M, DEC-035/036/037/038/046 e código consolidado. Dois arquivos novos (tests/e2e/helpers/trash.ts e tests/e2e/trash.spec.ts), cinco documentos. Preservar integralmente 242 testes anteriores, helpers app/storage/history, fixtures, demais arquivos de src/, configuração, dependências, v1.23, IndexedDB v6, schema 5. Rev3 autoriza somente src/OperationDialog.tsx e src/SchedulesPage.tsx; total nove arquivos no escopo final. Nenhum staging/commit/push/deploy ou início C4.
- Criação, exclusão e restauração somente pela interface, dados fictícios, contexto descartável por teste, origem 127.0.0.1:5196, Chromium headless, rede externa bloqueada, um worker, zero retries. IndexedDB apenas observado em transação readonly. Concorrência entre páginas do mesmo contexto com ordem controlada. Comparação das quatro coleções; alterações legítimas de updatedAt/deletedAt distinguidas de conteúdo e identidade; registros não relacionados preservados.
- Helper separado: cartões e diálogos delimitados; linhas de versões identificadas pela ordem histórica comprovada no banco, data, horário e contagem (interface não expõe ID), não pelo horário isolado. Navegação móvel própria, controles semânticos, geometria e foco. Sem sleeps ou alterações nos helpers anteriores. Timeouts 90 s (021), 120 s (022–025,027,029–030), 300 s (026), 150 s (028), 240 s (031), 180 s (032–033).
- C3 inicial: TypeScript e lint aprovados, 12/13 E2E em 8,1 min; E2E-027 falhou no foco do h1 após remoção do acionador, linha 224. E2E-028 passou com fallback sintético (foco nativo não observado). Log backups/solicitacao027C3-20261118-191733-943/execucao.log; trace, screenshot e contexto preservados.
- C3-rev2 diagnóstica: TypeScript/lint aprovados; E2E-027 isolado falhou novamente (21,9 s), linha 277. 35 eventos coletados; eventos 28/30/32/34/35 demonstram diálogo removido, foco no botão conectado, blur para BODY, remoção do botão, BODY ainda ativo. Documento visível e focado. O script interrompeu na validação do array JSON (Sequencia diagnostica incompleta), apesar da coleta completa; causa do parser não confirmada. Log backups/solicitacao027C3-rev2-20261118-194154-510/execucao.log; dois conjuntos de traces/screenshots/relatórios preservados. Rev3 extrai JSON existente pelo Node, sem repetir diagnóstico.
- C3-rev3: política opcional focusAfterSuccess em OperationDialog, aplicada somente à exclusão recuperável de cronograma em SchedulesPage. Após onConfirm bem-sucedido, foco no h1 estável ao fechar; cancelamento/Escape e demais fluxos preservam comportamento anterior; sem temporizadores. Teste original restaurado integralmente (inclusive asserção de foco), helper intacto. Nenhuma alteração de domínio/armazenamento, configuração ou dependências.
- CheckOnly verifica base, escopo, dependências, porta, âncoras, logs, relatórios, dois traces C3 e JSON diagnóstico sem escrever. Backup antes da escrita; análise TypeScript e lint, E2E-027 isolado, 13 E2E direcionados, validate integral, preservação dos relatórios de cada etapa, só então documentação. Falha interrompe sem descarte ou retry automático.
- Execução local em 2026-11-18 20:16:13 -03:00: lint isolado aprovado; E2E-027 isolado 1/1 (29.9s); 13/13 E2E direcionados (7.6m); npm run validate código 0; build (996ms), 222/222 Node (22070.1764 ms; zero falhas/cancelados/ignorados/todo), lint aprovado e 33/33 E2E (13.2m); total 255/255, relatório HTML presente. Log: C:\Projetos\gerador-cronogramas-sonoplastia\backups\solicitacao027C3-rev3-20261118-195202-212\execucao.log. Os oito MAN-18, nove MAN-19 e três smoke permanecem aprovados. Somente dois componentes de produção autorizados; nenhuma outra mudança de produção ou dependência. E2E-028 (direcionado): fallback sintetico (listener somente); (integral): foco nativo não observado; atualização por evento sintético (listener somente). JSON: C:\Projetos\gerador-cronogramas-sonoplastia\backups\solicitacao027C3-rev3-20261118-195202-212\E2E-027-focus-diagnostic.json.

| MAN | E2E | Verificação no escopo | Limite |
| --- | --- | --- | --- |
| 20-A | 021 | Cancelamento, exclusão recuperável, restauração com IDs e versões | Dois registros históricos |
| 20-B | 022 | Exclusão/restauração intermediária, restauração do pai não restaura versão individual | Três versões |
| 20-C | 023 | Purga individual de cronograma, aviso, outro excluído restaurável | Dados fictícios |
| 20-D | 024 | Opção cronogramas completos, contagem e versões individuais preservadas | Conjunto representativo |
| 20-E | 025 | Restauração concorrente invalida confirmação coletiva, nova tentativa válida | Ordem controlada |
| 20-F | 026 | Limites 10/10, bloqueio de criação/restauração, liberação de vagas | Sem benchmark |
| 20-G | 027 | Foco inicial, Tab/Shift+Tab, Escape, cancelamento, foco após remoção, geometria 1440/768/390 | Não auditoria de acessibilidade |
| 20-H | 028 | Quatro cronogramas, três distintos, contador, atividade e atualização por foco | Evento sintético se foco nativo não observado; não prova todos os eventos de ciclo de vida |
| 20-I | 029 | Purga coletiva, rascunho preservado, bloqueio mesma/outra data, JSON emergência | Não backup completo |
| 20-J | 030 | Purga individual e última versão, pai ativo, filtro vazio, Home e origem bloqueada | Não recuperação de sessão anterior |
| 20-K | 031 | Contagem quatro modos, cancelamento, purga individual coletiva e tudo | Manual aprofundado em 032 |
| 20-L | 032 | Seleção mista, duas versões de mesmo pai, limpeza por atualização/conclusão | Ordem histórica observada |
| 20-M | 033 | Seleção mista obsoleta, conjunto coletivo ampliado, Escape, viewport estreito | Rejeição integral; falha injetada permanece na suíte Node |

- Próximo passo: conferir log e autorizar consolidação C3. C4 e 027-D–F pendentes; MAN-17 complementar. Não equivale a aprovação visual, acessibilidade integral, outros motores, backup integrado, segurança, desempenho ou deploy.

## Consolidação 027-C3

- 027-C3-consolidação autorizada para exatamente nove arquivos: src/OperationDialog.tsx e src/SchedulesPage.tsx (correção focal autorizada na rev3), tests/e2e/helpers/trash.ts e tests/e2e/trash.spec.ts, cinco documentos. Base 2fd8b996f8398a4f206a8d374c151aa5c8c11d28, branch feature/backup-criptografado. Demais arquivos de produção, configuração, dependências, v1.23, IndexedDB v6 e schema 5 preservados.
- Reconstrução dos documentos desde o backup-base; conferência dos dois componentes pelas cinco âncoras da rev3 e dos testes por SHA-256. C3 inicial 12/13 E2E (8,1 min); rev2 reproduziu a falha de foco, 35 eventos coletados e verificação do array interrompida; rev3 recuperou JSON pelo Node, corrigiu a corrida e restaurou o teste original. E2E-027 aprovado em três execuções: 18,4 s isolado, 10,6 s direcionado, 11,3 s integral. Lint e TypeScript aprovados; 1/1 isolado (29,9 s), 13/13 direcionados (7,6 min), validate código 0, build 996 ms, 222/222 Node (22070.1764 ms) e 33/33 E2E (13,2 min), total 255/255. Nenhum teste reexecutado na consolidação.
- Evidências preservadas: backups C3 inicial, rev2 e rev3; dois traces de falha, screenshots, contextos, JSON diagnóstico, trace isolado aprovado, relatórios e logs. E2E-028 usou fallback sintético em ambas as execuções da rev3; comprova listener, não foco nativo entre janelas. Mantidos limites de cobertura visual, concorrência, acessibilidade, outros motores e backup integrado.
- Preservar SHA e presença/ausência de main local, origin/main e main remota; sem merge, force-push ou deploy. Commit e push exclusivos dos nove arquivos. Este registro antecede o commit; confirmar SHA e ponta remota pelo log posterior. Próximo passo após confirmação: planejamento/revisão C4 somente leitura com autorização específica. C4 não iniciada.

## 027-C4 — Recuperação independente e regressões

- 027-C3 consolidada e confirmada no GitHub: 290cd4c5e1f0aa70de58e25f3b11cf211027c87e, pai 2fd8b996f8398a4f206a8d374c151aa5c8c11d28, árvore 14e338c52c43a994c45a2235b707361a0b87df41, 18/11/2026 20:26:12 Belém; nove arquivos, +748/-11, mensagem test: automatizar MAN-20 e corrigir recuperacao de foco. Main remota e origin/main local em 14c64b474c6c02b1a83f3926dfcfb634c3a1be95, main local ausente; 274 não rastreados preservados por SHA-256. Log backups/solicitacao027C3-consolidacao-20261118-202549-858/execucao.log. Sem reexecução de testes; confirmação pendente anterior resolvida. Quebra de linha final em SchedulesPage.tsx sem alteração funcional adicional. 255/255 comprovados na rev3; 35 eventos diagnósticos e correção de foco preservados.
- 027-C4 autorizada após inspeção somente leitura da DEC-047, MAN-21-A a I, DraftRecovery, App, TemplatesPage, armazenamento, autosave e quatro helpers. Dois arquivos novos (tests/e2e/helpers/recovery.ts e tests/e2e/recovery.spec.ts), cinco documentos. Preservar 255 testes anteriores, src/ integralmente, configuração, dependências, v1.23, IndexedDB v6, schema 5. Nenhum staging/commit/push/deploy ou início 027-D.
- DEC-047: recuperar sempre como cópia independente; revisão revalidada na transação, novo ID, sem criar histórico automaticamente, sem reativar origem purgada, dois modos e snapshot preservados. A comparação exige uma nova cópia e igualdade integral dos registros anteriores; conferir date/templateId/activeMode/contents e novo ID, verificar salvamento explícito sujeito a 10/10. Dados preparados pela interface, IndexedDB apenas readonly, nenhum perfil real. Lista por revisão e desempate por ID, metadados e contagem conferidos antes de selecionar cartão. Não inferir ID pelo horário visual isolado.
- E2E-034 usa contexto persistente temporário dedicado, criado por mkdtemp e fechado/reaberto normalmente no mesmo diretório; página nova, restrição de rede explicitamente aplicada antes da navegação, origem 127.0.0.1:5196, service workers bloqueados, locale pt-BR, timezone America/Belem, limpeza restrita ao perfil criado após fechamento; não comprova encerramento abrupto. Demais testes usam contexto descartável padrão; um worker, zero retries. Não usar perfil real nem backup externo.
- E2E-039 mantém foco inicial, teclado, Escape, cancelamento, confirmação, destino estável após remoção do último trecho e preservação histórica; nenhuma alteração em OperationDialog ou SchedulesPage. E2E-040 verifica texto Unicode literal, LF observado no textarea, prévia, histórico, recuperação e JSON emergência; não certifica bytes CRLF nem todos os navegadores. Modelos legados não resolvidos e rollback de recuperação permanecem na suíte Node; não preparar registros artificiais na UI. Concorrência representativa, não todas as interleavings.
- C4 inicial: CheckOnly, TypeScript e lint aprovados; E2E-034 isolado 1/1 (25,5 s; total 38,1 s), direcionados 8/9 (4,8 min); E2E-035 falhou na linha 92 porque o bloco omitido usa strong, não heading/h3 (App.tsx 869–880). A sequência foi interrompida antes de validate e documentos. Trace, screenshot, contexto e relatório preservados em backups/solicitacao027C4-20261118-204444-492/; E2E-034 reabertura normal comprovada também na bateria direcionada (23,1 s). E2E-039 aprovado, sem novo defeito de foco observado.
- C4-rev2 autorizada exclusivamente para corrigir o seletor de E2E-035: .editor-block-removed com texto exato Momentos Prévios 2; exigir unicidade, aviso de omissão e botão Restaurar visível. Nenhuma asserção enfraquecida, nenhuma mudança no helper ou outros oito cenários, nenhum src/ alterado. Os arquivos iniciais foram conferidos por SHA-256 e preservados em backup antes da alteração.
- CheckOnly verifica commit, escopo, referências main e branch, dependências, porta, âncoras, hashes, logs, relatórios e traces C1/C2/C3/C4 sem escrever. Backup antes da escrita. Análise TypeScript local (sintaxe, semântica e declarações não utilizadas), lint, E2E-035 isolado com trace, nove direcionados, validate integral; cada etapa exige aprovação anterior e artefatos preservados mesmo em falha. Timeouts 150 s (034), 120 s (035,037,039,040), 180 s (036,038), 240 s (041), 300 s (042).
- Execução local em 2026-11-18 21:28:37 -03:00: análise TypeScript e lint isolado aprovados; E2E-035 isolado 1/1 (45.0s); 9/9 E2E direcionados (4.5m); npm run validate código 0; build (1.09s), 222/222 Node (22070.6112 ms; zero falhas/cancelados/ignorados/todo), lint aprovado e 42/42 E2E (17.8m); total 264/264, relatório HTML presente. Log: C:\Projetos\gerador-cronogramas-sonoplastia\backups\solicitacao027C4-rev2-20261118-210210-666\execucao.log. Os oito MAN-18, nove MAN-19, treze MAN-20 (incluindo E2E-027) e três smoke permanecem aprovados. Nenhuma mudança de produção ou dependência. E2E-028 (integral): foco nativo não observado; atualização por evento sintético (listener somente).

| MAN | E2E | Verificação no escopo | Limite |
| --- | --- | --- | --- |
| 21-A | 034 | Encerramento/reabertura do Chromium no perfil temporário, cópia e original persistidos | Encerramento normal, não crash |
| 21-B | 035 | Dois modos, data, omissões, fragmentos, snapshot oficial, edição independente | Modelo oficial de sábado |
| 21-C | 036 | Criar, alterar, excluir modelo personalizado pela UI; duas recuperações do snapshot original | Legados não resolvidos permanecem no Node |
| 21-D | 037 | Purga da origem, salvamento vinculado bloqueado, recuperação independente e novo histórico | Origem fictícia |
| 21-E | 038 | Revisão obsoleta em duas abas, atualização, duas cópias independentes | Concorrência ordenada |
| 21-F | 039 | Foco, teclado, Escape, cancelar, confirmar remoção do último trecho, histórico intacto | Não auditoria integral de acessibilidade |
| 21-G | 040 | Acentos, símbolos, LF, prévia, histórico e JSON emergência | Chromium, não bytes CRLF/backup |
| 21-H | 041 | Histórico, busca, filtros, duplicação, restauração, purga seletiva e recuperação | Cadeia representativa |
| 21-I | 042 | Limites 10/10, Home, autosave, recuperação sem vaga, bloqueio e novo salvamento após liberar vaga | Não benchmark |

- 39/39 cenários MAN prioritários automatizados no escopo (MAN-18/19/20/21), além dos três smoke; não é cobertura integral de código. MAN-17 complementar. Próximo passo: conferir log e autorizar consolidação C4; 027-D–F e integração de backup a partir de 05.03 pendentes. Não equivale a aprovação visual, acessibilidade integral, outros motores, recuperação abrupta, segurança, desempenho, PWA ou deploy.

## Consolidação 027-C4

- 027-C4-consolidação autorizada para exatamente sete arquivos: tests/e2e/helpers/recovery.ts e tests/e2e/recovery.spec.ts, mais cinco documentos. Base 290cd4c5e1f0aa70de58e25f3b11cf211027c87e, branch feature/backup-criptografado. Src/, quatro helpers anteriores, testes anteriores, configurações, dependências, v1.23, IndexedDB v6 e schema 5 preservados. Correção de foco C3 e 35 eventos diagnósticos preservados.
- Reconstrução dos cinco documentos desde backup-base e do E2E-035 desde versão inicial com única substituição autorizada, conferência SHA-256 dos dois testes. C4 inicial 8/9 (4,8 min); E2E-034 isolado 1/1 (38,1 s), falha E2E-035 por heading inexistente no bloco omitido. Rev2: unicidade, aviso de omissão e botão Restaurar; sem alteração em src/ ou demais cenários. E2E-035 aprovado em três execuções (32,9 s isolado, 22,4 s direcionado, 24,0 s integral); TypeScript e lint aprovados; 1/1 isolado (45,0 s), 9/9 direcionados (4,5 min), validate código 0, build 1,09 s, Node 222/222 (22070.6112 ms), E2E 42/42 (17,8 min), total 264/264. 39/39 cenários MAN prioritários automatizados, além de três smoke; não equivale a cobertura integral. Nenhum teste reexecutado na consolidação.
- Evidências preservadas: backups/solicitacao027C4-20261118-204444-492/ e backups/solicitacao027C4-rev2-20261118-210210-666/, traces isolados aprovados E2E-034 e E2E-035, trace da falha inicial, screenshot, contexto, relatórios HTML e logs. E2E-034 comprovou encerramento normal e reabertura do Chromium em quatro execuções, não falha abrupta. E2E-028 manteve fallback sintético; não comprova foco nativo. Permanecem limites de cobertura visual, acessibilidade, outros motores, backup integrado, segurança e desempenho.
- Preservar main local/origin/main e main remota, 274 não rastreados por caminhos e SHA-256; sem merge, force-push ou deploy. Commit e push exclusivos dos sete arquivos. Este registro antecede o commit; confirmar SHA e ponta remota pelo log posterior. Após confirmação, 027-C encerrada no escopo; 027-D somente com autorização específica, não iniciada. E e F pendentes; depois retomar 05.03.

## Solicitação 027-D1 — Capturas-base e geometria

- 027-C4 consolidada e confirmada no GitHub: 917a7041ed8d5e728d68d223ab7cf61ee67895c7, pai 290cd4c5e1f0aa70de58e25f3b11cf211027c87e, árvore 05f29b8faa6856118146ee4b7bfc7af9fa58e437; 18/11/2026 21:39:47 Belém; sete arquivos, +650/-8; mensagem test: automatizar cenarios MAN-21 de recuperacao e regressoes. Main remota e origin/main preservadas em 14c64b474c6c02b1a83f3926dfcfb634c3a1be95; main local ausente; 274 não rastreados preservados. Log backups/solicitacao027C4-consolidacao-20261118-213918-209/execucao.log. 264/264 validados na rev2, sem reexecução na consolidação. 027-C encerrada no escopo: 39/39 MAN prioritários e três smoke, não cobertura integral. Correção E2E-035 somente seletor e asserções, C3 foco preservado.
- Planejamento 027-D autorizado em leitura: D1 capturas-base e geometria; D2 estados dinâmicos, formulários, diálogos e teclado; D3 auditoria axe-core (versão exata e instalação exigem autorização); D4 matriz multimotor (Firefox/WebKit e configuração complementar exigem autorização); D5 referências aprovadas e regressão por imagens. DEC-030 preservada, sem redesenho. Sem CI, deploy ou integração de backup nesta etapa. Cada subetapa exige autorização própria; 027-E/F pendentes, depois 05.03.
- D1 autorizada para dois arquivos novos (tests/e2e/helpers/visual.ts e tests/e2e/visual.spec.ts) e cinco documentos. Preservar integralmente src/, CSS, fontes, configurações, dependências, cinco helpers e 264 testes; v1.23, IndexedDB v6, schema 5, correção de foco C3. Sem staging, commit, push ou início D2. Chromium headless, fixture local 127.0.0.1:5196, service workers bloqueados, um worker, zero retries, pt-BR, America/Belem, contexto descartável por teste; somente dados fictícios, sem perfil real. IndexedDB consultado readonly, nenhum cronograma, versão ou modelo personalizado criado; editor base com catálogo visual sem modelo selecionado (modo escolhido pela interface).
- Capturas candidatas de viewport e página completa, escala CSS, caret oculto, animações desativadas apenas na captura; relógio Date fixado em 18/11/2026 15:00 Belém, temporizadores reais. Aguardar estado de carregamento, document.fonts.ready e dois frames. Google Fonts bloqueadas pela fixture; fontes efetivamente renderizadas por glifo não inferidas, registrar stacks e status de FontFace. Não alterar fontes nem desbloquear rede. PNG e JSON anexados ao HTML e preservados nos resultados por etapa. Não há comparação de pixels ou baseline definitiva; avaliação estética humana posterior.
- Verificações: h1, elementos/estados-base, limites horizontais do documento e main (tolerância 1 CSS px), navegação desktop acima de 760 e mobile até 760, menu móvel com seis destinos, controles essenciais únicos, visíveis, estado enabled/disabled coerente, retângulo dentro do viewport após rolagem e hit-test no centro para controles habilitados; 760/761/320 px complementares em cada caso mobile (altura 844). Não é prova de todos os controles, teclado integral, sobreposição fora do centro, ampliação real, dispositivo físico ou conformidade WCAG. Abertura de menu móvel não é captura-base. Relatórios geométricos contêm medidas e achados reais; falha interrompe a validação seguinte, mantém evidências e não autoriza correção de produção.
- Achados estáticos da inspeção: sidebar 225 px a 768; breakpoint principal 760; nav inferior fixa, cabeçalho sticky; textos secundários pequenos (8–11 px), contraste preliminar #96a0b0/branco 2,64:1, #7a879b/#f6f8fc 3,43:1, #78869a/branco 3,70:1, #8792a4/branco 3,14:1, azul #1759d1/branco 6,20:1. Não são varredura axe nem validação renderizada. Diálogos/estados preenchidos e acessibilidade aprofundada em D2/D3. Configurações ainda informativas; backup integrado pendente. Sem alegar aprovação de design, WCAG, Safari real, segurança, desempenho, PWA ou deploy.
- D1 inicial: CheckOnly aprovado e dois arquivos criados; análise TypeScript interrompida antes do lint. Segundo o console apresentado em 18/11/2026, visual.ts linha 147: TS2769 (FontFaceSet não iterável/ArrayLike no lib ES2023/DOM) e dois TS2339 (family/status em unknown). O log persistido em backups/solicitacao027D1-20261118-215546-724/execucao.log confirma interrupção genérica do Node; o script inicial não gravava diagnósticos do compilador no log. Nenhuma captura D1, execução de navegador, lint, validate ou atualização dos documentos nessa tentativa. Relatórios C4 anteriores preservados.
- D1-rev2 autorizada exclusivamente para substituir Array.from(document.fonts, ...) por array tipado { family: string; status: FontFaceLoadStatus }[] e document.fonts.forEach, mantendo os mesmos campos JSON. visual.spec.ts, auditor, todas as asserções, fontes e configuração DOM intactos. Backup dos dois arquivos iniciais por SHA-256; demais verificações preservadas. Diagnósticos TypeScript da rev2 registrados no log.
- CheckOnly confere estado Git, 274 não rastreados, hashes, evidências históricas, base C4, falha D1 inicial, dependências, porta, âncoras. Backup dos cinco documentos, dois arquivos iniciais, logs e relatórios anteriores; análise TypeScript, lint, E2E-043 isolado com trace, 18 direcionados, validate integral; aprovação sucessiva. Auditoria independente de PNG (assinatura e dimensões), JSON (IDs, páginas, viewports, medidas, erros, banco), hashes e contagens. Timeout individual 120 s; não alterar configuração global.

| Página-base | 1440×900 | 768×1024 | 390×844 |
| --- | --- | --- | --- |
| Visão geral vazia | 043 | 044 | 045 |
| Criar — catálogo visual sem seleção | 046 | 047 | 048 |
| Meus modelos — oficiais, sem personalizados | 049 | 050 | 051 |
| Meus cronogramas — vazio | 052 | 053 | 054 |
| Lixeira — vazia | 055 | 056 | 057 |
| Configurações e backup — informativa | 058 | 059 | 060 |

- Execução local em 2026-11-18 22:31:24 -03:00: TypeScript e lint isolado aprovados; E2E-043 isolado 1/1 (24.8s); 18/18 E2E direcionados (3.6m); npm run validate código 0; build (1.49s), 222/222 Node (25560.0363 ms; zero falhas/cancelados/ignorados/todo), lint aprovado e 60/60 E2E (19.7m); total 282/282, relatório HTML presente. Log: C:\Projetos\gerador-cronogramas-sonoplastia\backups\solicitacao027D1-rev2-20261118-220340-660\execucao.log. Os 42 E2E anteriores (39 MAN e três smoke), incluindo E2E-027 e E2E-034, permanecem aprovados. Nenhuma mudança de produção ou dependência. E2E-028 (integral): foco nativo não observado; atualização por evento sintético (listener somente).
- Evidências reais: isolado 2 PNG, 1 JSON; direcionado 36 PNG, 18 JSON, 36 medições, 402 controles medidos, overflow horizontal máximo 0 CSS px; integral 36 PNG, 18 JSON, 36 medições, 402 controles medidos, overflow horizontal máximo 0 CSS px. Total integral de bytes PNG 2117190. Zero achados bloqueantes nas verificações geométricas aplicadas, não significa zero defeitos visuais. Stack corpo: Inter, "Segoe UI", Roboto, Arial, sans-serif; stack marca: Anton, sans-serif; FontFace: nenhum FontFace registrado. Relatórios completos e hashes de PNG por cenário registrados em D1-ARTIFACTS no log; imagens candidatas ainda não aprovadas esteticamente. Backups anterior, isolado, direcionado e validado em C:\Projetos\gerador-cronogramas-sonoplastia\backups\solicitacao027D1-rev2-20261118-220340-660.

- Próximo passo: revisar capturas e JSON reais, conferir log e autorizar consolidação D1; D2–D5 e 027-E–F pendentes. E2E-034 não comprova encerramento abrupto; E2E-028 continua com limitação de foco nativo registrada, conforme evidência de execução.

## Consolidação 027-D1 — Auditoria visual

- 027-D1-consolidação autorizada exclusivamente para tests/e2e/helpers/visual.ts, tests/e2e/visual.spec.ts e cinco documentos. Base 917a7041ed8d5e728d68d223ab7cf61ee67895c7, branch feature/backup-criptografado. Preservar src/, configurações, dependências, fontes, cinco helpers anteriores, 39 MAN, três smoke, 222 Node, correção de foco C3, 35 eventos diagnósticos, v1.23, IndexedDB v6, schema 5. Main 14c64b474c6c02b1a83f3926dfcfb634c3a1be95 e 274 não rastreados preservados. Sem reexecução de testes, baselines definitivas, deploy, merge ou force-push.
- D1 inicial falhou antes do lint (TS2769 e dois TS2339 no console, log persistido confirma interrupção genérica do Node). Rev2 substituiu exclusivamente Array.from(document.fonts, ...) por array tipado e forEach; helper 224 linhas, spec 13 linhas idêntico. Documentos reconstruídos a partir do backup-base, testes por SHA-256, logs e artefatos conferidos. TypeScript e lint aprovados; E2E-043 isolado 1/1 em 24,8 s (11,2 s no caso); 18/18 direcionados em 3,6 min; build 1,49 s, Node 222/222 em 25560.0363 ms, E2E 60/60 em 19,7 min; 282/282 no validate. E2E-027 aprovado, E2E-028 fallback sintético, E2E-034 encerramento normal (não abrupto). Artefatos de produção com mesmos nomes e tamanhos relatados que C4. Nenhum teste novo nesta consolidação.
- Evidências: backups/solicitacao027D1-20261118-215546-724/ e backups/solicitacao027D1-rev2-20261118-220340-660/; anterior, isolado (trace E2E-043), direcionado e validado. 74 PNG originais, 37 JSON geométricos, 73 medições e 816 observações de controles nas três baterias (não elementos únicos). Cada bateria de 18 casos: 36 PNG, 18 JSON, 36 medições, 402 observações, overflow 0 e zero ocorrências nas verificações exercitadas. O ZIP cronossom-027D1-capturas.zip apresentado em chat contém 109 arquivos (72 PNG, 37 JSON, incluindo 54 anexos idênticos e .last-run.json); CRC íntegro; SHA-256 d62ee2d8dbef6ea347ad00da7216c25d7c8465df0a01098d39dc52de0649b01b. Manifesto dos 109 arquivos conferido contra o diretório direcionado; 36 imagens originais e 18 relatórios inspecionados em chat. 384 observações habilitadas com hit-test positivo, 18 desabilitadas; não prova alcance por teclado ou todo o conteúdo.
- Parecer da auditoria visual: estrutura coerente com DEC-030; nenhum defeito estrutural bloqueante identificado nos estados-base observados. Os achados abaixo permanecem abertos, sem autorização de correção nesta consolidação; prioridades são recomendações, não certificação de conformidade ou falha funcional. Estados preenchidos e diálogos em D2; axe-core D3; multimotor D4; referência visual D5. A aprovação estética definitiva continua humana.

| ID | Evidência observada | Classificação / encaminhamento |
| --- | --- | --- |
| VIS-001 | Textos auxiliares pequenos e pouco contrastados nas seis páginas; CSS 8–11 px, combinações estáticas 2,64:1, 3,43:1, 3,70:1, 3,14:1; azul principal 6,20:1 sobre branco. | Alta: contraste insuficiente nas combinações estáticas de texto normal, legibilidade aparente nas capturas; confirmar aplicação/exceções com axe e revisão humana D3. Preservar identidade azul; não declarar conformidade WCAG. |
| VIS-002 | Home E2E-043/044: dois indicadores em grade de três colunas, espaço ocioso. | Baixa: recomendação de equilíbrio visual; adaptar grade à quantidade real sem inventar indicador. |
| VIS-003 | Criar E2E-048: seleção de modelo abaixo de modo e recuperação; alturas totais desktop 1809, tablet 1991, mobile 2551 px. | Média: recomendação de hierarquia e densidade; avaliar fluxo preenchido D2 e revisão estética. Não implica controle inacessível. |
| VIS-004 | Meus modelos E2E-049–051: grande espaçamento entre títulos, descrições e ações; diferença dos cartões da criação. | Média: recomendação de consistência/densidade, preservar funções e snapshots. |
| VIS-005 | Lixeira E2E-055–057: radios 13×13 px; pesquisa input 309×17 px no mobile, menu 34×34, novo 39×39, nav 94×52, selecionar modelo 322×39, atualizar histórico 76×42. | Média: medidas internas confirmadas; rótulo/contêiner podem ampliar alvo. Investigar área interativa real e teclado em D2/D3, não declarar violação só pela caixa interna. Painel de purga extenso mesmo vazio é oportunidade estética. |
| VIS-006 | Configurações E2E-058–060: aviso sobre perda de dados pequeno e discreto no fim da página. | Alta: recomendação de destaque e legibilidade; backup permanece não integrado. |
| VIS-007 | Seis PNG completos mobile: barra inferior fixa na altura do viewport inicial, conteúdo segue abaixo. | Limitação técnica observada na captura fullPage, não prova obstrução permanente; controles habilitados alcançáveis após rolagem. Definir política de elementos fixos para D5, sem mascarar problemas funcionais. |
| VIS-008 | 36 medições direcionadas: fontFaces [], stacks Inter/Segoe UI/Roboto/Arial/sans-serif e Anton/sans-serif; Google Fonts bloqueadas pela fixture. | Limitação técnica confirmada: nenhum FontFace registrado, fonte efetiva por glifo ou fonte instalada desconhecida. Não liberar rede nem instalar fontes; referências não definitivas; decidir ambiente controlado D5. |

- Registro anterior ao commit: confirmar SHA e ponta remota pelo log posterior. Após confirmação, D1 consolidada no escopo, D2 somente com autorização específica; D3–D5, 027-E/F, integração 05.03+, PWA, segurança, desempenho, outros motores e acessibilidade integral permanecem pendentes.

## Solicitação 027-D2A — Home e editores

- Confirmação retrospectiva D1: 8516f0d5014fe8a03bc316896436686f200048c0, pai 917a7041ed8d5e728d68d223ab7cf61ee67895c7, árvore 9160f399b21fa63ece55f9bcc5faa2e3ed8fcfc4; 18/11/2026 23:00:31 Belém; sete arquivos +476/-9; test: automatizar capturas base e geometria responsiva. Log backups/solicitacao027D1-consolidacao-20261118-225952-561/execucao.log. Main 14c64b474c6c02b1a83f3926dfcfb634c3a1be95 preservada. 282 testes anteriormente aprovados; manifesto 109 arquivos ZIP conferido; oito achados VIS-001 a VIS-008 mantidos abertos; sem baselines definitivas.
- D2 autorizada em planejamento somente leitura: D2A Home/editor visual/texto livre (061–069); D2B conversão/revisão/modelos (070–078); D2C histórico/duplicação/lixeira (079–087); D2D purga/recuperação/fragmentos (088–096). Cada subetapa requer autorização própria; somente D2A autorizada para implementação. Preservar seis helpers anteriores, 39 MAN, 18 D1, três smoke, 222 Node, v1.23, IndexedDB v6, schema 5, foco C3, 274 não rastreados, src/, CSS, configuração, dependências e fontes. Sem staging, commit, push, deploy, baseline ou D2B.
- D2A inicial (19/11/2026): CheckOnly, TypeScript e lint aprovados; E2E-061 isolado 1/1 (1,6 min), 6 PNG, 1 JSON, trace. Direcionada 6/9 em 14,3 min: E2E-061/062/063/067/068/069 aprovados; E2E-064/065/066 falharam antes do primeiro checkpoint com timeout 180000 ms no selectOption, dynamic-editor.spec.ts:73:64, localizador getByLabel exato do Tipo de apresentação. 18 checkpoints dos seis aprovados, 135 observações, overflow 0; três traces, screenshots e contextos de erro preservados. Sem validate e sem atualização documental na tentativa inicial. Log backups/solicitacao027D2A-20261119-152646-334/execucao.log. Rev2 autorizada exclusivamente para trocar presentation por getByRole('combobox',{name:'Tipo de apresentação',exact:true}); nome acessível do select, não texto agregado das opções. Nenhuma alteração de JSX, helper, timeout, asserção, auditor ou dados. Isolado rev2 E2E-064; E2E-061 inicial permanece como evidência histórica.
- Dois arquivos novos: tests/e2e/helpers/dynamic.ts e tests/e2e/dynamic-editor.spec.ts. Contexto descartável, Chromium, fixture restrita à porta 5196, um worker, zero retries, timeout individual 180 s. Dados fictícios pela UI, IndexedDB somente leitura, preparação desktop e operações nos viewports-alvo. Relógio real, datas de programação explícitas; não congelar Date para evitar empates de atividade. Navegação responsiva via helper existente. Sem modificar dados do perfil real.
- Home: quatro cronogramas independentes, cinco versões (duas no primeiro), três atividades recentes conferidas contra banco; exclusão recuperável, Escape preservando dados e foco, confirmação com foco no h1 (C3), restauração, verificações de preservação dos outros registros. Editor visual: modelo sábado, regência, cantor, hino, vídeo, música, anúncio longo, fragmento Unicode, omissão Momentos Prévios 2 e URL inválida; aviso real, sem pressupor bloqueio de salvamento; nenhum histórico criado. Texto livre: conteúdo multilinha, linha longa e espaços Unicode literais; prévia exata, salvamento de uma versão independente, confirmação e conteúdo persistido exato.
- Três checkpoints por cenário; viewport e fullPage para Home, viewport e região após rolagem para editores (segunda imagem de viewport, não recorte nem fullPage); 54 PNG e nove JSON por bateria direcionada. Capturas candidatas, escala CSS, fontes externas bloqueadas, stack/status FontFace medidos sem inferir fonte efetiva. Geometria: documento/main, breakpoint, controles representativos, estado disabled, dimensões, rótulo associado, alcance por rolagem e hit-test central; sem mascarar overflow. Registro de foco real na exclusão recuperável Home, sem foco artificial. Não é auditoria completa de teclado, WCAG, todos os controles ou dispositivo físico. VIS-001–008 permanecem registrados; VIS-002/003/005 investigados nos estados preenchidos; VIS-007/008 limitações de evidência, sem correções de produção. Revisão humana das capturas posterior.
- CheckOnly: base e referências, escopo limpo, hashes dos arquivos rastreados e 274 não rastreados, evidências históricas C1–D1, 35 eventos C3, manifesto D1 109 arquivos, porta e dependências. Backup dos documentos e artefatos anteriores e por etapa. TypeScript, lint, E2E-064 isolado com trace na rev2, nove direcionados e validate integral mediante aprovação sucessiva; auditor Node confere PNG, dimensões, SHA-256, JSON e checkpoints. Falha interrompe sem descarte e sem modificar produção. Documentos somente após validação integral.

| Grupo | Desktop 1440×900 | Tablet 768×1024 | Mobile 390×844 |
| --- | --- | --- | --- |
| Home preenchida, exclusão, restauração | 061 | 062 | 063 |
| Editor visual preenchido, omissão, URL inválida | 064 | 065 | 066 |
| Texto livre preenchido, prévia, salvamento | 067 | 068 | 069 |

- Execução local em 2026-11-19 16:47:38 -03:00: TypeScript e lint aprovados; E2E-064 isolado 1/1 (1.7m); 9/9 direcionados (6.3m); validate código 0, build (2.29s), 222/222 Node (26463.5195 ms; zero falhas/cancelados/ignorados/todo), lint e 69/69 E2E (35.2m); total 291/291. Log C:\Projetos\gerador-cronogramas-sonoplastia\backups\solicitacao027D2A-rev2-20261119-155812-049\execucao.log. Os 60 E2E anteriores preservados; E2E-028: foco nativo não observado; atualização por evento sintético (listener somente); E2E-034 encerramento normal, não abrupto.
- Evidências reais: isolado 6 PNG, 1 JSON, 3 checkpoints; direcionado 54 PNG, 9 JSON, 27 checkpoints, 300 observações de controles, overflow máximo 0 CSS px; integral 54 PNG, 9 JSON, 27 checkpoints, 300 observações, overflow máximo 0 CSS px. PNG integral D2A 3856403 bytes. Detalhes e hashes em D2A-ARTIFACTS; nenhum achado geométrico bloqueante nos controles exercitados, não significa aprovação estética ou WCAG. Backups anterior, isolado, direcionado e validado em C:\Projetos\gerador-cronogramas-sonoplastia\backups\solicitacao027D2A-rev2-20261119-155812-049.

- Próximo passo: auditar capturas e JSON reais; consolidação D2A somente mediante autorização. D2B não iniciada; D3–D5, 027-E/F e integração 05.03+ pendentes.

## Consolidação 027-D2A — Auditoria visual dinâmica

- 027-D2A-consolidação autorizada exclusivamente para tests/e2e/helpers/dynamic.ts, tests/e2e/dynamic-editor.spec.ts e cinco documentos. Base 8516f0d5014fe8a03bc316896436686f200048c0, branch feature/backup-criptografado. Main 14c64b474c6c02b1a83f3926dfcfb634c3a1be95 preservada; sete helpers, 39 MAN, três smoke, 18 D1, nove D2A, 222 Node, 35 eventos diagnósticos C3, 274 não rastreados, v1.23, IndexedDB v6, schema 5. Sem mudanças de produção, configuração, dependências, fontes, merge, deploy, force-push, reexecução de testes ou baselines definitivas.
- D2A inicial: E2E-061 isolado aprovado (1,6 min); seis direcionados aprovados e três falhas no selectOption (14,3 min), E2E-064/065/066 antes do primeiro checkpoint; timeout 180000 ms, dynamic-editor.spec.ts:73:64. Rev2 corrigiu exclusivamente o localizador presentation: getByLabel exato para getByRole('combobox',{name:'Tipo de apresentação',exact:true}); helper 120 linhas idêntico, spec 112 linhas. Três traces, screenshots, contextos e seis JSONs iniciais preservados. Sem validate ou documentação na tentativa inicial. Backups backups/solicitacao027D2A-20261119-152646-334/ e backups/solicitacao027D2A-rev2-20261119-155812-049/.
- Rev2: TypeScript, lint, E2E-064 isolado 1/1 (1,7 min), direcionado 9/9 (6,3 min), build 2,29 s, Node 222/222 (26463.5195 ms), E2E 69/69 (35,2 min), total 291/291. E2E-027 aprovado em 15,9 s; E2E-028 fallback sintético, E2E-034 encerramento normal. Artefatos de produção com nomes e tamanhos relatados iguais à D1. Nenhum teste reexecutado nesta consolidação.
- Evidências rev2: 114 PNG originais, 19 JSON, 57 checkpoints e 655 observações de controles nas três baterias. Cada bateria de nove casos: 54 PNG, nove JSON, 27 checkpoints, 300 observações, overflow 0 e zero pageErrors. ZIP cronossom-027D2A-capturas.zip auditado em chat, SHA-256 9fc63b130a960570727d087d751acff9071f4eb22d910fe3e3bee3efd8b1a254, CRC íntegro, 127 arquivos (108 PNG, 19 JSON, incluindo 63 anexos idênticos e .last-run.json). Manifesto individual SHA-256 dos 127 arquivos conferido contra direcionado-test-results. 54 PNG originais (3856404 bytes) e nove JSON inspecionados; 300/300 hit-tests positivos em controles habilitados; 12 registros de foco Home, quatro por viewport. Home 4→3→4 ativos, cinco versões preservadas; foco Cancelar, Tab confirmação, Escape acionador, confirmação h1 Meus cronogramas. Não equivale a alcance de todos os controles, teclado integral ou WCAG.
- Parecer: nenhum defeito estrutural bloqueante nos estados observados. Seis achados DYN permanecem abertos; prioridades são recomendações, não autorização de correção. Capturas candidatas em Chromium isolado, dados fictícios, fontes externas bloqueadas; aprovação estética definitiva humana.

| ID | Evidência | Classificação / encaminhamento |
| --- | --- | --- |
| DYN-001 | Editor preenchido 6822/7025/8415 px (desktop/tablet/mobile); omitido 6702/6941/8289; URL inválida 6735/6974/8339. | Alta: usabilidade, VIS-003; avaliar compactação e navegação por seções, sem afirmar controle inacessível. |
| DYN-002 | Mensagens secundárias de blocos omitidos discretas; dependente e botão Restaurar distinguíveis. | Média: recomendação visual, VIS-001; revisar contraste na D3. |
| DYN-003 | Textarea de texto livre com tipografia/borda/acabamento diferentes dos inputs visuais. | Média: recomendação estética, preservar edição, redimensionamento e foco. |
| DYN-004 | Data nativa aparece 11/21/2026 nos três viewports do texto livre apesar de locale pt-BR. | Inconsistência visual observada, persistência correta; investigar Chromium/sistema/aplicação na D4, sem substituir input nativo agora. |
| DYN-005 | Confirmação de versão salva verde no final da página, pode exigir rolagem. | Média: recomendação de percepção de feedback, preservar mensagem persistente. |
| DYN-006 | Viewport inicial repete introdução; região visual-filled centrada em regência não mostra fragmento inteiro no mobile. | Limitação de evidência, não de alcance: JSON comprova textarea alcançado. Aperfeiçoar checkpoints D2B–D2D e política D5. |

| VIS | Acompanhamento na D2A |
| --- | --- |
| VIS-001 | Reforçado em textos auxiliares/omissões; D3. |
| VIS-002 | Dois indicadores em grade de três colunas desktop/tablet também preenchida; revisão estética. |
| VIS-003 | Reforçado pela altura do editor preenchido; DYN-001. |
| VIS-004 | Não reavaliado diretamente; D2B. |
| VIS-005 | 300 hit-tests positivos; regência 320×42 e rótulo 320×64, combo 320×42, fragmento 324×74, textarea 324×278, restaurar 79×39, copiar 148×39, salvar 123×39, abrir histórico 96×30 CSS px mobile; investigar alvos efetivos na D3. |
| VIS-006 | Não reavaliado diretamente. |
| VIS-007 | Capturas de região ajudam; barra fixa fullPage permanece limitação técnica, D5. |
| VIS-008 | Nenhum FontFace registrado nos 27 checkpoints; fonte efetiva desconhecida, D5. |

- Prévia de texto livre: desktop 576/576 px internos visível/conteúdo, tablet 618/662, mobile 618/1094; rolagem vertical intencional, sem overflow horizontal do documento. Mensagem URL inválida legível visualmente, duas linhas mobile; contraste efetivo ainda não auditado. Não encerrar VIS ou DYN automaticamente.
- Registro anterior ao commit: confirmar SHA e ponta remota pelo log posterior. Após confirmação, D2A consolidada no escopo; D2B somente mediante autorização específica. D2C/D2D, D3–D5, 027-E/F, integração 05.03+, PWA, segurança, desempenho, multimotor e acessibilidade integral pendentes.

## Solicitação 027-D2B — Conversão, revisão e modelos

- Solicitação 027-D2B autorizada para acrescer exclusivamente tests/e2e/dynamic-review.spec.ts; atualizar estes cinco documentos somente após validacao integral. Base 07084d9e67ed5d83e395a04b121f1b7e3636535f, branch feature/backup-criptografado. Sem staging, commit, push, merge, alteracao src/, configuracao, fontes, dependencia, helpers existentes ou baselines definitivas. Main 14c64b474c6c02b1a83f3926dfcfb634c3a1be95 preservada.
- Confirmação retrospectiva D2A: commit 07084d9e67ed5d83e395a04b121f1b7e3636535f, pai 8516f0d5014fe8a03bc316896436686f200048c0, arvore 8516787b686bb75b3dceb5720a366d3ab01fbc65, em 2026-11-19 17:22:46 Belem; sete arquivos +500/-8, test: automatizar estados dinamicos da home e dos editores. Log backups/solicitacao027D2A-consolidacao-20261119-171930-673/execucao.log; D2A: 291/291 anteriormente aprovados, 127 hashes ZIP D2A, 109 hashes ZIP D1, 14 achados VIS/DYN abertos; nenhum baseline definitivo.
- D2B historico: a tentativa inicial parou apos backup por expectativa incorreta de untracked (spec ainda nao criado); rev2 criou o spec e interrompeu antes do lint por TS2339 em definition.blocks.map, pois o schema tipa definition como unknown. Rev3 corrigiu por readCustomTemplateDefinition, aprovou TypeScript/lint e E2E-070 isolado; direcionados 070-075 passaram, 076-078 falharam no checkpoint model-form-filled por getByLabel('Descrição') com correspondencia exata apos preencher textarea. Rev4 preserva spec e evidencias das tres tentativas, substitui somente o localizador de medicao por getByRole('textbox',{name:'Descrição',exact:true}); nenhuma assercao funcional, timeout, helper, producao ou auditoria alterados. Isolado rev4 E2E-076 com trace; nove direcionados e validate integral ainda pendentes de execucao.
- D2B: E2E-070 a E2E-078, tres viewports 1440x900/768x1024/390x844, 3 checkpoints por cenario, 54 PNG originais e 9 JSON por bateria. Grupos: conversao (conflito sem escolha, escolha explicita, original historico preservado e editor atualizado); revisao (avisos nao bloqueantes, cancelamento, texto livre sem pendencias, versao historica independente); modelos personalizados (formulario com blocos texto/hino, catalogo, edicao de mesmo ID, confirmacao inline, cancelamento e exclusao segura). Dados sintéticos em contextos descartaveis; real time, origem 127.0.0.1:5196, fixture com rede externa bloqueada, um worker, zero retries. Reutilizados sete helpers; sem mutacao direta do IndexedDB para preparar dados. Foco observado sem simulacao. Nao e certificacao WCAG, de compatibilidade multimotor, da fonte efetiva ou de dispositivos fisicos.
- Evidencias de captura: viewport CSS e regiao apos reveal/scroll do alvo, sem cortar ou retocar imagens; geometria document/main/breakpoint, reachability, hit-test central, estados disabled, tamanho de rotulos e regiao, pageErrors e snapshots de contagem IndexedDB. Capturas candidatas para auditoria humana, sem baselines visuais definitivas. Manter VIS-001 a VIS-008 e DYN-001 a DYN-006 abertos (14 achados); encaminhar dialogos e suas mensagens para D3 e D5, data/localizacao DYN-004 para D4; sem correcoes de producao.
- Preservacao: 222 testes Node, 69 E2E anteriores (3 smoke, 39 MAN, 18 D1, 9 D2A), sete helpers, correcao de foco C3, 35 eventos diagnosticos, 274 arquivos nao rastreados, backups, logs, traces, capturas, JSONs, relatorios, schema backup 5, IndexedDB v6, especificacao v1.23. CheckOnly somente leitura; executar TypeScript, lint, isolado E2E-076 com trace, 9 direcionados e validate integral com interrupcao na primeira falha. Os cinco documentos somente apos aprovar integralmente. D2C nao iniciada.

| Grupo D2B | Desktop | Tablet | Mobile |
| --- | --- | --- | --- |
| Conversao e conflitos | E2E-070 | E2E-071 | E2E-072 |
| Revisao de versoes | E2E-073 | E2E-074 | E2E-075 |
| Modelos personalizados | E2E-076 | E2E-077 | E2E-078 |

- Execucao local em 2026-11-19 19:22:03 -03:00: TypeScript e lint aprovados; E2E-076 isolado 1/1 (1.1m); 9/9 direcionados (3.5m); validate codigo 0, build 1.09s, Node 222/222 (28421.4948 ms), lint, E2E 78/78 (29.4m); total 300/300. Log C:\Projetos\gerador-cronogramas-sonoplastia\backups\solicitacao027D2B-20261119-184153-753\execucao.log. E2E-028: foco nativo nao observado; fallback sintetico de listener. E2E-034 restringe-se a encerramento normal, nao abrupto. Nao foi realizada verificacao estetica humana.
- Evidencias D2B: isolado 6 PNG/1 JSON/3 checkpoints; direcionado 54 PNG/9 JSON/27 checkpoints/102 observacoes, overflow 0 CSS px; integral 54 PNG/9 JSON/27 checkpoints/102 observacoes, overflow 0 CSS px. Os PNG integrais D2B totalizam 3402755 bytes. Relatorios completos e hashes individuais registrados em D2B-ARTIFACTS no log; copias anterior/isolado/direcionado/validado no backup C:\Projetos\gerador-cronogramas-sonoplastia\backups\solicitacao027D2B-20261119-184153-753. Nao criar baselines nem classificar as capturas como aprovacao estetica final.

- Auditoria humana concluida em 19/11/2026; consolidacao D2B autorizada. Consultar o log para SHA do commit e confirmacao da ponta remota. D2C/D2D, D3–D5, 027-E/F e 05.03+ pendentes.

## Consolidação 027-D2B — Auditoria visual, rastreabilidade e pendências

- Auditoria visual D2B realizada em 19/11/2026, ZIP `cronossom-027D2B-capturas.zip` SHA-256 `7623f0e57828d5d898161b0fa067208749f4378dd031c1cc83bafafafba36e8c`, 127 arquivos com hashes SHA-256 individuais, 54 PNG originais e nove relatórios JSON originais, 63 anexos com conteúdo idêntico e `.last-run.json` em `passed`; 27 checkpoints, 102 observações de controles, 99/99 hit-tests positivos dos controles habilitados, três controles intencionalmente desabilitados, zero erros geométricos, zero pageErrors e overflow horizontal máximo 0 px. Os 54 PNG originais totalizam 3.402.755 bytes; nove pares são idênticos entre checkpoints, resultando em 45 imagens distintas. Manifesto e log arquivados no backup da consolidação. Nenhuma baseline definitiva criada.
- Histórico D2B: rev1 interrompida por expectativa de untracked antes de criar o spec; rev2 parou em TS2339 pelo campo `definition` do tipo `unknown`; rev3 passou TypeScript/lint e E2E-070 isolado e aprovou 6/9 direcionados, com três falhas na medição do textarea Descrição; rev4 usou `getByRole('textbox',{name:'Descrição',exact:true})` apenas no seletor geométrico; a rev4 executou **E2E-076 isolado com trace** (corrige menção indevida de E2E-070 no texto dinâmico de validação), aprovou nove direcionados e validate integral com 222 testes Node e 78 E2E, total **300/300**. Não reexecutar testes nesta consolidação.
- Conversão E2E-070–072: conflito sem escolha com confirmação desabilitada; escolha explícita e aplicação preservando o original. Revisão E2E-073–075: advertências, estado pronto e versão salva. Modelos E2E-076–078: formulário, catálogo, edição e confirmação de exclusão inline; três viewports 1440×900, 768×1024, 390×844. Auditoria humana não identificou defeito estrutural bloqueante nas capturas; não equivale a conformidade WCAG, aprovação estética final ou teste multimotor.

| Achado D2B | Evidência | Encaminhamento |
| --- | --- | --- |
| DYN-007 | Conflitos mostram valores JSON bruto (Atual / Reconhecido). | Média: humanizar apresentação preservando semântica; não alterar conversor fora de autorização. |
| DYN-008 | Listas longas de advertências e rótulo repetido na revisão móvel. | Média: linguagem, agrupamento e contraste, revisar em D3. |
| DYN-009 | Botões de ordem ↑/↓ em linhas largas e formulário mobile com aproximadamente 2.601 px. | Baixa/média: compactação e descrição acessível, revisão UX. |
| DYN-010 | Alguns checkpoints após diálogos mostram foco BODY. | Investigar gerenciamento de foco por teclado real na D3; medição não comprova falha por si só. |

| Achado anterior | Estado depois da D2B |
| --- | --- |
| VIS-001 | Aberto: contraste de textos auxiliares; investigar na D3. |
| VIS-002 | Aberto: grade dos indicadores da Home; não encerrado pela D2B. |
| VIS-003 | Aberto: hierarquia/extensão do editor; DYN-001 permanece. |
| VIS-004 | Aberto: cartões de modelos, evidências adicionais em D2B. |
| VIS-005 | Aberto: dimensões/alvos interativos exigem auditoria de acessibilidade D3. |
| VIS-006 | Aberto: aviso de perda de dados não reavaliado diretamente. |
| VIS-007 | Aberto: região e barra fixa, política futura na D5. |
| VIS-008 | Aberto: nenhum FontFace registrado nos checkpoints; fonte efetiva não comprovada. |
| DYN-001 | Aberto: formulário visual extenso, alta prioridade de usabilidade. |
| DYN-002 | Aberto: mensagens de omissão discretas, D3. |
| DYN-003 | Aberto: acabamento do textarea, refinamento estético. |
| DYN-004 | Aberto e reforçado: data ISO no diálogo de revisão; investigar formato nativo/locale na D4. |
| DYN-005 | Aberto: feedback de salvamento distante na página. |
| DYN-006 | Aberto e reforçado: nove pares de PNG idênticos e regiões incompletas; melhorar política na D5. |

- Escopo de consolidação autorizado: seis arquivos (tests/e2e/dynamic-review.spec.ts e cinco documentos), branch feature/backup-criptografado, commit-pai 07084d9e67ed5d83e395a04b121f1b7e3636535f; main 14c64b474c6c02b1a83f3926dfcfb634c3a1be95 intocada. Sete helpers, 39 MAN, 274 untracked históricos e todos os backups, traces, PNGs, JSONs e logs preservados. Não há alteração de produção, src/, CSS, configuração, dependências, fontes, baseline, CI ou testes. Verificar SHA final da consolidação no log e no GitHub após o push restrito.
- Roteiro restante: 027-D2C (histórico/duplicação/lixeira), D2D (purga/recuperação/fragmentos), D3 (acessibilidade), D4 (Firefox/WebKit), D5 (regressão visual), **027-E (GitHub Actions / CI, workflows ainda pendentes)**, 027-F (auditoria transversal), depois 05.03+ (integração de backup criptografado), Cloudflare Pages, PWA/offline, desempenho e segurança final. Nenhuma etapa subsequente foi iniciada por esta consolidação.
