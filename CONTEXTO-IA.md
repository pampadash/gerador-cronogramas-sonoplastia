# CONTEXTO-IA — CRONOSSOM | Gerador de Cronogramas para Sonoplastia

> Documento operacional para continuidade do desenvolvimento com ChatGPT.
> Atualizar ao concluir cada etapa, mediante autorização de escrita. Consultar antes de modificar o projeto.
> Consolidação: 13/11/2026 — edição histórica, validações e retomada do editor (solicitações 002 e 003).

## 1. Identificação

- Repositório privado: `pampadash/gerador-cronogramas-sonoplastia`
- Diretório local: `C:\Projetos\gerador-cronogramas-sonoplastia`
- Branch de trabalho: `feature/backup-criptografado`; branch principal: `main`.
- Base de código anterior: `a8297145333f81a924e70a80b606271af891e57d` (04/11/2026); contexto anterior `2d2652a` (solicitação 001). Consultar a ponta da branch para confirmar o commit de consolidação 003.
- Especificação funcional aprovada: **v1.20**. Avaliar v1.21 somente após concluir e validar a grande etapa do editor.
- Stack: React, Vite, TypeScript, CSS próprio; IndexedDB **v4** no código; schema de backup **2**.
- A consolidação 003 inclui três arquivos de código e três documentos; não altera o schema, dependências ou requisitos funcionais.

## 2. Objetivo do projeto

Aplicação web local-first/offline para criar, editar, reutilizar e organizar cronogramas de sonoplastia da IASD, com formatação pronta para WhatsApp. Sem login obrigatório, backend remoto, sincronização automática, envio automático ao WhatsApp ou geração por IA no escopo inicial. PWA/offline ainda requer implementação e validação.

## 3. Regras obrigatórias de trabalho

1. Responder em português do Brasil, com instruções diretas e organizadas; usar recursos visuais/interativos quando úteis.
2. Planejar antes de implementar quando houver decisões pendentes; trabalhar em etapas pequenas, uma alteração por vez.
3. Inspecionar o conteúdo real antes de modificar arquivos; preservar alterações locais e não relacionadas.
4. Criar backup antes de alterações em arquivos existentes; para esta atualização remota exclusiva, a versão anterior do documento permanece recuperável pelo commit-base no Git.
5. Usar comandos exatos para Windows PowerShell; preferir substituições pontuais a sobrescritas completas, conforme o fluxo acordado.
6. Nunca usar `git reset`, `git clean`, `git checkout` ou `git restore` para descartar alterações; nunca usar `git add .` ou incluir arquivos sem revisar seu escopo.
7. Não afirmar que testes, build, lint ou validações manuais passaram sem evidência de execução.
8. Leituras do repositório estão autorizadas. **Qualquer escrita ou outra alteração exige autorização prévia específica do usuário**, inclusive atualização de documentos, commits, pushes, branches e PRs. Permissão técnica do conector não equivale à autorização. Não inferir autorização de escrita a partir de pedidos genéricos para adiantar o trabalho.
9. Não publicar, fazer deploy, alterar infraestrutura/visibilidade ou conectar serviços sem autorização específica.
10. Atualizar este documento ao concluir marcos relevantes: estado, escopo, arquivos, decisões, evidências, pendências e próxima ação. Fazer commit/push somente quando autorizados, com arquivos revisados e intencionalmente selecionados.
11. Distinguir implementação observada, resultado histórico relatado, hipótese, pendência e validação efetivamente executada.
12. Antes de editar código, conferir também o estado local do usuário quando houver trabalho no computador que não esteja no GitHub. Não presumir que o repositório remoto contém alterações não enviadas.

## 4. Decisões vigentes importantes

- Não existe conceito de versão finalizada, status, indicador ou proteção especial associada. Todas as versões seguem as mesmas regras (DEC-043). Edição histórica deve preservar a origem.
- Preservar funcionamento local-first/offline, dados, backups e alterações não relacionadas. Não descartar conteúdo nem sobrescrever dados silenciosamente.
- Modelos oficiais protegidos conforme as regras vigentes. Alterar modelos personalizados não pode modificar cronogramas existentes.
- Autosave de rascunho separado da criação explícita de versões históricas; atraso implementado de 750 ms.
- Limites: 10 cronogramas ativos e 10 versões ativas por cronograma; lixeira sem exclusão automática por tempo.
- Identidade visual aprovada: CRONOSSOM, direção A clean e funcional, azul, responsiva. Não alterar a marca sem autorização.
- Cloudflare Pages é a hospedagem pretendida, não autorizada para integração ou publicação.
- Backup criptografado isolado não equivale a segurança validada do fluxo completo.

