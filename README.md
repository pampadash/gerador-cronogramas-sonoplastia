# Gerador de Cronogramas para Sonoplastia

Aplicação web para criar, editar, revisar e gerar cronogramas de sonoplastia em texto pronto para copiar ao WhatsApp.

## Estado do projeto

- **Especificação funcional:** versão 1.23.
- **Repositório:** privado — `pampadash/gerador-cronogramas-sonoplastia`.
- **Branch de trabalho:** `feature/backup-criptografado`.
- **Stack:** React, Vite e TypeScript.
- **Editor e modelos (etapa 03):** modelos oficiais e personalizados, formatação, texto livre, conversão revisável, snapshots históricos e revisão de versões implementados e validados nos cenários registrados.
- **Persistência local:** IndexedDB v6 para cronogramas, versões, rascunhos, modelos e lixeira; schema de backup 5 com rascunhos, legados 1–4 aceitos no validador.
- **Cobertura automatizada atual:** 222 testes Node em oito suítes e 60 E2E (três smoke, 39 MAN prioritários e 18 estados-base D1). **Última execução local:** 027-D1-rev2, 222/222 Node e 60/60 E2E, build e lint aprovados; ver docs/TESTES.md.
- **Teste manual recente:** MAN-21-A a I, nove cenários aprovados sem observações; etapa 04 com 39 cenários MAN-18 a MAN-21 aprovados; ver `docs/TESTES.md`.
- **Armazenamento e histórico (etapa 04):** encerrada na 025 confirmada; inclui lixeira seletiva, recuperação independente, limites, Home e regressões. **Etapa 05:** schema 5 validado no contrato (DEC-048); exportação/importação pendentes. **Próximo foco:** ampliação dos testes Playwright, testes visuais e CI (027-C–F; infraestrutura 027-B consolidada em 58a1fc1; C1 consolidada em 6e2efe1; C2 consolidada em 2fd8b99; C3 consolidada em 290cd4c; C4 consolidada em 917a704; D1 validada localmente, consolidação pendente; D2–D5 planejadas), depois retomar integração do backup. PWA, compatibilidade, segurança e desempenho continuam pendentes.
- **Backup criptografado:** módulo criptográfico inicial implementado; integração completa e validação de segurança continuam pendentes.
- **Hospedagem pretendida:** Cloudflare Pages, ainda sem integração ou publicação autorizada.

Build, lint e testes aprovados não significam que todas as funcionalidades da especificação estejam concluídas nem que o backup criptografado esteja validado para uso em produção.

## Documentação

- [Especificação funcional v1.23](docs/ESPECIFICACAO-FUNCIONAL.md)
- [Registro de decisões](docs/DECISOES.md)
- [Arquitetura técnica](docs/ARQUITETURA-TECNICA.md)
- [Plano e registro de testes](docs/TESTES.md)

## Objetivo

Permitir a montagem e revisão de cronogramas por meio de editores, modelos oficiais ou personalizados, com preservação de versões e geração de texto formatado para WhatsApp.

## Princípios do projeto

- Armazenamento local como princípio da primeira versão.
- Sem login, sincronização remota automática ou envio automático ao WhatsApp no escopo inicial.
- Sem geração de conteúdo por IA.
- Importação e restauração devem validar os dados e evitar sobrescritas automáticas.
- Backups devem ser preservados e tratados sem descartar dados silenciosamente.
- O recurso de backup criptografado não deve ser considerado pronto até a conclusão dos testes e revisões pertinentes.
- Nenhuma publicação, integração com serviços externos ou alteração de visibilidade do repositório sem autorização explícita.
- A especificação funcional aprovada e as decisões registradas são a referência para o desenvolvimento.
- Resultados de testes só podem ser declarados após execução real.
- Alterações locais e cópias de segurança devem ser preservadas até serem revisadas.

## Desenvolvimento local

Requisitos: Node.js e npm compatíveis com as dependências do projeto.

Na raiz do projeto, use:

```powershell
npm install
npm run dev
```

Para validar as alterações:

```powershell
npm test
npm run build
npm run lint
```

Para preparar o Chromium de teste após instalar as dependências:

```powershell
npx playwright install chromium
npm run validate
npm run test:e2e
npm run test:e2e:headed
npm run test:e2e:report
```

Playwright 1.65.1 usa dados fictícios, contexto descartável e Vite em 127.0.0.1:5196. O comando validate interrompe na primeira falha; não usa o perfil real nem publica relatórios. Relatórios locais podem ser substituídos em novas execuções. Ver docs/TESTES.md e docs/ARQUITETURA-TECNICA.md.

Os comandos devem ser executados após mudanças relevantes. Corrija falhas antes de avançar e registre os resultados efetivamente observados.

## Situação atual e próximos passos

A etapa 03 foi validada no escopo de editores e modelos; novos oficiais utilizam dez anúncios no sábado, separador de hinos com um espaço de cada lado e links musicais sem `Link:`. Snapshots existentes mantêm suas regras. A etapa 04 foi validada no escopo, incluindo exclusão definitiva individual e quatro modalidades de esvaziamento (DEC-046), recuperação independente de rascunhos (DEC-047) e regressões MAN-21; consolidação 025 confirmada. A recuperação depende do armazenamento local e não substitui backup. Schema 5 inclui rascunhos e foi validado na 026-B/rev2, mas ainda não há exportação/importação funcional. A infraestrutura inicial de automação 027-B/rev2 foi validada localmente para reduzir testes manuais e permitir análise de capturas reais; a ampliação E2E e a regressão visual continuam pendentes, sem alteração do design. Os testes existentes não substituem a validação integral de persistência, backup, acessibilidade, desempenho e compatibilidade.

A implementação deve continuar em etapas pequenas, seguindo a ordem definida na especificação e preservando o trabalho local. Antes de preparar um commit, revisar os arquivos alterados, o diff e os resultados de validação.

Backups locais e arquivos temporários de revisão não devem ser incluídos nos commits.

## Registro local 027-B/rev2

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
- Documentação e contexto atualizados a cada solicitação. Próximo foco: revisão/versionamento autorizado e 027-C; sem commit/push nesta execução.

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
