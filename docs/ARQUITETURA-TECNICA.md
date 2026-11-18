# Arquitetura Técnica — Gerador de Cronogramas para Sonoplastia

- **Estado:** implementação inicial em andamento.
- **Especificação funcional de referência:** v1.23, autorizada na 027-A.
- **Stack implementada:** React, Vite e TypeScript.
- **Branch de trabalho:** `feature/backup-criptografado`.
- **Data desta revisão documental:** 2026-11-18 (solicitação 027-A).
- **Direção visual:** clean e funcional, com azul como cor principal e densidade equilibrada.
- **Hospedagem pretendida:** Cloudflare Pages; não configurada nem publicada.

Este documento distingue a implementação existente das decisões arquiteturais e funcionalidades ainda planejadas. A especificação funcional aprovada e o histórico em `docs/DECISOES.md` continuam sendo as referências para requisitos e decisões.

## 1. Estado real da implementação

### 1.1 Implementado na base local

- Aplicação React + Vite + TypeScript com navegação para início, criação, modelos, cronogramas e configurações.
- Modelos oficiais de sábado e domingo, contrato compartilhado `TemplateDefinition`, regras declarativas e formatação para WhatsApp, com testes automatizados.
- Gestão de modelos personalizados e seleção no editor visual; criação, edição, duplicação, exclusão confirmada e organização dos blocos, com snapshots independentes. Validação MAN-15-O a S.
- Validação local de URLs HTTP(S) nos campos previstos.
- Camada IndexedDB com operações para cronogramas, versões, rascunhos editáveis, modelos personalizados e lixeira; as funções de armazenamento possuem testes automatizados.
- Salvamento de rascunho separado do histórico de versões; modos visual e texto livre preservados; edição histórica em novo rascunho. Snapshots de definições visuais independentes em rascunhos e versões.
- Esquema/validador de backup e módulo criptográfico isolado com testes unitários.
- Conversão local de texto livre revisável, preservação de original e fragmentos e revisão explícita antes de registrar nova versão; validação MAN-16-T a Y.
- Histórico com pesquisa brasileira/ISO, normalização de acentos, filtro por última versão ativa, ordenação pela data da programação, atualização manual e duplicação de versão selecionada ou histórico ativo completo; edição/restauração histórica como novo rascunho. MAN-19-A a I aprovados.
- Lixeira com restauração, exclusão definitiva individual/coletiva e quatro modalidades de seleção; diálogos próprios no histórico/lixeira; Home com até três cronogramas distintos e atividade por atualização. MAN-20-A a M aprovados.
- Recuperação explícita de rascunhos persistidos como cópias independentes (DEC-047), sem reconstruir vínculos históricos; diálogo de remoção de trecho e revisão de acentuação. MAN-21-A a I aprovados.
- A suíte atual contém 222 testes definidos. Em 2026-11-18 (026-B/rev2), execução local relatada aprovou 222 testes, build e lint. Etapa 03 consolidada na 017; etapa 04 encerrada na 025 confirmada (39 cenários MAN-18 a MAN-21 aprovados). Schema 5 validado no contrato; integração de backup pendente.

### 1.2 Corrigido e validado manualmente em 2026-10-28

- Sábado e domingo permanecem como cronogramas independentes, mesmo na mesma data.
- Alterar a data e salvar uma nova versão cria outro cronograma independente.
- Sair da criação e iniciar outro cronograma com o mesmo modelo e a mesma data cria um registro independente.
- O autosave não cria versões históricas.

Esses testes confirmam somente os cenários descritos, não toda a experiência de histórico, edição, limites ou lixeira.

### 1.3 Pendências de implementação ou validação

- Revalidar os limites de 10 cronogramas/versões ativas ao integrar backup; MAN-20-F e MAN-21-I aprovados no escopo.
- Revalidar edição histórica e recuperação ao integrar backup; MAN-18/19/20/21 aprovados no escopo.
- Etapa 04 validada no escopo: MAN-18/19/20/21; recuperação independente, diálogos e regressões da 024-B. Etapa 05: auditoria 026-A e contrato schema 5 validados na 026-B/rev2; rascunhos incluídos (DEC-048). Próximo bloco transversal de automação 027-B–F, antes de retomar integração de backup.
- Revalidar codificação/renderização em outros navegadores; MAN-21-G aprovado no escopo.
- Concluir integração de exportação/importação, prévia, resolução de conflitos e aplicação atômica de backups.
- Validar PWA/offline, acessibilidade, responsividade e compatibilidade.
- Não considerar a criptografia isolada como validação de segurança do fluxo completo de backup.