Consultar `README.md`, `docs/DECISOES.md`, `docs/ARQUITETURA-TECNICA.md`, `docs/ESPECIFICACAO-FUNCIONAL.md` e `docs/TESTES.md`. Documentos normativos e decisões recentes orientam requisitos; código e histórico Git comprovam implementação. Divergências devem ser explicitadas, não resolvidas silenciosamente.

## 5. Estado observado — 13/11/2026

### Etapa 03 — Editores, modelos personalizados e conversão

O commit `a829714` concluiu o desacoplamento do formatador e incorporou texto livre e alterações de persistência. A etapa ampla do editor ainda não terminou.

- `src/formatter/whatsappFormatter.ts`: removidos imports de `TemplateId` e `officialTemplates`; tipos `FormatterBlock` e `FormatterTemplate`; recebe modelo diretamente. Cabeçalhos de sábado/domingo mantidos; outros modelos usam `template.name`. Ainda existem regras específicas dos modelos oficiais e tipos de bloco limitados; entrada genérica não significa suporte completo a todas as regras de modelos personalizados.
- `src/App.tsx`: editor visual dos modelos oficiais, modo de texto livre, alternância de modo, prévia conforme o editor ativo e cópia para WhatsApp. `CreatePage` e `TemplatesPage` ainda dependem de `TemplateId` (sábado/domingo); a tela de modelos informa que criação e edição de personalizados ainda não estão disponíveis.
- `src/storage/useDraftAutosave.ts`: recebe `freeText` e `activeMode`; persiste os dois conteúdos no rascunho e separa o histórico da edição. Identidade do rascunho atualmente vinculada à sessão e ao modelo.
- `src/storage/database.ts`: IndexedDB v4; rascunho editável com `contents.visual`, `contents.freeText` e `activeMode`. Teste de migração v2 → v4 existente. Preservar compatibilidade com dados anteriores.
- `tests/formatter/whatsappFormatter.test.ts`: teste de modelo personalizado adicionado (modelo genérico vazio; verifica cabeçalho). Não comprova todas as regras de blocos personalizados.
- `tests/storage/database.test.ts`: 30 testes definidos; inclui migração v2 → v4.

### Auditoria estática — pontos identificados

| ID | Observação | Estado |
| --- | --- | --- |
| E01 | `CreatePage` é remontado quando o modelo muda (chave React inclui modelo/sessão); o autosave usa identidade por modelo/sessão. O texto livre pode deixar de aparecer ao selecionar modelo. | Risco identificado; reproduzir em navegador antes de classificar como bug. |
| E02 | Alternância de modo não executa conversão: não há reconhecimento, comparação, revisão ou preservação de trechos não reconhecidos no fluxo atual. | Lacuna observada em relação à seção 6 da v1.20. |
| E03 | Persistência possui registros de modelos personalizados, porém a interface só seleciona modelos oficiais. O conteúdo visual do cronograma guarda ID/valores/blocos removidos, não uma cópia da definição; deve-se preservar cronogramas ao alterar o modelo. | Implementação parcial; investigar contrato e estratégia de preservação antes de alterar schema. |
| E04 | Botão de nova versão chama diretamente `saveNewVersion`, sem revisão explícita dos campos obrigatórios vazios prevista na seção 8.2. | Lacuna observada no fluxo de revisão; a criação em si é acionada pelo usuário. |

Não tratar os riscos estáticos como falhas reproduzidas. A auditoria não foi uma validação integral de interface ou segurança.

### Solicitações 002 e 003 — edição histórica (13/11/2026)

