# Arquitetura Técnica — Gerador de Cronogramas para Sonoplastia

## Checkpoint vigente — PRE-12E (30/11/2026)

**Responsável e autor do projeto:** Yan William Veloso da Costa (Amarath Pampadash).

- Base anterior homologada: `0a5fcc8f95b8e21d64d4fa3d0ad1c682b88c76c1`, main e feature sincronizadas, CI [#14](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/46337528709) e [#15](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/46338180950) aprovadas. A CI é seletiva; resultados anteriores não homologam automaticamente a adaptação de hospedagem.
- PRE-12D: revisão humana relatada 16/16 favorável, teclado favorável com confirmação complementar da visibilidade responsiva e semântica de Rolagem suave. Contraste não integralmente medido e cold-start DEV aceitos como ressalvas; manter verificações em produção e corrigir violações efetivamente identificadas. Não há certificação WCAG. Sete diretrizes de suporte e privacidade aprovadas.
- PRE-11C / PRE-12E: Deploybase Free priorizada em substituição à preferência anterior por Cloudflare Pages (DEC-031), condicionada às verificações jurídicas, financeiras e técnicas. Formulário mostrou Free (0/1), repo privado, main, raiz, Vite 8, npm, `npm run build`, `dist` e slug disponível `https://cronossom.on.deploybase.dev/`. Disponibilidade não equivale a reserva ou deploy. Cadastro via GitHub; acesso efetivo da instalação deve se restringir ao repositório selecionado. Não clicar Deploy nesta fase: o primeiro build publica e pushes posteriores na main podem publicar automaticamente.
- PRE-12E adapta apenas sete arquivos públicos/entrada e sete documentos de referência; preserva versão 1.0.0, especificação funcional v1.24, implementação, dependências, dados, identidade visual e `_headers`. PRE-12F deve validar alterações; PRE-12G exige autorização de Git, seguida de CI e integração protegida. PRE-13/14 (tag, release, deploy) permanecem separados e não autorizados. PRE-15 inclui verificações reais de HTTPS, 404, cabeçalhos, cookies/rede, acessibilidade, armazenamento e backup. Parecer técnico anterior favorável com ressalvas; publicação condicionada ao fechamento jurídico e operacional. Não confundir adaptação com aceite de publicação.

O checkpoint de 29/11 e as referências históricas abaixo são preservados como evidências de fases anteriores; este checkpoint prevalece para a hospedagem pretendida e o estado vigente. Nenhuma migração de dados é executada: o armazenamento do navegador é segregado por origem.

Infraestrutura pretendida: build estático de `main` com Node 24/npm, `npm run build` → `dist`, sem backend, functions, formulários ou SSO. A sintaxe de `_headers` é suportada documentalmente; manter o arquivo intacto e testar cabeçalhos e 404 HTTP reais. A seção 10 e os registros anteriores preservam a história da preferência Cloudflare. Configuração efetiva, analytics desligado e controle de auto-deploy/previews devem ser confirmados antes da publicação; não declarar execução já realizada.

## Checkpoint histórico — PRE-12 (29/11/2026)

**Responsável e autor do projeto:** Yan William Veloso da Costa (Amarath Pampadash).

- Site estático React/Vite/TypeScript, V11 Royal, IndexedDB v6, backup schema 5, envelope/formato 1; sem backend, login obrigatório, sincronização automática ou PWA/offline garantido. Nenhum contrato técnico alterado.
- Páginas legais estáticas, 404, SEO e `_headers` integram o candidato 1.0.0. CSP e cookies efetivos serão verificados em hospedagem real; IndexedDB não é criptografado pela opção de backup protegido.
- Candidato 1.0.0, base homologada `a39bb0335cfeb963726528c807fe9f41c9cd71c7`; integração fast-forward concluída, preservando 68 commits e a branch de trabalho. CI [feature #12](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/46326243975) e [main #13](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/46328020334) aprovadas (build, Node, ESLint e 9 E2E Chromium seletivos em cada execução).
- PRE-07A: 258/258 Node, 219/224 E2E, cinco timeouts; PRE-07B: os cinco retestes passaram sem alteração do candidato. Cobertura consolidada de 482 casos aprovados (258 Node + 224 E2E em duas execuções), não uma única rodada sem falhas. D5 18/18, sem atualização de snapshots na regressão final. Build, lint e auditorias npm completa e de produção aprovados nas execuções registradas.
- PRE-08 REV2: duas correções de whitespace antes dos commits; build preservou os 41 hashes do dist homologado. Aceite visual V11 Royal e rebaseline protegido PRE-05E já concluídos.
- Acessibilidade: inconclusivos axe permanecem para revisão/decisão explícita; nenhuma certificação WCAG. Cold-start DEV: ressalva registrada, causa não comprovada; não equivale a falha em produção.
- PRE-11: DPA geral aplicável ao self-service, mecanismo brasileiro de transferência internacional e retenção interna do Pages Free ainda não esclarecidos; consulta à equipe de privacidade enviada conforme relato do responsável. Práticas operacionais de suporte/conservação e aceite de riscos residuais aguardam confirmação. Nenhuma declaração de conformidade LGPD.
- PRE-12: consolidação documental autorizada; tag, release, deploy e homologação em produção continuam pendentes. Cloudflare Pages Free, `cronossom.pages.dev` pretendido, ainda sem comprovação de reserva ou disponibilidade. Não clicar Save and Deploy antes dos gates e autorização específica.

Os registros abaixo permanecem como histórico dos respectivos checkpoints; em caso de divergência temporal, consultar este resumo vigente e o registro de pré-lançamento. Nenhum resultado histórico foi reclassificado como nova execução.

---

- **Estado (checkpoint 22/11/2026):** site React/Vite/TypeScript, armazenamento local IndexedDB v6 e backup schema 5 implementados. Exportação/importação JSON e backup protegido por senha integrados; branch feature consolidada ate 05.09 (`2a811a7`), CI verde. Sem deploy, sincronização remota, PWA/offline validado ou auditoria formal de segurança.
- **Especificação funcional de referência:** v1.24 / DEC-049 (v1.23 e DEC-048 preservadas no histórico).
- **Stack implementada:** React, Vite e TypeScript.
- **Branch de trabalho:** `feature/backup-criptografado`.
- **Data desta revisão documental:** 2026-11-22 (05.10 — reconciliação factual do checkpoint 05.09; nenhuma alteração de arquitetura ou de contrato).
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
- A suíte Node contém 222 testes definidos; três smoke tests E2E foram acrescentados na 027-B. Em 2026-11-18 (026-B/rev2), execução local relatada aprovou 222 testes, build e lint. Etapa 03 consolidada na 017; etapa 04 encerrada na 025 confirmada (39 cenários MAN-18 a MAN-21 aprovados). Schema 5 validado no contrato; integração de backup pendente.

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
- Revalidar na etapa 07 a integração de exportação/importação, prévia, resolução de conflitos e aplicação atômica de backups já concluída na etapa 05; a homologação integral ainda está pendente.
- Validar acessibilidade, responsividade e compatibilidade na etapa 07; PWA/offline fora do escopo inicial conforme DEC-049.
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
| PWA/offline             | Fora do escopo da primeira versão (DEC-049); sem implantação ou teste de abertura offline garantida |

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
5. Etapa 06: decisão pela opção A, sem PWA/offline na primeira versão (DEC-049); etapa 07: homologação de acessibilidade, responsividade, regressões e compatibilidade.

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

Planejamento aprovado em 18/11/2026: acrescentar Playwright e verificações de acessibilidade (axe-core), preservando suíte Node e fake-indexeddb. Testes E2E com contextos descartáveis e porta isolada, sem dados reais. `npm run validate` planejado com build nos tsconfig reais, unitários, lint e navegador. Capturas em desktop/tablet/celular, comparação visual controlada, relatórios HTML e traces para análise. GitHub Actions planejado com permissões mínimas, sem deploy, artefatos fictícios; instalação, custo/permissões e configuração sujeitos a autorização específica. As referências estéticas serão aprovadas na etapa de design; na data do planejamento, nenhuma infraestrutura nova havia sido instalada; ver execução local 027-B na seção 13.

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

> **Atualização PRE-12E:** Deploybase Free é a preferência vigente, condicionada aos gates de publicação. Os parágrafos a seguir registram a preferência histórica; prevalece o checkpoint vigente.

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

## 13. Infraestrutura de testes de navegador — 027-B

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
- Relatórios em playwright-report/ e test-results/, ignorados pelo Git e ESLint; backups/ também ignorado pelo ESLint, com tsconfigRootDir fixado na raiz; novas execuções podem substituir relatórios gerados. Não enviar artefatos a terceiros automaticamente. Fontes locais/controladas e referências visuais determinísticas serão decididas na 027-D. Nenhuma alteração no produto.

## Consolidação 027-B

- 027-B-consolidação: autorização específica para revisar e versionar exclusivamente os 13 arquivos da 027-B/rev2, na branch feature/backup-criptografado; main, backups, demais arquivos e dados preservados.
- CheckOnly inicial da consolidação interrompido por `git rev-parse refs/heads/main`: referência local inexistente. Nenhuma escrita, commit ou push ocorreu nessa tentativa. Rev2 do script de consolidação aceita a ausência da referência e verifica a preservação de main local, origin/main local e main remota (presença/ausência e SHA), sem criar branches. A correção é do procedimento de versionamento, não da aplicação ou dos testes.
- Revisão antes do commit: oito arquivos de infraestrutura conferidos contra a implementação autorizada e cinco documentos reconstruídos e comparados com os backups e evidências da rev2. Base 4592e6a; 222/222 Node, 3/3 E2E, build/lint aprovados na rev2. Nenhuma nova execução de testes nesta consolidação; relatório local preservado. Não confundir com validação de produção, concorrência integral, backup integrado, regressão visual ou acessibilidade.
- Este registro destina-se ao commit de consolidação; push e SHA remoto devem ser confirmados pelo log posterior, não presumidos antes de executar. Sem CI, deploy, alteração de src/, requisitos v1.23 ou início da 027-C. Após confirmação remota, próximo passo: planejamento somente leitura da 027-C, com autorização específica para sua implementação.

## 14. Testes E2E de integridade — 027-C1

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

## 15. Consolidação 027-C1

- 027-C1-consolidação autorizada para exatamente oito arquivos (três novos testes/helpers e cinco documentos), na branch feature/backup-criptografado, base 58a1fc1bb463e691976703191e155cc0d1b7e3e6. Nenhuma alteração em src/, dependências, configuração, especificação v1.23, IndexedDB v6 ou schema 5.
- Conferência de conteúdo dos três arquivos contra o payload da rev5 e reconstrução dos cinco documentos a partir dos backups-base e evidências efetivas: E2E-011 isolado 1/1 (38,6 s), validate integral código 0, build 1,51 s, 222/222 Node (18695.6135 ms), lint e 11/11 E2E (2,7 min). Nenhuma reexecução de testes na consolidação. Logs, traces, capturas e relatórios anteriores preservados; nenhum dado real utilizado.
- Preservar presença/ausência e SHA das referências main local, origin/main local e main remota; não criar referências nem realizar merge, force-push ou deploy. Commit e push somente dos oito arquivos autorizados. Este registro antecede o commit; confirmar SHA e ponta remota pelo log posterior, sem presumir sucesso.
- Após confirmação remota, próximo passo: planejamento/revisão de C2 em leitura, com autorização específica antes da implementação. C2 não iniciada nesta consolidação. Limitações de MAN-18 permanecem as declaradas na matriz; não é certificação de segurança, cobertura visual, compatibilidade ou backup integrado.

## 16. Testes E2E de histórico e duplicação — 027-C2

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

## 17. Consolidação 027-C2

- 027-C2-consolidação autorizada para exatamente sete arquivos (dois novos testes/helpers e cinco documentos), na branch feature/backup-criptografado, base 6e2efe13ce67e1df3a2ba5ae210d713b53cd038c. Nenhuma alteração em src/, configurações, dependências, v1.23, IndexedDB v6 ou schema 5.
- Conferência dos dois arquivos contra o payload rev2 e reconstrução dos cinco documentos a partir dos backups-base e evidências: falha de lint inicial por dois imports não utilizados; rev2 lint aprovado, 9/9 E2E direcionados (3,5 min); validate integral código 0, build 1,09 s, 222/222 Node (24944.4967 ms), lint e 20/20 E2E (7,2 min), total 242/242. Nenhum teste reexecutado na consolidação. Logs, traces C1, relatórios anteriores e direcionado preservados. Nenhum dado real utilizado.
- Preservar presença/ausência e SHA das referências main local, origin/main local e main remota; sem merge, force-push ou deploy. Commit e push exclusivamente dos sete arquivos autorizados. Este registro antecede o commit; confirmar SHA e ponta remota pelo log posterior, sem presumir sucesso.
- Após confirmação remota, próximo passo: planejamento/revisão C3 em leitura, com autorização específica. C3 não iniciada. Limites da matriz MAN-19 permanecem: geometria funcional não é aprovação estética; concorrência representativa; Chromium, modelos oficiais e fluxos exercitados. Backup integrado, outros motores, segurança e acessibilidade ampla pendentes.

## 18. Testes E2E de lixeira, diálogos e Home — 027-C3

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

## 19. Consolidação 027-C3

- 027-C3-consolidação autorizada para exatamente nove arquivos: src/OperationDialog.tsx e src/SchedulesPage.tsx (correção focal autorizada na rev3), tests/e2e/helpers/trash.ts e tests/e2e/trash.spec.ts, cinco documentos. Base 2fd8b996f8398a4f206a8d374c151aa5c8c11d28, branch feature/backup-criptografado. Demais arquivos de produção, configuração, dependências, v1.23, IndexedDB v6 e schema 5 preservados.
- Reconstrução dos documentos desde o backup-base; conferência dos dois componentes pelas cinco âncoras da rev3 e dos testes por SHA-256. C3 inicial 12/13 E2E (8,1 min); rev2 reproduziu a falha de foco, 35 eventos coletados e verificação do array interrompida; rev3 recuperou JSON pelo Node, corrigiu a corrida e restaurou o teste original. E2E-027 aprovado em três execuções: 18,4 s isolado, 10,6 s direcionado, 11,3 s integral. Lint e TypeScript aprovados; 1/1 isolado (29,9 s), 13/13 direcionados (7,6 min), validate código 0, build 996 ms, 222/222 Node (22070.1764 ms) e 33/33 E2E (13,2 min), total 255/255. Nenhum teste reexecutado na consolidação.
- Evidências preservadas: backups C3 inicial, rev2 e rev3; dois traces de falha, screenshots, contextos, JSON diagnóstico, trace isolado aprovado, relatórios e logs. E2E-028 usou fallback sintético em ambas as execuções da rev3; comprova listener, não foco nativo entre janelas. Mantidos limites de cobertura visual, concorrência, acessibilidade, outros motores e backup integrado.
- Preservar SHA e presença/ausência de main local, origin/main e main remota; sem merge, force-push ou deploy. Commit e push exclusivos dos nove arquivos. Este registro antecede o commit; confirmar SHA e ponta remota pelo log posterior. Próximo passo após confirmação: planejamento/revisão C4 somente leitura com autorização específica. C4 não iniciada.

## 20. Testes E2E de recuperação independente e regressões — 027-C4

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

## 21. Consolidação 027-C4

- 027-C4-consolidação autorizada para exatamente sete arquivos: tests/e2e/helpers/recovery.ts e tests/e2e/recovery.spec.ts, mais cinco documentos. Base 290cd4c5e1f0aa70de58e25f3b11cf211027c87e, branch feature/backup-criptografado. Src/, quatro helpers anteriores, testes anteriores, configurações, dependências, v1.23, IndexedDB v6 e schema 5 preservados. Correção de foco C3 e 35 eventos diagnósticos preservados.
- Reconstrução dos cinco documentos desde backup-base e do E2E-035 desde versão inicial com única substituição autorizada, conferência SHA-256 dos dois testes. C4 inicial 8/9 (4,8 min); E2E-034 isolado 1/1 (38,1 s), falha E2E-035 por heading inexistente no bloco omitido. Rev2: unicidade, aviso de omissão e botão Restaurar; sem alteração em src/ ou demais cenários. E2E-035 aprovado em três execuções (32,9 s isolado, 22,4 s direcionado, 24,0 s integral); TypeScript e lint aprovados; 1/1 isolado (45,0 s), 9/9 direcionados (4,5 min), validate código 0, build 1,09 s, Node 222/222 (22070.6112 ms), E2E 42/42 (17,8 min), total 264/264. 39/39 cenários MAN prioritários automatizados, além de três smoke; não equivale a cobertura integral. Nenhum teste reexecutado na consolidação.
- Evidências preservadas: backups/solicitacao027C4-20261118-204444-492/ e backups/solicitacao027C4-rev2-20261118-210210-666/, traces isolados aprovados E2E-034 e E2E-035, trace da falha inicial, screenshot, contexto, relatórios HTML e logs. E2E-034 comprovou encerramento normal e reabertura do Chromium em quatro execuções, não falha abrupta. E2E-028 manteve fallback sintético; não comprova foco nativo. Permanecem limites de cobertura visual, acessibilidade, outros motores, backup integrado, segurança e desempenho.
- Preservar main local/origin/main e main remota, 274 não rastreados por caminhos e SHA-256; sem merge, force-push ou deploy. Commit e push exclusivos dos sete arquivos. Este registro antecede o commit; confirmar SHA e ponta remota pelo log posterior. Após confirmação, 027-C encerrada no escopo; 027-D somente com autorização específica, não iniciada. E e F pendentes; depois retomar 05.03.

## 22. Capturas-base e geometria — 027-D1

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

## 23. Consolidação 027-D1 — Auditoria visual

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

## Estados dinâmicos — 027-D2A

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

## Estados dinamicos — 027-D2B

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

## 027-D2C - auditoria dinamica local

- Base: commit 7efa5c25b463867d5743a93bdde295bb783881de (027-D2B consolidada), branch feature/backup-criptografado; main 14c64b474c6c02b1a83f3926dfcfb634c3a1be95 preservada. D2C: implementacao local sem commit, push, merge, deploy, alteracoes de src/, CSS, dependencia, configuracao, sete helpers ou baselines definitivas.
- Em 2026-11-19 22:59:37 -03:00: TypeScript e ESLint aprovados; E2E-085 isolado 1/1 com trace; nove D2C direcionados 9/9; npm run validate integral aprovado: 222/222 Node e 87/87 E2E, **309/309** no total; build e lint aprovados no validate. Log de execucao: C:\Projetos\gerador-cronogramas-sonoplastia\backups\solicitacao027D2C-20261119-222029-716\execucao.log.
- Novos testes tests/e2e/dynamic-history.spec.ts, E2E-079 a E2E-087, nos viewports desktop 1440x900, tablet 768x1024, mobile 390x844. Grupos: (1) busca/filtro do historico e selecao de versao antiga sem modificar o banco; (2) copia da versao selecionada e de todo o historico com verificacao de preservacao do original e independencia dos IDs; (3) remocao recuperavel, cancelamento, lixeira e restauracao, sem exclusao definitiva. Dados ficticios na UI, contexto Chromium descartavel, fixture de rede externa bloqueada, IndexedDB de observacao somente leitura, 1 worker, 0 retries e horario real.
- Evidencias: isolado 6 PNG, 1 JSON, 3 checkpoints; direcionado 54 PNG, 9 JSON, 27 checkpoints, 108 controles; integral 54 PNG, 9 JSON, 27 checkpoints, 108 controles. Hashes SHA-256 individuais e dimensoes PNG em manifestos JSON do backup. Geometria, breakpoint, estados desabilitados, hit-tests e erros JavaScript verificados; sem inferir WCAG, estetica, browser multiplataforma ou fonte efetiva. Capturas candidatas para auditoria humana posterior.
- Preservados 39 MAN, 7 helpers, 222 Node, 78 E2E anteriores, 18 achados VIS-001..008 e DYN-001..010, backups/relatorios/traces/capturas/JSON historicos, 274 arquivos nao rastreados, contrato v1.23, IndexedDB v6 e backup schema 5.
- Pendentes: revisao humana das capturas D2C e autorizacao especifica para consolidacao Git D2C; D2D, D3, D4, D5, 027-E (GitHub Actions/CI), 027-F, backup criptografado 05.03+, Cloudflare Pages, PWA, seguranca/desempenho. Nao iniciar D2D automaticamente.

## 027-D2C — Consolidação e auditoria visual (19/11/2026)

- Auditoria humana pós-validação: ZIP `cronossom-027D2C-evidencias.zip`, SHA-256 `33dad28767af9608d6fec440c27fd019d1c4da11571b72a8ec28247639da8f42`, com 128 entradas (63 originais: 54 PNG e 9 JSON; 63 anexos equivalentes, `.last-run.json` e `direcionado-audit-sha256.json`). Nove casos E2E-079..087, três viewports 1440×900, 768×1024, 390×844; 27 checkpoints, 108 medições de controles, zero overflow horizontal, zero erros geométricos ou `pageErrors` nos relatórios, 42 imagens PNG distintas e 12 duplicações exatas. Os controles com hit-test ficaram acessíveis nas capturas. Não são baselines oficiais nem certificação WCAG.
- Resultado dos testes (log local da execução de 19/11/2026): **222/222 Node e 87/87 E2E = 309/309**, build e lint aprovados, E2E-085 isolado com trace e nove cenários direcionados aprovados. Evidências e hashes do direcionado e do integral em `backups/solicitacao027D2C-20261119-222029-716`; o ZIP de auditoria cobre as capturas direcionadas, não substitui o log integral. Sem reexecução na consolidação.
- Histórico (079–081): cartões, pesquisas, filtro, estado sem resultados e seleção de versão antiga adequados nas três larguras. Duplicação (082–084): opção selecionada ou histórico ativo, conteúdo/IDs originais preservados e cópias identificáveis pelo número de versões, mas nome igual. Lixeira (085–087): exclusão recuperável, confirmação, cartão com versões preservadas e restauração acessíveis; nenhuma operação de exclusão definitiva foi exercitada nesta D2C.
- **DYN-011 (aberto, revisão UX D2D/D3):** em `trash-listed` o botão `Excluir permanentemente` recebe ênfase visual semelhante a `Restaurar cronograma`, apesar de ter consequência irreversível. Melhorar a diferenciação visual, mantendo a confirmação.
- **DYN-012 (aberto, revisão UX):** em `duplicate-selected-saved` e `duplicate-full-saved`, duas cópias de uma mesma origem recebem o título padrão `(Cópia)` mesmo tendo históricos distintos. Avaliar identificação sem alterar a semântica da duplicação.
- **DYN-013 (aberto, revisão mobile):** em 390 px o painel de purga antecede os cartões de lixeira e desloca `Restaurar cronograma` para baixo; avaliar hierarquia e compactação sem enfraquecer a segurança.
- **DYN-006 (reafirmado):** 12 pares de PNG idênticos reduzem diversidade das capturas; melhorar estratégia em 027-D5. **DYN-010 (reafirmado):** `BODY` registrado como elemento focado em dez checkpoints após transições; avaliar retorno de foco e teclado real na 027-D3, sem afirmar reprovação WCAG pelo JSON isolado.
- Permanecem **abertos** VIS-001, VIS-002, VIS-003, VIS-004, VIS-005, VIS-006, VIS-007, VIS-008 e DYN-001, DYN-002, DYN-003, DYN-004, DYN-005, DYN-006, DYN-007, DYN-008, DYN-009, DYN-010. Com DYN-011..013, total de **21 achados** em acompanhamento, sem correção de `src/` nesta consolidação.
- Consolidação restrita a `tests/e2e/dynamic-history.spec.ts` e cinco documentos, base/primeiro pai `7efa5c25b463867d5743a93bdde295bb783881de`, branch `feature/backup-criptografado`, main `14c64b474c6c02b1a83f3926dfcfb634c3a1be95` intacta. Preservados 274 untracked históricos, logs e relatórios D1/D2A/D2B, execução D2C, sete helpers e 39 MAN. Nenhum teste, staging alheio, alteração de produção, merge ou deploy.
- Ainda pendentes: **027-D2D** (purga e recuperação), **D3** (axe-core/acessibilidade), **D4** (Firefox/WebKit e locale), **D5** (regressão e baselines), **027-E GitHub Actions/CI**, **027-F** (auditoria transversal); depois 05.03+ integração do backup criptografado, publicação Cloudflare Pages, PWA/offline, segurança e desempenho finais. D2D não foi iniciada nesta consolidação.

## 027-D2D - operacoes criticas e recuperacao dinamica local

- Base: commit 9577b6661a77e5bca7b4463bd09e01b291597ecc (D2C consolidada) em feature/backup-criptografado, com main remota 14c64b474c6c02b1a83f3926dfcfb634c3a1be95 preservada. D2D executada localmente, sem commit/push/merge/deploy e sem alterar src/, CSS, configuracoes, dependencias, os sete helpers ou baselines visuais.
- Em 2026-11-20 19:05:27 -03:00: TypeScript e ESLint aprovados; E2E-094 isolado 1/1 com trace; nove E2E D2D 9/9 direcionados; npm run validate integral: 222/222 Node e 96/96 E2E, **318/318** no total; build e lint aprovados. Log: C:\Projetos\gerador-cronogramas-sonoplastia\backups\solicitacao027D2D-20261120-182021-480\execucao.log.
- Criado tests/e2e/dynamic-critical.spec.ts com E2E-088..096 em 1440x900, 768x1024 e 390x844. Tres grupos: (1) selecao e revisao da exclusao definitiva de cronograma, cancelamento e confirmacao com preservacao dos demais registros; (2) selecao mista de cronograma excluido e versao excluida individualmente, confirmacao e preservacao de dados nao selecionados; (3) listagem, cancelamento de recuperacao e copia independente de rascunho persistido, preservando original e historico. Operacoes executadas exclusivamente na base descartavel do teste, com dados ficticios.
- Evidencias: isolado 6 PNG, 1 JSON, 3 checkpoints; direcionado 54 PNG, 9 JSON, 27 checkpoints, 81 controles; integral 54 PNG, 9 JSON, 27 checkpoints, 81 controles. Hashes individuais e dimensoes dos PNG em manifestos JSON do backup. Geometria, breakpoint, controles desabilitados, hit-test e pageErrors conferidos; capturas candidatas a auditoria humana sem presumir WCAG, revisao estetica, automacao multibrowser ou baseline definitiva.
- Preservados: 39 MAN; 7 helpers; 222 Node + 87 E2E anteriores; 21 achados VIS-001..008 e DYN-001..013, incluindo DYN-010 sobre foco; snapshots e arquivos historicos de D1/D2A/D2B/D2C; 274 untracked anteriores; v1.23, IndexedDB v6, schema de backup 5. Sem descarte de arquivos.
- Pendentes: auditoria visual humana das capturas D2D e consolidacao Git somente sob autorizacao; D3 acessibilidade/axe-core, D4 Firefox/WebKit, D5 regressao visual, 027-E GitHub Actions/CI, 027-F auditoria transversal, backup 05.03+, Cloudflare Pages, PWA e auditorias finais de seguranca/desempenho. Nao iniciar outras subetapas automaticamente.

## 027-D2D - auditoria final das evidencias e revisao visual

- Data da auditoria: 2026-11-20. Escopo: testes E2E-088..096, em 1440x900, 768x1024 e 390x844, sem alteracoes de codigo de producao.
- Integridade por execucao: direcionada e integral verificadas separadamente, cada uma com 9/9 JSON, 54/54 PNG, 27 checkpoints, 81 controles, zero divergencias e resultado consistente.
- Pacote de revisao visual: cronossom-027D2D-auditoria-integral-20261120-195530-480-e7767b6f.zip, com 3.485.250 bytes e SHA-256 729928F31C50F1E9311B8B41F5CA8D5A12175E8D93A779B67623038F9152B694. Foram conferidas suas 64 entradas: 54 PNG, 9 JSON de evidencias e 1 manifesto.
- Revisao visual: examinadas as 54 capturas. Nao foi identificado defeito estrutural bloqueante nas telas capturadas. Relatorios indicaram zero pageErrors e zero problemas geometricos registrados. Isso nao constitui homologacao WCAG, auditoria de teclado completa, teste multibrowser ou aprovacao estetica definitiva.
- Achados para acompanhamento: diferenca entre formatos de data MM/DD/AAAA e DD/MM/AAAA (DYN-004/D4); pluralizacao inadequada em confirmacoes de exclusao, como "1 cronograma(s)"; capturas repetidas, incluindo estados de recuperacao com viewport identico (DYN-006/D5); foco BODY observado em listagens de recuperacao (DYN-010/D3); carregamento de fonte a investigar (VIS-008). Nenhuma correcao implementada nesta atualizacao.
- Integridade do teste: tests/e2e/dynamic-critical.spec.ts, SHA-256 78818869479E8AA96A7E711EB495DFB1C791E60E448146C61B370B6CEAFE2C9C. Playwright --list confirmou nove testes gerados dinamicamente, E2E-088..096. Permanecia nao rastreado antes desta atualizacao documental.
- Resultados historicos da execucao D2D: 222/222 testes Node e 96/96 E2E, total de 318/318, alem de build e lint aprovados. Os testes nao foram reexecutados durante a revisao visual e documental.
- Pendencias: revisar o estado final dos seis arquivos e obter autorizacao especifica antes de stage, commit ou push. Preservar todos os achados VIS/DYN anteriores. Proximos marcos: 027-D3 acessibilidade, D4 Firefox/WebKit/locale, D5 baselines visuais, 027-E CI, 027-F auditoria transversal; depois backup 05.03+, PWA/offline e validacoes finais.

## Reconciliação de arquitetura e automação — 027-F (21/11/2026)

- Stack de produção: React + Vite + TypeScript, IndexedDB v6, contrato de backup schema 5; crypto/validador isolados têm testes, mas **exportação/importação integradas, conflitos, atomicidade e homologação criptográfica permanecem pendentes (05.03-05.10)**.
- Testes: oito suítes Node (222 casos); 16 arquivos Playwright `.spec.ts`, aproximadamente 161 casos estimados pela composição dos specs, sem execução integral única nesta etapa. Configuração E2E local `127.0.0.1:5196`, Playwright 1.65.1, contextos descartáveis e bloqueio de requisições externas pela fixture.
- D3A/D3B: axe-core e navegação por teclado com escopo dirigido (18 telas-base finais sem violações axe relatadas; isso não é certificação WCAG). D4A: Firefox e WebKit em oito cenários dirigidos, desktop e mobile; locale `pt-BR` / `America/Belem`; não é matriz completa de compatibilidade.
- D5/D5C/D5D: 18 referências visuais Chromium **Windows** geradas/comparadas, seis testes de alcance após rolagem móvel, fontes Inter Variable e Anton servidas localmente, três testes de glifos/fontes CDP. As PNG pós-fontes ainda não foram homologadas esteticamente por revisão humana independente.
- 027-E CI: `.github/workflows/cronossom-ci.yml` com `push` feature, PR e despacho manual; Ubuntu 24.04, Node 24, `npm ci --ignore-scripts`, build, 222 Node, lint, Chromium e **9 E2E selecionados**; execução [#44959621355](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/44959621355) `success`. Não executa a suíte Playwright completa, Firefox/WebKit ou comparações de PNG Windows no Linux. Sem deploy, integração com Cloudflare, secrets ou backend.
- 027-F: inventário e triagem de 21 achados registrados em `docs/TESTES.md`; decisões e especificação v1.23 preservadas. Etapa seguinte funcional, após encerramento da consolidação: **05.03 exportação JSON consistente**.

## 05.03 — Exportacao consistente em JSON (validacao local)

- **Situação:** implementada e aprovada localmente no escopo testado; revisão de diff, auditoria visual da tela Configurações e eventual commit/push ainda pendentes. Base `adc2cf99b382f6f3ff6ac0c1fb559d8c82a6bbd8` em `feature/backup-criptografado`. Nenhum commit, push, merge ou deploy feito por esta atividade.
- **Integridade:** `src/backup/exportBackup.ts` obtém `schedules`, `versions`, `customTemplates` e `drafts` numa única transação IndexedDB `readonly`, preservando registros ativos e excluídos, versões, snapshots históricos, conteúdos e rascunhos; valida documento com schema 5 antes do download. Não lê `sessionStorage` nem altera o banco.
- **Interface:** `src/App.tsx` disponibiliza botão **Exportar backup JSON**, aviso explícito de conteúdo sem criptografia e mensagens de status/erro. A mensagem de sucesso significa download solicitado, não prova que o usuário guardou o arquivo. Importação, conflitos, atomicidade de restauração e criptografia continuam fora desta etapa.
- **Testes locais (relatos do PowerShell):** `npm run build` aprovado; `npm test` **225/225** (três novos casos Node: vazio, lixeira/versões/modelos/rascunhos sem escrita, rejeição de registro inválido); `npm run lint` aprovado. Primeiro Playwright com timeout padrão de 30s: 1/2, falha ao abrir `page.goto('/')` antes da exportação; reteste com `--timeout=120000`: **2/2** em 52,6s. Timeout de **120s definido apenas em `tests/e2e/backup-export-0503.spec.ts`** e dois testes novamente executados sem override global; resultado efetivo disponível no log local de finalização.
- **Limites:** E2E executados em Chromium desktop 1440x900 e mobile 390x844, em perfis descartáveis com dados fictícios; não é execução integral da suíte, validação de dados reais, certificação WCAG ou validação do fluxo de importação. A tela Configurações mudou; snapshots D5 em Windows podem precisar de revisão/rebaseline sob autorização separada. Não modificar automaticamente as 18 PNG históricas.
- **Sequência:** 05.04 análise de arquivos/conflitos, 05.05 resolução manual, 05.06 importação atômica, 05.07–05.08 criptografia, 05.09 regressões/segurança e 05.10 consolidação seguem pendentes. Preservar schema 5, IndexedDB v6, especificação v1.23, DEC-048, `main`, backups e 274 arquivos históricos não rastreados.

## 05.04 — Analise de arquivos e conflitos (validacao LOCAL)

- Escopo aprovado: ler JSON comum somente no dispositivo, validar o backup completo e o schema de origem 1–5, normalizar usando `validateBackupDocument`, ler as quatro colecoes locais no snapshot readonly de `createBackupDocument`, classificar por colecao e ID (novos, identicos e conflitantes) sem alterar nenhum registro. A ordem das propriedades de objetos nao constitui conflito; textos literais, arrays, timestamps, omissoes e snapshots diferentes constituem.
- Interface: `src/BackupAnalysisPanel.tsx` em Configuracoes permite selecionar arquivo, exibir totais das quatro colecoes e ate 20 IDs de conflito; nao mostra valores pessoais, nao envia arquivo a servico externo e nao oferece confirmacao de importacao. Arquivo malformado ou backup estruturalmente invalido causa erro e nenhuma escrita. O modulo `src/backup/analyzeBackup.ts` e a tela usam apenas leitura local; arquivos criptografados ainda nao sao aceitos.
- Testes previstos e executados pelo instalador local, mediante resultado de sucesso no log: `npm run build`, `npm test` (6 novos casos: vazio, quatro colecoes identicas incluindo lixeira, novos/conflitos, ordem de chaves e texto literal, legado sem rascunhos locais afetados, invalidos), `npm run lint` e `playwright test tests/e2e/backup-analysis-0504.spec.ts` (2 cenarios Chromium desktop/mobile). Contagem total esperada apos aprovacao: 231 Node (8 suites), 18 specs Playwright; cobertura E2E dirigida, nao integral.
- Integridade: confrontar ID dentro de cada colecao, nao presumir identidade por nome/data; schema legado sem drafts nunca apaga rascunhos locais. Sem novas regras definitivas de limite de tamanho; limites, resolucao manual, confirmacao, deteccao de mudancas concorrentes e gravacao atomica serao revalidados/implementados nas fases 05.05–05.06.
- Pendente: revisao do diff completo e revisao visual da pagina Configuracoes; nenhum commit, push, merge, deploy, importacao ou alteracao das 18 baselines D5 foi efetuado nesta atividade. Commit-base remoto `9270e429bececfafc6df851997325d186ce1e7f6`, 05.03 com CI #44971104032 aprovada. Preservar a especificacao v1.23, DEC-048, IndexedDB v6, schema 5, formato de backup 1, `main`, backups locais e arquivos historicos nao rastreados.

## 05.05 — Resolução manual de conflitos (validação LOCAL)

- **Escopo:** escolhas individuais explícitas por conflito, entre manter registro local e usar o registro do backup. Sem escolha, o dado local permanece protegido e não há conclusão da prévia; nenhuma gravação, importação ou substituição ocorre nesta etapa.
- **Comparação:** `src/backup/resolveBackupConflicts.ts` fornece modelo puro de decisões; `src/backup/analyzeBackup.ts` expõe campos divergentes com trechos limitados e comparação canônica sem confundir ordem de chaves. A interface em `src/BackupAnalysisPanel.tsx` permite revisar diferenças sob demanda e concluir somente quando TODOS os conflitos tenham escolha explícita. As decisões ficam apenas em memória e são zeradas ao selecionar outro arquivo.
- **Evidências locais (PowerShell):** build TypeScript/Vite, 239 testes Node (8 novos da 05.05), ESLint e 2 E2E Chromium da 05.05 executados e aprovados antes deste registro. E2E usa apenas perfis descartáveis com dados fictícios (desktop/mobile); não é a suíte integral.
- **Limites:** concluir a prévia não confirma importação nem grava decisões para uso futuro. A 05.06 deve reler e validar arquivo e banco, revalidar alterações concorrentes/limites, colher confirmação explícita e aplicar atomicamente. Sem limites definitivos de arquivo/memória, criptografia integrada, benchmark, certificação WCAG ou rebaseline D5 nesta etapa.
- **Integridade:** base `be0d9a0e9281f19cb22dd4c54168a825e8dd4af7`, branch `feature/backup-criptografado`; 274 históricos não rastreados preservados, backups locais íntegros; commit/push/merge/deploy **não executados**. Revisão de diff e revisão visual pós-alteração de Configurações pendentes; preservadas especificação v1.23, DEC-048, IndexedDB v6 e schema 5.

## 05.06 — Importacao atomica e limites (validacao LOCAL)

- **Escopo autorizado:** importar backup JSON schema 1–5 apenas após análise, escolhas explícitas em todos os conflitos, revisão e confirmação adicional; nenhuma substituição automática. JSON comum não criptografado, sem integração do envelope criptográfico nesta etapa.
- **Integridade:** `src/backup/importBackup.ts` revalida o arquivo, compara a identidade do documento com a prévia e revalida todas as quatro coleções locais dentro de uma única transação `readwrite` do IndexedDB. Se o estado mudou, aborta sem dados parciais; falha de escrita também aborta a transação. Preserva registros locais ausentes no backup e ignora entradas idênticas; novos são adicionados e conflitos só são substituídos com escolha explícita de usar backup.
- **Limites:** arquivo JSON até 16 MiB em UTF-8, verificado antes de leitura pela interface e novamente pelo importador; resultado mesclado limitado a 10 cronogramas ativos e 10 versões ativas por cronograma. Lixeira preservada. Legados 1–4 sem rascunhos não excluem os drafts locais. Schema 5, IndexedDB v6, especificação funcional v1.23 e DEC-048 inalterados. Nenhuma alteração ao módulo criptográfico.
- **Interface:** `src/BackupAnalysisPanel.tsx` exige revisão explícita, escolha em cada conflito, checklist de confirmação adicional e botão final; apresenta os totais após sucesso e erro claro em caso de concorrência. A importação não cria backup automático; usuário é avisado antes. Backups criptografados continuam pendentes (05.07–05.08).
- **Testes locais condicionantes:** `npm run build`, `npm test` (esperados 250, com 11 novos casos 05.06: confirmação, quatro coleções, mesclagem, conflitos, concorrência, arquivo modificado, limite 10/10, aborto atômico, limite 16 MiB, legado/drafts), `npm run lint` e 2 E2E Chromium descartáveis da 05.06. Declarar aprovação somente se o script concluir sem falhas; não representa certificação de segurança, performance/cross-browser, suíte E2E integral ou revisão visual D5.
- **Git:** branch `feature/backup-criptografado`, base `8721f5cf50a2c787e11f123b2d0e16a57deb24b4`; 9 rastreados e 2 novos previstos. Sem commit, push, merge, deploy, atualização de `main` nem rebaseline visual nesta implementação. Preservar backups e 274 arquivos históricos não rastreados. Antes do Git, revisar o diff exato e obter autorização própria.

## 05.07 — Exportação criptografada (validação LOCAL)

- **Escopo:** integração local do `src/backup/crypto.ts` existente à exportação na página Configurações. Exportação JSON comum e importação JSON manual da 05.06 permanecem independentes. A importação de envelopes criptografados **não** é implementada nesta etapa; será tratada na 05.08.
- **Implementação:** `src/backup/exportEncryptedBackup.ts` captura as quatro coleções numa transação readonly validada, cifra o documento schema 5 com `encryptBackup` (AES-GCM-256, IV aleatório de 96 bits, autenticação 128 bits, PBKDF2-HMAC-SHA-256/600.000 iterações, salt aleatório de 16 bytes) e serializa envelope de formato 1 em JSON. O arquivo criptografado contém apenas o envelope, não o documento em texto claro; plaintext limitado a 16 MiB e envelope limitado a 24 MiB pelo módulo criptográfico existente. Não modifica IndexedDB v6, schema 5, formato de envelope 1, especificação v1.23, DEC-048 ou parâmetros criptográficos.
- **Interface:** senha de 12 a 1.024 caracteres, confirmação coincidente, execução explícita e estado de processamento; senha/confirmação não são persistidas e são apagadas do estado React ao finalizar a tentativa. Senha esquecida não pode ser recuperada. O site solicita o download; o usuário deve confirmar que o arquivo foi salvo. Importação criptografada indisponível; recurso permanece em desenvolvimento e sujeito a testes de segurança 05.09.
- **Validação local condicionante:** executar `npm run build`, `npm test` (254 Node, 4 novos de 05.07), `npm run lint` e 2 E2E Chromium desktop/mobile em contextos descartáveis. Os testes devem comprovar round-trip com senha correta, segredo ausente do envelope, salt/IV novos, rejeição de senha incorreta e adulteração, ausência de escrita em IndexedDB, senha inválida, download e requisitos da interface. Somente declarar aprovação após resultados reais.
- **Proteções e pendências:** base Git `980a465d3687f826627619772f8070ae2639c77f` em `feature/backup-criptografado`; sem commit, push, merge, deploy, atualização de `main`, baselines visuais D5 ou 274 arquivos históricos. Revisão do diff e autorização separada para Git. Recuperação em outro dispositivo, benchmarks, suíte E2E integral, cross-browser, acessibilidade ampla e verificação de segurança 05.09 ainda pendentes. Não declarar segurança certificada nem uso em produção.
## Checkpoint 05.08 — importação criptografada local (22/11/2026)

- CI 05.07 remota: #45036051124, `completed/success`, commit `5bf742d`, 9 E2E seletivos Chromium, build, Node e lint aprovados.
- Envelope 1 e parâmetros criptográficos existentes permanecem intactos. `importEncryptedBackup.ts` autentica com `decryptBackup`, limita a 24 MiB de envelope e 16 MiB de JSON recuperado; reutiliza análise/validação, conflitos e a transação IndexedDB atômica `importBackupJson` da 05.06.
- Senha apagada do estado da interface após tentativa. Conteúdo recuperado permanece na memória React apenas durante prévia/importação. Não há backend, envio de senha nem armazenamento persistente de chave. Confirmação explícita independente antes de importar.
- Integração local condicionada a testes e revisão. Regressões completas, benchmark PBKDF2, D5 visual e segurança ampliada são 05.09; nenhum merge/deploy.

## 05.08 — RESULTADO LOCAL COMPROVADO (22/11/2026)

Implementacao 05.08 verificada localmente em 22/11/2026: envelope cifrado autenticado pelo modulo existente e submetido ao validador schema 5, previa de conflitos e importacao atomica em IndexedDB v6. Resultados: build, 258 testes Node, lint e 2 E2E especificos aprovados. Nenhuma mudanca nos parametros AES-GCM/PBKDF2 ou no formato do envelope. CI remota e auditoria de seguranca 05.09 pendentes.

## 05.10 - Checkpoint documental apos CI 05.09 (22/11/2026)

**Fluxo existente:** a exportacao JSON produz arquivo portavel; a exportacao cifrada gera envelope de backup protegido por senha a partir da mesma colecao logica de dados. A importacao JSON/cifrada realiza validacao e previa, apresenta conflitos, exige escolhas e confirmacao explicita antes de aplicar alteracoes atomicas ao IndexedDB. Mantidos schema 5, IndexedDB v6, envelope 1 e os parametros de criptografia previamente registrados na 05.07/05.08.

**Interface e regressao:** a 05.09 refinou CSS do painel de configuracoes/backup, eliminou overflow horizontal diagnosticado no mobile, atualizou 3 baselines D5 de settings apos revisao; 18/18 D5 aprovados em Windows. CI seletiva GitHub Actions [#45093674143](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/45093674143) no commit `2a811a7` `completed/success`.

**Fronteira funcional:** IndexedDB guarda os dados locais mas nao garante que o shell React seja carregado sem rede. A etapa 06 avaliara opcionalmente PWA (manifest, instalabilidade, service worker e cache offline) e riscos de atualizacao/cache; nao alterar implementacao ou decisoes nesta 05.10. Cloudflare Pages e hospedagem pretendida, nao publicada. Nao ha backend ou sincronizacao automatica na primeira versao.

## Etapa 06 — DEC-049: site convencional na primeira versão (22/11/2026)

**Arquitetura definida para v1.24:** aplicação React/Vite/TypeScript estática, acessada pelo navegador, sem registro ou cache offline como requisito da primeira versão. Dados locais permanecem no IndexedDB v6; exportação/importação JSON e criptografada preservadas (schema 5 e envelope 1). A disponibilidade dos dados não garante que o frontend carregue sem conexão; reinstalação, limpeza de dados ou troca de navegador não geram sincronização automática.

**Não alterar nesta etapa:** código de aplicação, dependências, service workers, manifest, armazenamento, criptografia, D5, hosting ou infraestrutura. A etapa 07 validará os fluxos já implementados e registrará riscos restantes; qualquer publicação exige autorização separada.

**Gate visual final obrigatório:** após a avaliação técnica preliminar (07.06), reservar a 07.07 para refinamento estético com identidade própria e sem soluções visuais genéricas ou "AI slop"; na 07.08, revalidar responsividade, acessibilidade, regressões e referências visuais após mudanças autorizadas; na 07.09, exigir aceite visual e go/no-go final antes de solicitar autorização de deploy.


## Atualização de homologação — 29/11/2026 (PRE-01 a PRE-04)

A entrega continua sendo site estático React/Vite, local-first, sem backend/login/PWA obrigatório. PRE-02/03 acrescentaram arquivos públicos e páginas HTML independentes em /termos/, /privacidade/ e /cookies/, rodapé com links em nova aba para preservar a sessão e 404 estática. Cloudflare Pages é a hospedagem prevista, ainda não validada; o 404 na raiz altera o fallback de SPA, adequado à navegação atual por estado. IndexedDB não é criptografado pelo backup protegido. Cookies e telemetria de hospedagem dependem da configuração efetiva; não foi introduzido rastreamento nem banner artificial nas intervenções. A versão do build, URLs absolutas e CSP final permanecem pendentes.