## 2. Stack e ferramentas

| Camada                  | Implementação ou decisão                                                 |
| ----------------------- | ------------------------------------------------------------------------ |
| Interface               | React                                                                    |
| Linguagem               | TypeScript                                                               |
| Desenvolvimento e build | Vite                                                                     |
| Estilização             | CSS em `src/App.css` e `src/index.css`                                   |
| Modelos e snapshots     | `src/templates/templateDefinition.ts`, `officialTemplates.ts`, `templateSnapshot.ts`, `customTemplates.ts` |
| Formatação              | `src/formatter/whatsappFormatter.ts`                                     |
| Validação de links      | `src/validation/videoUrl.ts`                                             |
| Conversão e revisão     | `src/conversion/textConversion.ts`, `src/validation/scheduleReview.ts`, `src/EditorReview.tsx` |
| Criptografia            | `src/backup/crypto.ts`, com Web Crypto API                               |
| Testes                  | Test runner nativo do Node.js, via `node:test`                           |
| Persistência            | IndexedDB em `src/storage/database.ts`, versão 6; autosave em `src/storage/useDraftAutosave.ts` |
| Backup                  | Schema 5 em `src/backup/backupSchema.ts`; schemas 1–4 legados aceitos pelo validador |
| PWA/offline             | Planejado; ainda não validado                                            |

O projeto contém `package.json`, `package-lock.json`, configurações TypeScript, `vite.config.ts` e `eslint.config.js`. A instalação efetiva das dependências e os resultados de validação devem ser confirmados por execução local.

Não introduzir bibliotecas ou camadas arquiteturais antecipadamente sem necessidade demonstrada.

## 3. Estrutura atual do código

```text
src/
├── App.tsx
├── App.css
├── EditorReview.tsx
├── DraftRecovery.tsx
├── OperationDialog.tsx
├── SchedulesPage.tsx
├── TemplatesPage.tsx
├── TrashPage.tsx
├── index.css
├── main.tsx
├── backup/
│   ├── crypto.ts
│   ├── backupSchema.ts
│   └── backupValidator.ts
├── conversion/
│   └── textConversion.ts
├── formatter/
│   └── whatsappFormatter.ts
├── templates/
│   ├── customTemplates.ts
│   ├── officialTemplates.ts
│   ├── templateDefinition.ts
│   └── templateSnapshot.ts
├── storage/
│   ├── database.ts
│   ├── historyList.ts
│   └── useDraftAutosave.ts
└── validation/
    ├── scheduleReview.ts
    └── videoUrl.ts

tests/
├── backup/
│   ├── crypto.test.ts
│   └── backupValidator.test.ts
├── conversion/
│   └── textConversion.test.ts
├── formatter/
│   └── whatsappFormatter.test.ts
├── storage/
│   └── database.test.ts
├── templates/
│   └── officialTemplates.test.ts
└── validation/
    ├── scheduleReview.test.ts
    └── videoUrl.test.ts
```

Esta é a estrutura observada durante a revisão, não uma estrutura definitiva. Os módulos de persistência, domínio, importação e componentes reutilizáveis devem ser criados conforme as etapas aprovadas da implementação.

`src/App.tsx` ainda concentra grande parte da interface. A extração gradual de componentes e funcionalidades pode reduzir o acoplamento, desde que preserve o comportamento validado.

## 4. Interface e fluxo atual

### 4.1 Navegação

A interface contém seis áreas: início, criação de cronograma, modelos, cronogramas, lixeira e configurações/backup.

A navegação é controlada pelo estado React. Histórico e lixeira consultam a persistência local; configurações/backup ainda não integram as operações de importação e exportação.

### 4.2 Editor e prévia

O fluxo implementado permite:

1. Selecionar um modelo oficial de sábado/domingo ou um modelo personalizado válido.
2. Informar a data.
3. Editar os campos disponíveis.
4. Adicionar ou remover itens repetíveis dentro dos limites definidos pela interface.
5. Omitir determinados blocos da cópia, quando permitido.
6. Visualizar o texto formatado.
7. Copiar a prévia para a área de transferência.

O editor também permite texto livre e alternância entre modos, preservando seus conteúdos nos cenários validados. A seleção de personalizados foi integrada. A conversão revisável usa `textConversion.ts` para reconhecer rótulos/formatos com cautela, `EditorReview.tsx` para comparar original e resultado e resolver conflitos. Após confirmação, preserva o original como versão independente e persiste o rascunho visual com fragmentos antes de exibir sucesso; não altera conteúdo quando o reconhecimento é insuficiente. `scheduleReview.ts` verifica campos obrigatórios, URLs e limites; a revisão de salvamento permite cancelar ou confirmar. `TemplatesPage.tsx` usa controles de edição de blocos e prévia; `customTemplates.ts` contém funções de domínio e campos canônicos. Os oficiais atuais declaram `itemSeparator: ' - '` nos hinos e `linkPrefix: ''` nas mensagens musicais; domingo mantém marcador `• `. Anúncios oficiais de sábado permanecem limitados a dez. O reconhecedor aceita formatos novos e anteriores e preserva listas excedentes literalmente. Snapshots legados e padrões dos personalizados não mudam; IndexedDB v6 mantido. O contrato de backup evoluiu para schema 5 na 026-B, sem migração local. O acabamento visual está reservado à etapa de estética.

O conteúdo editável possui autosave persistente de rascunho por meio de `src/storage/useDraftAutosave.ts`, separado do histórico de versões. O autosave não cria versões históricas. A criação de uma nova versão é uma ação explícita do usuário. O estado de salvamento deve refletir a confirmação efetiva da gravação no IndexedDB.

### 4.3 Validação de links

`src/validation/videoUrl.ts` verifica localmente se o valor corresponde a uma URL absoluta com protocolo HTTP ou HTTPS e hostname.

A validação não consulta o destino, não comprova que o vídeo existe e não verifica sua disponibilidade. Ela não faz requisições externas.

Os avisos dos campos de vídeo não bloqueiam a edição nem a geração da prévia. Portanto, a interface ainda não garante que todos os links estejam preenchidos e válidos antes do compartilhamento.

## 5. Arquitetura pretendida

A evolução deve seguir a sequência funcional aprovada, sem antecipar toda a arquitetura:

1. Consolidar modelos oficiais, regras de campos e formatação.
2. Editores, modelos personalizados e conversão revisável: etapa 03 validada no escopo previsto; prosseguir com persistência/histórico/lixeira.
3. Implementar persistência, histórico, versões e lixeira.
4. Integrar exportação, importação, validação e criptografia de backups.
5. Implementar e validar PWA, offline, acessibilidade, responsividade e regressões.

### 5.1 Persistência local

O IndexedDB está implementado em `src/storage/database.ts`, atualmente na versão 6. Mantém quatro armazenamentos: `schedules`, `versions`, `customTemplates` e `drafts`, com operações para cronogramas, versões, rascunhos, modelos e lixeira.

O autosave é implementado separadamente em `src/storage/useDraftAutosave.ts`. Ele persiste o rascunho editável sem criar uma versão histórica. A criação de versões históricas permanece uma ação explícita.

As migrações anteriores removeram os campos e índice de finalização (`status`, `finalizedAt`) e adotaram `contents.visual`, `contents.freeText` e `activeMode` nos rascunhos (v4). A migração v5 normalizou conteúdos visuais, acrescentando snapshots. A v6 acrescenta `freeTextBlocks` (lista vazia nos legados). Migrações v2/v4/v5 → v6 foram testadas; a transação é abortada diante de erro na normalização. Não existe estado de finalização.

#### 5.1.1 Definições históricas