- A edição histórica iniciada localmente em `App.tsx` e `SchedulesPage.tsx` apresentava 12 erros TS2304. A solicitação 002 autorizou a correção local desses dois arquivos e de `src/storage/useDraftAutosave.ts`, sem commit ou push.
- A primeira tentativa do script de correção foi interrompida antes de modificar arquivos por divergência de uma linha em branco; a revisão 2 foi aplicada com sucesso. Backups dos três arquivos: sufixo `.backup-solicitacao002-20261113-221341-805`.
- `App.tsx`: inicia sessão de edição histórica via `prepareHistoricalDraft`; persiste seleção do modelo e sessão ativa no sessionStorage; delega a restauração ao editor/autosave.
- `SchedulesPage.tsx`: botão de edição da versão selecionada, callback assíncrono, estado de abertura e mensagem de erro.
- `useDraftAutosave.ts`: prepara sessão vinculada ao cronograma e à versão de origem, verifica disponibilidade, restaura o conteúdo histórico e evita criação silenciosa de outro cronograma quando o vínculo histórico está indisponível. Não houve alteração do schema IndexedDB ou das dependências.
- Diff de código revisado: três arquivos, 119 inserções e 11 remoções.
- Validação local relatada em 13/11: `npm run build` aprovado (Vite 8.3.4, 1,02 s); `npm test` 100/100, 0 falhas (9,125 s); `npm run lint` sem erros reportados; `git diff --check` sem erros reportados, com avisos LF/CRLF.
- Validação manual em ambiente de teste Vite `localhost:5174`: 15 verificações aprovadas (10 editor visual, 5 texto livre). Recuperação da versão selecionada, autosave sem versão extra, retorno ao rascunho visual, nova versão no mesmo cronograma e preservação das versões de origem. Nenhuma falha relatada. Ver `docs/TESTES.md`, MAN-08.
- DEC-039 implementada e aprovada nos cenários executados; ainda não há cobertura integrada completa do hook React, troca de modelo, mudança de data, limites ou conflitos. Não considerar todo o histórico concluído.
- Solicitação 003: autorização explícita para atualizar este arquivo, `docs/TESTES.md` e `docs/DECISOES.md`, criar commit exclusivamente desses documentos e dos três arquivos de código acima, e enviar à branch de trabalho. Preservar backups e demais arquivos. Consultar Git para confirmar o SHA e a sincronização desse marco; não presumir push concluído com base apenas neste registro.

## 6. Evidências e estado Git

- Branch de trabalho confirmada no GitHub em 12/11/2026: `feature/backup-criptografado`; commit-base `a829714`, mensagem: refactor: conclui desacoplamento do formatador, texto livre e atualiza testes com 100% de aprovação.
- O commit-base alterou `src/App.tsx`, `src/formatter/whatsappFormatter.ts`, `src/storage/database.ts`, `src/storage/useDraftAutosave.ts`, `tests/formatter/whatsappFormatter.test.ts` e `tests/storage/database.test.ts`.
- Especificação v1.20 confirmada no README e no documento funcional. O contexto anterior indicava v1.15; a arquitetura ainda indica IndexedDB v3, enquanto o código indica v4. Corrigir documentação normativa em etapa autorizada, sem antecipar v1.21.
- Total de **100 testes definidos**, contado estaticamente nos seis arquivos configurados em `package.json`: criptografia 14, validador de backup 30, modelos oficiais 9, formatador 13, URLs de vídeo 4, banco 30.
- Resultado histórico relatado em 04/11: 100 testes aprovados após a etapa de editor/formatador. O registro anterior deste documento comprovava 99 testes, build e lint aprovados, e `git diff --check` sem erros de whitespace (avisos LF/CRLF). README e demais documentos ainda registram 99 ou 86 em diferentes revisões.
- A auditoria de 12/11 não executou testes. Em 13/11, a validação local da solicitação 002 aprovou 100 testes, build, lint e 15 verificações manuais. Revalidar após novas alterações.
- Estado local inspecionado em 13/11: após a sincronização de `2d2652a`, os três arquivos de código da solicitação 002 estavam modificados, sem arquivos preparados no índice. Existem backups, LEIA-ME.txt e assets não rastreados a preservar. Consultar o estado atual antes de novas alterações.

### Registro anterior preservado

Antes do commit `a829714`, a inspeção de 04/11 registrava `3d0d04f` (remoção de finalização) e alterações locais nos seis arquivos acima. Backups então criados:
- `src/formatter/whatsappFormatter.ts.backup-formatador-20261104-141754`
- `src/App.tsx.backup-formatador-20261104-141939`
- `tests/formatter/whatsappFormatter.test.ts.backup-formatador-20261104-142049`

Havia outros backups, `LEIA-ME.txt` e assets não rastreados; a listagem local de 13/11 confirmou sua presença. Preservar todos; não incluir automaticamente em commits. A versão anterior deste documento está disponível no commit-base `a829714` (blob `0dfcfeb9ea2a114279c667a8aeb208a7a488ab15`).

## 7. Próximas ações — plano de trabalho proposto

Subdivisão operacional da etapa 03 da seção 14 da especificação v1.20, registrada em 12/11. Não representa novos requisitos ou autorização automática de implementação.

| ID | Tarefa | Estado |
| --- | --- | --- |
| 03.01 | Desacoplar o formatador | Implementado |
| 03.02 | Adicionar modo de texto livre | Implementado; validação integrada pendente |
| 03.03 | Validar e consolidar preservação dos dois modos | **Próxima tarefa** |
| 03.04 | Generalizar a estrutura de modelos | Pendente |
| 03.05 | Implementar gestão de modelos personalizados | Pendente |
| 03.06 | Integrar modelos personalizados ao editor | Pendente |
| 03.07 | Implementar conversão revisável e não destrutiva | Pendente |
| 03.08 | Consolidar revisão e salvamento | Pendente |
| 03.09 | Executar testes de integração e regressão | Pendente |
| 03.10 | Consolidar documentação e avaliar v1.21 | Pendente |

### Retomada imediata: 03.03

A correção intermediária da edição histórica (002) foi validada nos cenários executados. Após confirmar o commit/push da solicitação 003, retomar E01 sem presumir que a preservação dos modos esteja resolvida.

1. Conferir ponta da branch e estado local do usuário (`git status --short --branch` e `git log -5 --oneline`).
2. Revisar `App.tsx` e `useDraftAutosave.ts` no escopo de identidade da sessão, troca de modelo, alternância e restauração dos dois conteúdos.
3. Reproduzir E01 com dados fictícios: começar sem modelo em texto livre; digitar conteúdo; selecionar um modelo; alternar os modos; retornar ao rascunho e verificar preservação após reabrir. Testar também troca de sábado/domingo, separação por data/sessão, salvamento de versão e autosave sem criação de histórico. Distinguir preservação do conteúdo no banco de sua recuperação na interface.
4. Delimitar correção mínima caso haja falha, explicar impacto sobre identidades e rascunhos antigos; solicitar autorização específica antes de editar.
5. Validar com testes automatizados pertinentes, build, lint e cenários manuais. Registrar resultados observados em documentação autorizada e atualizar a próxima ação.

### Etapas posteriores

Persistência/histórico/lixeira (limites, edição histórica, restauração, Home, conflitos e avisos); backup JSON/criptografia (integração, validação e segurança); PWA/offline; responsividade, acessibilidade, compatibilidade e regressões. Não antecipar escopo nem declarar etapa concluída sem evidência.

## 8. Limites de escopo

Não generalizar ou modificar `src/storage/database.ts`, `src/storage/useDraftAutosave.ts`, `src/SchedulesPage.tsx`, módulos de histórico, armazenamento ou backup sem uma etapa específica aprovada. A inspeção é permitida. Preservar migrações, dados existentes e regras dos modelos oficiais. Não modificar a branch main, publicar ou alterar infraestrutura sem autorização.

## 9. Protocolo para novos chats no Projeto ChatGPT

1. Usar o Projeto CRONOSSOM (Site) como espaço de continuidade. O `PROJECT_CONTEXT.md` anexado é referência histórica de transferência, não fonte de estado vivo; evitar anexar cópias de arquivos que mudam frequentemente.
2. Consultar diretamente o `CONTEXTO-IA.md` do GitHub e a ponta da branch de trabalho; consultar documentação normativa conforme a tarefa.
3. Leituras autorizadas; solicitar aprovação específica antes de qualquer escrita.
4. Conferir estado local antes de alterações de código; não reconstruir todo o histórico se as fontes forem suficientes.
5. Continuar da próxima tarefa indicada; registrar decisões, testes reais, pendências e próximo passo ao final de cada marco.

## 10. Registro histórico — solicitação 001

- Data: 12/11/2026.
- Autorização explícita do usuário: atualizar e criar commit exclusivamente de `CONTEXTO-IA.md` na branch `feature/backup-criptografado`, preservando os demais arquivos.
- Escopo: conciliar estado observado com contexto anterior, registrar auditoria E01–E04, regras de autorização e plano 03.01–03.10.
- Sem alteração de código, dependências, infraestrutura ou requisitos funcionais; sem execução de novos testes.
- Próxima ação: 03.03, inicialmente em leitura e validação, sem autorização automática para escrita.