`TemplateDefinition` descreve a estrutura compartilhada; `BlockFormatting`, `headerName`, limites e dependências permitem formatação declarativa sem código arbitrário. `templateSnapshot.ts` valida e copia definições, preservando a independência entre modelo atual, rascunho e versão histórica. O conteúdo visual contém `templateId`, `values`, `removedBlockIds`, `templateSnapshot` e `freeTextBlocks`; os fragmentos literais são preservados no rascunho, prévia, versão e histórico, sem modificar o original. A formatação anexa os fragmentos após a estrutura visual; a definição é utilizada pelo autosave, prévia, restauração e histórico. Novas gravações visuais exigem snapshot válido. `FieldDefinition.inputType` declara campos de texto/URL. `removeTogetherWith` permite omissões associadas, preservando valores; a nova definição oficial de sábado associa Momentos Prévios 2 aos hinos do culto sem mudar snapshots legados. A gestão interativa valida registros, protege identificadores oficiais e verifica concorrência via `updatedAt` antes de editar/excluir somente o modelo; definições legadas inválidas permanecem preservadas e indisponíveis para edição.

Para dados legados sem snapshot, a migração usa uma referência oficial congelada de `c745a2a` para sábado/domingo. Não há reconstrução comprovável de definições nunca armazenadas; personalizados legados não resolvidos mantêm seus dados e `templateSnapshot: null`, sem consultar o modelo atual como substituto. A edição visual de personalizados ainda não está integrada. A estabilidade da saída também depende de futuras alterações compatíveis do formatador.

A migração em navegador foi validada em origem isolada com dados fictícios; dados reais não foram migrados nos testes relatados. Cópias de código não são backups do IndexedDB.

A implementação deve continuar sendo avaliada quanto a falhas de gravação, integridade referencial, recuperação, migrações e limites de armazenamento do navegador.

### 5.2 Separação de responsabilidades

A separação pode evoluir gradualmente para módulos de domínio, persistência, funcionalidades e componentes compartilhados. Os diretórios e contratos definitivos devem ser estabelecidos conforme as necessidades reais do código.

Regras de negócio, validações e formatação devem permanecer testáveis sem depender da interface quando isso for viável.

## 6. Backup criptografado

### 6.1 Implementação existente

O módulo `src/backup/crypto.ts` contém uma implementação criptográfica isolada que utiliza a Web Crypto API:

- AES-GCM com chave de 256 bits.
- IV aleatório de 12 bytes.
- Tag de autenticação de 128 bits.
- PBKDF2 com HMAC-SHA-256 e 600.000 iterações.
- Salt aleatório de 16 bytes.
- Senha entre 12 e 1.024 caracteres.
- Limite de 16 MiB para o payload em claro.
- Limite de 24 MiB para o envelope.
- Envelope versionado, com validação estrita dos campos, parâmetros e tamanhos suportados.

Os parâmetros implementados não devem ser tratados como garantia de segurança ou compatibilidade universal. O benchmark em dispositivos modestos e a revisão de segurança permanecem pendentes.

### 6.2 Limites da implementação

O módulo não está conectado à interface de configurações, a um fluxo de exportação/importação ou a um banco local.

A descriptografia produz dados que ainda precisam passar pela validação do esquema da aplicação. O schema 5 inclui `drafts` com os dois modos, data, snapshot, omissões, fragmentos, ID e timestamps; `EditableDraftRecord` é compartilhado e reexportado pelo banco. Schemas 1–4 normalizam para 5 com coleção vazia; coleção não vazia em legado é rejeitada. Schema 3 continua exigindo snapshot; schemas 4 e 5 exigem também `freeTextBlocks`. Definições modernas de modelos são validadas e IDs reservados rejeitados; legados incompletos admitidos e snapshots não resolvidos são conservados sem ativação/reinterpretação automática. Rascunho pode estar sem data ou modelo, com slots nulos compatíveis. Não inclui identidade de sessão. Envelope e algoritmo inalterados; validar o envelope não valida o payload. Exportação consistente, importação atômica, limites e conflitos continuam pendentes.

Antes de liberar o recurso, será necessário implementar e testar:

- Validação integral do esquema e das invariantes dos registros.
- Prévia dos dados a importar e resolução explícita de conflitos.
- Garantia de que falhas não alterem dados existentes.
- Tratamento seguro de senha incorreta, arquivos adulterados e dados inválidos.
- Privacidade de senha, chave derivada e conteúdo dos cronogramas.
- Compatibilidade entre navegadores e dispositivos suportados.
- Desempenho, acessibilidade e regressões.

Não considerar o backup criptografado pronto para uso em produção até a conclusão das verificações e da revisão técnica. A existência de testes unitários não substitui testes integrados nem uma auditoria de segurança.

## 7. Estratégia de testes e validação

Planejamento aprovado em 18/11/2026: acrescentar Playwright e verificações de acessibilidade (axe-core), preservando suíte Node e fake-indexeddb. Testes E2E com contextos descartáveis e porta isolada, sem dados reais. `npm run validate` planejado com build nos tsconfig reais, unitários, lint e navegador. Capturas em desktop/tablet/celular, comparação visual controlada, relatórios HTML e traces para análise. GitHub Actions planejado com permissões mínimas, sem deploy, artefatos fictícios; instalação, custo/permissões e configuração sujeitos a autorização específica. As referências estéticas serão aprovadas na etapa de design; nenhuma infraestrutura nova ainda foi instalada.

O script de testes configurado utiliza os seguintes arquivos:

| Suíte                                       | Testes definidos |
| ------------------------------------------- | ---------------: |
| `tests/backup/crypto.test.ts`               |               14 |
| `tests/backup/backupValidator.test.ts`      |               50 |
| `tests/formatter/whatsappFormatter.test.ts` |               29 |
| `tests/templates/officialTemplates.test.ts` |               18 |
| `tests/validation/videoUrl.test.ts`         |                4 |
| `tests/storage/database.test.ts`            |               91 |
| `tests/conversion/textConversion.test.ts`   |               12 |
| `tests/validation/scheduleReview.test.ts`   |                4 |
| **Total definido**                          |         **222** |

Em 2026-10-21, foram registrados 38 testes aprovados, build aprovado, lint aprovado e verificação de whitespace aprovada. Em 2026-10-22, a execução relatada aprovou 63 testes, além de build e lint. Esses resultados não validam a matriz funcional completa nem substituem testes de integração ou revisão de segurança.

A tabela acima apresenta a quantidade de testes definidos por arquivo. Na execução local relatada em 2026-11-02, os 99 testes foram aprovados. Em 2026-11-14, a solicitação 010 aprovou 123 testes, build e lint, além de MAN-14-L/M/N; a 012-rev2 aprovou 128 testes, build, lint e MAN-15-O/P/Q/R/S; a 014-rev2 aprovou 145 testes, build, lint e MAN-16-T/U/V/W/X/Y; a 016-B aprovou 154 testes, build, lint e MAN-17-A a H; em 2026-11-17, a 018-B aprovou 165 testes, build, lint e MAN-18-A a H; a 020/rev2 aprovou 175 testes, build, lint e MAN-19-A a I; a 022-rev2 aprovou 187 testes e MAN-20-A a I; a 022-rev3 aprovou 197 testes, build, lint e MAN-20-J a M; a 024-B aprovou 206 testes, build, lint e MAN-21-A a I. Consulte `docs/TESTES.md` para as evidências.

A cobertura existente não demonstra que todas as funcionalidades da especificação estejam implementadas. Em especial, permanecem pendentes regressões adicionais de persistência, integração de personalizados, importação, atomicidade, PWA, acessibilidade e compatibilidade.

Comandos de validação local:

```powershell
npm test
npm run build
npm run lint
```

Registrar somente resultados realmente observados. O plano detalhado e o estado dos casos de teste estão em `docs/TESTES.md`.

## 8. Integridade e tratamento de falhas

Na 024-B, `getEditableDrafts` consulta todos os rascunhos (inclusive texto livre) por revisão; `draftRecoveryIssue` valida a compatibilidade da definição e do conteúdo sem alterar o original. `recoverEditableDraft(sourceId, expectedUpdatedAt)` revalida a revisão na transação de `drafts`, materializa os conteúdos e usa `add` com nova sessão/ID e timestamps. Preserva ambos os modos, data, omissões, fragmentos e snapshot, sem consultar modelo atual para substituir definição histórica. Legados não resolvidos ficam preservados, bloqueados para recuperação visual. Nenhuma escrita de cronograma/versão/modelo nessa operação.

`prepareRecoveredDraft` gera nova identidade em sessionStorage; `DraftRecovery.tsx` lista outros rascunhos na criação sob demanda e usa `OperationDialog` para confirmar a cópia após autosave do editor atual. Falha de ativação após persistência não desfaz a cópia; atualizar listagem. O salvamento explícito cria cronograma independente e respeita limites 10/10; não recria origem purgada. O diálogo de remoção de trecho literal reutiliza `OperationDialog`; mensagens de armazenamento acentuadas. Não há alteração de schema, contador de rascunhos na Home ou limpeza automática. MAN-21 validado por relato do usuário; não garante recuperação de dados não persistidos ou todos os legados.

Na 022/rev3, `getTrashContents` consulta cronogramas e versões em leitura consistente, separa cronogramas excluídos completos de versões excluídas individualmente de pais ativos. `trashPurgeTarget` representa a confirmação com IDs, `deletedAt` e revisão `updatedAt` do pai. `purgeTrashSelection` (`schedules`, `versions`, `all`, `selected`) revalida os alvos e os conjuntos completos nos modos coletivos em uma única transação de `schedules` e `versions`, antes de qualquer exclusão. Rejeita duplicidade, sobreposição, estado ativo ou desatualizado. Excluir cronograma completo remove todas as versões; excluir versão individual conserva pai, demais versões e rascunhos, mesmo quando não restam versões. Falhas revertem exclusões e atualização do pai. `deleteScheduleAndVersions` e `emptyDeletedSchedules` reutilizam a operação. Não há alteração de schema ou exclusão automática de rascunhos; o controle de origem ativa da 019 bloqueia salvamento derivado de origem purgada.

`OperationDialog.tsx` reutilizado pelo histórico e lixeira: `showModal`, foco inicial em Cancelar, Escape, retorno ao controle de origem/título, guarda síncrona contra dupla confirmação, mensagens de falha e bloqueio enquanto a operação executa. Seleção manual inicial vazia, limpa após atualização ou conclusão. `nextScheduleActivity` mantém timestamp monotônico; exclusão/restauração/purga individual atualizam o pai na transação. `getHomeActivity` obtém contador ativo e até três IDs distintos ordenados por atualização, com versões ativas correspondentes; Home reconsulta ao recuperar foco. MAN-20 A–M validado por relato do usuário, sem substituir regressões amplas. Rascunhos não têm vínculo persistente direto com pai; a recuperação independente foi implementada posteriormente na 024-B (DEC-047).

Na 020, `historyList.ts` concentra pesquisa, ordenação e filtros sem mutar a lista. `SchedulesPage.tsx` apresenta a data e o tipo da última versão ativa, com desempate estável, atualização manual, preservação de seleção quando possível e diálogo de duplicação. A Home mantém atividade recente por atualização. A camada de persistência cria cópias em uma transação de cronogramas e versões, conferindo origem ativa, limite e, para cópia integral, conjunto de versões ativas apresentado na confirmação. IDs e datas de criação são novos; datas de programação, conteúdo, snapshots e fragmentos são preservados, mantendo ordem. Não copia versões excluídas ou rascunhos; não substitui definição legada não resolvida por modelo atual. Falhas abortam a transação inteira.

A 020-rev2 utiliza estilos locais na barra de pesquisa e atualização, preserva os controles globais e oferece nova criação independente após autosave no editor. Alternância de modos continua na sessão original (DEC-042), sem reagrupamento por data. Edição/restauração histórica abre um novo rascunho e preserva versões posteriores; revalida origem antes da abertura e mantém as proteções transacionais da 019. Não há recuperação automática de sessões anteriores. MAN-19 validado por relato do usuário; não substitui regressões de acessibilidade, dispositivos e navegadores.

As operações de gravação devem confirmar sucesso somente depois da conclusão efetiva da persistência.

Na 018-B, `saveDraft` deixou de permitir atualização de versões existentes, inclusive excluídas; preserva metadados do cronograma e permite criação estrita. `createScheduleVersion` e `saveDraft` revalidam a origem ativa na transação quando informada. `verifyActiveHistorySource` também consulta cronograma/versão de forma consistente; a identidade anterior não é reutilizada para criar registro ausente. O controle de origem não substitui futuras verificações de importação/duplicação.

`saveEditableDraft(draft, expectedUpdatedAt)` compara a revisão carregada (`null` para criação) e grava na mesma transação; revisão obsoleta, remoção concorrente ou colisão de ID são rejeitadas. `updatedAt` avança monotonicamente mesmo com relógio regressivo; conteúdo idêntico não gera revisão artificial. `useDraftAutosave` conserva a revisão retornada, serializa operações locais, revalida a origem antes de gravar histórico e tenta persistir também em `visibilitychange`, `pagehide` e desmontagem. Falhas mantêm conteúdo em memória quando possível; não há mesclagem automática. O editor oferece exportação JSON local de emergência com data, modo, definição, valores, omissões, fragmentos, texto livre e prévia. Não é o schema de backup, não é criptografada e não tem importação automática. Não prometer recuperação de fechamento abrupto ou de todos os rascunhos de sessões anteriores.

A importação deve validar e preparar as alterações antes de modificar os dados existentes. Conflitos precisam de resolução explícita; erros em qualquer fase não devem causar perda ou sobrescrita silenciosa.

Rascunhos editáveis, histórico de versões, restauração da lixeira e importação devem ter responsabilidades distintas. Não existe estado de finalização para versões. O banco atual está na versão 6; a migração preserva registros nos cenários testados e normaliza os snapshots visuais e fragmentos literais. O backup utiliza schema 5; o validador aceita schemas 1–4, valida campos antigos de finalização do schema 1 e descarta-os na normalização. A coleção de rascunhos vazia em legados não implica remoção local na futura importação. Preservar snapshots históricos em restaurações, duplicações e futuras operações de importação, sem sobrescrita silenciosa.

Esses requisitos são critérios arquiteturais para implementação e testes, não garantias já fornecidas pelo código atual.

## 9. Privacidade e segurança

- Priorizar o armazenamento local, conforme a especificação aprovada.
- Não introduzir envio automático de cronogramas, sincronização remota ou APIs de IA no escopo inicial.
- Não incluir senhas, chaves ou segredos no código, nos logs ou em arquivos versionados.
- Não tratar armazenamento local como backup ou como proteção criptográfica.
- Não considerar criptografia isolada suficiente para validar a segurança de uma importação.
- Solicitar autorização antes de integrar serviços externos, transmitir dados, publicar ou alterar a visibilidade do repositório.

A hospedagem estática não fornece backup dos dados locais dos usuários.

## 10. Hospedagem e publicação

Cloudflare Pages permanece como opção pretendida para a futura hospedagem estática. Nenhuma conta foi conectada, nenhum projeto foi configurado e nenhuma publicação foi autorizada nesta etapa.

Antes de qualquer implantação, será necessário revisar os limites atuais do serviço, a compatibilidade do projeto, as configurações de build e as implicações de privacidade. A autorização para registrar uma preferência de hospedagem não autoriza a integração ou publicação.

## 11. Referências do projeto

- Especificação funcional aprovada: `docs/ESPECIFICACAO-FUNCIONAL.md`.
- Histórico de decisões: `docs/DECISOES.md`.
- Plano e resultados de testes: `docs/TESTES.md`.
- Estado geral e comandos de desenvolvimento: `README.md`.

As decisões históricas devem ser preservadas. Mudanças de arquitetura que afetem requisitos, segurança, dados ou infraestrutura devem ser registradas em `docs/DECISOES.md`, com os motivos e impactos correspondentes.

## 12. Critérios para avançar

Antes de considerar uma etapa concluída:

1. Conferir o comportamento contra a especificação funcional aprovada.
2. Implementar testes adequados ao escopo da etapa.
3. Executar os testes, o build e o lint aplicáveis.
4. Revisar o diff e preservar cópias de segurança necessárias.
5. Atualizar a documentação com o estado efetivamente verificado.
6. Obter aprovação antes de commits, mudanças de infraestrutura, transmissão de dados ou publicação, quando aplicável.

**Estado final desta revisão:** documentação alinhada à estrutura de código observada; funcionalidades ainda planejadas continuam explicitamente identificadas como pendentes.
