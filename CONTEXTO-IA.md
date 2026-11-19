# CONTEXTO-IA — CRONOSSOM | Gerador de Cronogramas para Sonoplastia

> Documento operacional para continuidade do desenvolvimento com ChatGPT.
> Atualizar ao concluir cada etapa, mediante autorização de escrita. Consultar antes de modificar o projeto.
> Consolidação remota: 18/11/2026 — 027-B confirmada em 58a1fc1; v1.23 mantida. 027-C1 consolidada em 6e2efe1; 027-C2 consolidada em 2fd8b99; 027-C3 consolidada em 290cd4c; 027-C4 validada; consolidação autorizada (confirmar push pelo log e ponta remota).

## 1. Identificação

- Repositório privado: `pampadash/gerador-cronogramas-sonoplastia`
- Diretório local: `C:\Projetos\gerador-cronogramas-sonoplastia`
- Branch de trabalho: `feature/backup-criptografado`; branch principal: `main`.
- Base da etapa 04.09–04.10: `6a8fc3e16a6fdd704ab67b733d1b2aa67491abcf` (023 confirmada no GitHub; 13 arquivos, 17/11/2026 às 23:42 em Belém). Marcos anteriores: `bc1f068`, `ed89a29`, `6c51ed4`, `83be28d`, `3084283`, `5436783`, `c745a2a`, `bbc7f0c`, `1c2f0d6`, `4868c23`, `2d2652a` e `a829714`. 025 confirmada no GitHub: `7ca425e5653884cba8eede811495c92591494f04` (2026-11-18T03:14:01Z, 00:14 em Belém, 12 arquivos, +455/-60). Base da 026-B/rev2 e 027-A; confirmar a ponta após a consolidação.
- Especificação funcional aprovada: **v1.23**, autorizada na 027-A; DEC-048 inclui rascunhos no backup. Etapa 04 encerrada na 025 confirmada; 05.01–05.02 validadas no escopo (026-A/B/rev2). Bloco transversal: 027-B consolidada em 58a1fc1; C1 consolidada em 6e2efe1; C2 consolidada em 2fd8b99; C3 consolidada em 290cd4c; C4 validada localmente; 027-D–F pendentes; depois retomar 05.03. Cada alteração exige autorização específica.
- Stack: React, Vite, TypeScript, CSS próprio; IndexedDB **v6** no código; schema de backup **5** (legados 1, 2, 3 e 4 aceitos); formato e envelope 1.
- A consolidação 017 abrange dois arquivos de implementação, seis de testes e seis documentos; corrige espaçamento de hinos e links musicais nos oficiais atuais, mantém dez anúncios e preserva snapshots anteriores. IndexedDB v6, schema 4, envelope e dependências inalterados.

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

## 5. Estado observado — 18/11/2026

### Etapa 03 — Editores, modelos personalizados e conversão

O commit `a829714` concluiu o desacoplamento do formatador e incorporou texto livre e alterações de persistência. A etapa 03 foi consolidada na 017; regressões gerais permanecem pendentes.

- `src/formatter/whatsappFormatter.ts`: recebe projeção do contrato compartilhado; cabeçalhos, regras especiais de blocos e dependências oficiais agora são declarados nos modelos. Interpreta `BlockFormatting`, limites e `visibleWhenItemsIn` sem inferir regras por IDs oficiais. Mantém defaults por tipo e interpreta omissões associadas via `removeTogetherWith`; o snapshot antigo mantém as regras anteriores. Anexa `freeTextBlocks` literalmente após a estrutura visual. Integração validada nos cenários MAN-15, MAN-16 e MAN-17, não em todas as combinações possíveis. Os oficiais atuais declaram separador de hinos ` - ` e prefixo musical vazio; domingo mantém marcador `• `. Anúncios limitados a dez; padrões históricos intactos.
- `src/App.tsx`: seleção de modelos oficiais e personalizados, editor visual, texto livre, alternância de modos, prévia e cópia. `src/EditorReview.tsx` oferece revisão explícita da conversão e da nova versão. `src/conversion/textConversion.ts` reconhece rótulos e formatos do modelo localmente; `src/validation/scheduleReview.ts` identifica campos pendentes, links e limites. `src/TemplatesPage.tsx` oferece criação, edição, duplicação, exclusão confirmada e organização de blocos; `src/templates/customTemplates.ts` contém funções de domínio, campos canônicos e validação de registros gerenciados.
- `src/storage/useDraftAutosave.ts`: preserva os dois conteúdos, a identidade vinculada à sessão/modelo e o snapshot da definição visual carregada; novas versões e autosave usam essa definição. O editor e o histórico consultam a definição armazenada. Seleção e edição histórica de personalizados integradas, com resolução do snapshot persistido antes da definição atual. Registros legados não resolvidos não são reinterpretados. A conversão confirmada preserva o original como versão antes de persistir o rascunho visual; fragmentos literais e conflitos resolvidos integram a prévia e o histórico.
- `src/storage/database.ts`: IndexedDB v6; rascunho editável com `contents.visual`, `contents.freeText` e `activeMode`. Novas gravações visuais exigem snapshot válido; `freeTextBlocks` normalizado para lista vazia nos legados. Migrações v2/v4/v5 → v6 testadas; definições oficiais legadas usam referência congelada de `c745a2a`; personalizados legados sem definição conhecida ficam com snapshot nulo, sem substituir pelo modelo atual. O módulo `templateSnapshot.ts` valida e copia definições.
- `tests/formatter/whatsappFormatter.test.ts`: 29 testes, incluindo preservação histórica da saída após alteração do modelo e saídas integrais vazias e preenchidas de sábado/domingo, regras declarativas, isolamento de IDs, dependências e ausência de mutação. Não comprova todos os fluxos integrados.
- `tests/storage/database.test.ts`: 91 testes definidos (dois novos de compatibilidade com schema 5), incluindo recuperação independente de rascunhos, exclusão seletiva transacional, atividade da Home, duplicação, pesquisa, filtros e ordenação; inclui migrações v2/v4/v5 → v6, isolamento histórico, rejeição de gravação visual sem snapshot, gestão de modelos, fragmentos, imutabilidade, origem ativa e concorrência por revisão de rascunho.
- `tests/conversion/textConversion.test.ts` (12) e `tests/validation/scheduleReview.test.ts` (4): reconhecimento conservador, ambiguidades, conflitos, listas, saídas oficiais, avisos e bloqueios.

### Auditoria estática — pontos identificados

| ID | Observação | Estado |
| --- | --- | --- |
| E01 | Texto livre desaparecia da interface na seleção inicial de modelo devido à remontagem e troca da identidade do rascunho. | Reproduzido no teste C; corrigido na solicitação 004 e validado nos cinco cenários C–G. |
| E02 | Auditoria anterior: alternância de modo sem conversão revisável. | Corrigido nos cenários MAN-16-V/W/X: reconhecimento, comparação, conflitos, confirmação e preservação literal/original; regressões MAN-17-D aprovadas. |
| E03 | Auditoria anterior: interface limitada a oficiais e conteúdo visual sem snapshot. | Corrigido nos fluxos validados: 03.04 (snapshots) e 03.05/03.06 (gestão e integração de personalizados). Regressões MAN-17-C/H aprovadas; validação integral da importação de modelos permanece pendente. |
| E04 | Auditoria anterior: salvamento direto sem revisão dos campos obrigatórios. | Corrigido nos cenários MAN-16-Y: prévia, avisos, retorno para editar e confirmação explícita; regressões MAN-17-E/F/G aprovadas. |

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

### Solicitações 004 e 005 — preservação dos modos (13/11/2026)

- Base `4868c23db7d1bffbc160aa93d098ce0d2174b085`: solicitação 003 confirmada no GitHub, exclusivamente seis arquivos.
- Diagnóstico E01: teste C, passo 6, reprovado (texto desapareceu da interface ao selecionar o primeiro modelo); teste D, sete passos aprovados, inclusive após recarregar. Não se comprovou exclusão física no IndexedDB.
- Solicitação 004 autorizou somente `src/App.tsx` e `src/storage/useDraftAutosave.ts`, com backups `.backup-solicitacao004-20261113-231528-933`. Diff revisado: 144 inserções e 17 remoções.
- `prepareInitialTemplate` aguarda gravações iniciadas, persiste texto e data da origem, prepara nova sessão com modelo visual e texto preservado, conserva identidade do cronograma e versão-base quando aplicável; não exclui a origem. Bloqueia transições concorrentes e não ativa destino após desmontagem. A seleção é persistida no sessionStorage.
- Compatibilidade de versões em texto livre com rascunhos associados a modelo; salvamento explícito preserva o texto em memória mesmo antes do autosave. Sábado e domingo continuam separados nos cenários testados. Sem conversão automática, mudança de schema ou dependências.
- Validação local relatada: `npm run build` aprovado (Vite 8.3.4, 924 ms); `npm test` 100/100, zero falhas, 11127,1729 ms; `npm run lint` e `git diff --check` sem erros reportados, com aviso LF/CRLF.
- Cinco cenários manuais C–G aprovados após a correção: preservação literal na seleção inicial, alternância e recarga, transição rápida, independência dos modelos e edição histórica de texto livre com seleção visual e nova versão no mesmo cronograma. Ver `docs/TESTES.md`, MAN-12-C a MAN-12-G. Nenhuma observação adicional relatada.
- Pendências: mudança de data após transição, falhas de armazenamento, conflitos entre sessões, limites integrados e cobertura automatizada direta do hook React. Não declarar aprovação integral do histórico ou de todos os fluxos do editor.
- Solicitação 005 autorizou atualizar exclusivamente os três documentos e versionar os cinco arquivos (dois de código e três documentos), com push à branch de trabalho. Confirmar SHA e sincronização via Git; este registro não comprova por si só a conclusão do push.

### Solicitações 006 e 007 — contrato compartilhado de modelos (13/11/2026)

- Base `1c2f0d620b92bbed99f3f33b3ae70a696ae2e600`: solicitação 005 confirmada no GitHub, exclusivamente cinco arquivos.
- Subdivisão operacional da 03.04: A — contrato compartilhado; B — regras declarativas de formatação; C — estratégia de preservação de definições históricas; D — validação e regressões. Não constitui alteração da especificação v1.20.
- Solicitação 006 autorizou criar `src/templates/templateDefinition.ts` e modificar `src/templates/officialTemplates.ts`, `src/formatter/whatsappFormatter.ts`, `tests/templates/officialTemplates.test.ts` e `tests/formatter/whatsappFormatter.test.ts`, com backups `.backup-solicitacao006-20261113-233940-728`. Diff rastreado: 89 inserções, 50 remoções, mais o novo arquivo.
- Contrato compartilhado: `BlockKind`, `FieldDefinition`, `BlockDefinition` e `TemplateDefinition<TId extends string = string>`. Os tipos oficiais mantêm aliases e IDs `saturday`/`sunday`; o formatador usa projeções `Pick` dos tipos compartilhados e mantém seu contrato mínimo. Nenhuma lógica executável, ordem, valores oficiais, interface, autosave, schema ou dependência foi alterada.
- Quatro novos testes: compatibilidade dos modelos oficiais e isolamento de cópia com `structuredClone`, modelo fictício preenchido e saída padrão integral de sábado e domingo. Validação relatada: `npm test` 104/104, 0 falhas, ignorados ou cancelados (8781,9424 ms); build aprovado (Vite 8.3.4, 853 ms), lint e `git diff --check` sem erros reportados, com avisos LF/CRLF. Artefato JS do build manteve o nome e tamanho relatados na 004; não houve novo teste manual integrado nesta subtarefa.
- Revisão do diff e conteúdo do novo arquivo aprovada. Não confundir o isolamento de uma cópia em memória com preservação histórica no IndexedDB. Regras declarativas, integração de personalizados, estratégia de snapshots/versionamento e validação integrada permanecem pendentes.
- Solicitação 007 autorizou atualizar três documentos e versionar exclusivamente os oito arquivos (cinco de implementação/testes e três documentos), com backups e push à branch de trabalho. Confirmar SHA e sincronização via Git; este registro não comprova por si só a conclusão do push.

### Solicitações 008 e 009 — regras declarativas de formatação (13–14/11/2026)

- Base `bbc7f0c5ebde8771082b8744387f9a7e860637c7`, solicitação 007 confirmada no GitHub com oito arquivos.
- Solicitação 008: cinco arquivos de código/testes modificados, 320 inserções e 173 remoções; backups `.backup-solicitacao008-20261113-235829-970`. Contrato `BlockFormatting`, `headerName`, `maxItems` e `visibleWhenItemsIn`; saídas oficiais preservadas nos casos testados. A interface, autosave, banco e backup não foram modificados.
- Validação local: 114/114 testes, build, lint e diff check sem erros reportados. Revisão do diff de cinco arquivos; quatro cenários manuais H–K aprovados em 14/11/2026 (MAN-13-H a K em `docs/TESTES.md`).
- Divergências preexistentes mantidas intencionalmente nesta refatoração: limite de dez anúncios (seção 4.5 prevê lista sem limite artificial) e prefixo `Link:` na mensagem musical (seção 4.4 prevê ausência do prefixo). Resolver em etapa funcional autorizada, não silenciosamente.
- Melhoria solicitada pelo usuário em 14/11/2026: ao remover Momentos Prévios 2 do sábado, remover também Hinos Congregacionais (Culto) da saída. Agrupar na 03.06; não implementada na 008/009. Proposta técnica: preservar valores no rascunho para recuperação ao reinserir; validar comportamento de editor, prévia e histórico. Não alterar versões salvas.
- Prioridade do usuário em 14/11/2026: concluir a programação funcional, agrupar melhorias relacionadas quando seguro, depois realizar a etapa estética antes do deploy. Manter as validações e autorizações específicas, sem antecipar publicação.
- Solicitação 009 autorizou atualizar três documentos e versionar exclusivamente oito arquivos (cinco de código/testes e três documentos), com backups e push à branch de trabalho. Confirmar SHA e sincronização via Git; este registro não comprova por si só a conclusão do push.

### Solicitações 010 e 011 — snapshots históricos e migração (14/11/2026)

- Base `c745a2ace8e61558f65498d40ee4a0678011caad`, solicitação 009 confirmada no GitHub com oito arquivos.
- Solicitação 010 autorizou 12 arquivos (11 existentes e `src/templates/templateSnapshot.ts` novo). Preflight de 64 operações aprovado; backups `.backup-solicitacao010-20261114-153504-421`. Diff rastreado: 298 inserções e 44 remoções, além do novo módulo.
- Estratégia aprovada: snapshot independente de `TemplateDefinition` em cada conteúdo visual de rascunho e versão, validado e copiado; não usar definição atual para reconstituir personalizado legado desconhecido. `templateSnapshot: null` representa histórico não resolvido; novas gravações visuais exigem snapshot válido. Referência oficial legada congelada de `c745a2a` não recupera definições nunca armazenadas. Autosave, prévia, restauração e títulos do histórico utilizam snapshots.
- IndexedDB v5 e schema de backup 3; migração dos registros oficiais legados, preservação de valores, identificadores, datas, texto livre e lixeira. Schemas 1/2 aceitos e normalizados; envelope criptográfico permanece inalterado. Não se declara integração de importação/exportação pronta.
- Evidência local: 123/123 testes, build (Vite 8.3.4, 1,13 s), lint e diff check sem erros reportados; três cenários manuais L–N (15 verificações) aprovados sem observações em ambiente isolado com dados fictícios (MAN-14 em `docs/TESTES.md`). Não foi testada a migração dos dados reais do usuário. Backups de código não equivalem a backup do IndexedDB.
- Solicitação 011 autorizou quatro documentos e versionamento exclusivo dos 16 arquivos, com backups e push à branch de trabalho. Confirmar SHA e sincronização via Git; este registro não comprova por si só o push. Nenhuma publicação autorizada.

### Solicitações 012, 012-rev2 e 013 — modelos personalizados (14/11/2026)

- Base `54367836f4b39dcbcce7aa489cad435ffa917f11` (011 confirmada). Escopo 012: 13 arquivos, 11 existentes e dois novos (`src/templates/customTemplates.ts`, `src/TemplatesPage.tsx`); 78 operações preparadas. A gestão interativa valida registros, protege IDs oficiais, verifica conflitos por `updatedAt` e exclui somente o modelo após confirmação. Rascunhos e versões com snapshots continuam independentes; registros legados inválidos são preservados, mas não disponíveis para edição/uso.
- `FieldDefinition.inputType` permite declarar campo de texto/URL; `BlockDefinition.removeTogetherWith` e `expandRemovedBlockIds` implementam omissões associadas sem apagar valores. A definição atual de sábado omite Hinos Congregacionais (Culto) junto a Momentos Prévios 2; snapshots antigos preservam o comportamento anterior. A melhoria solicitada foi aprovada no MAN-15-S.
- A primeira execução aprovou 128 testes e lint, mas falhou no build com quatro TS2345: inferência do tipo de `crypto.randomUUID()` em `createBlock` e `duplicateBlock`. A rev2 anotou ambos os parâmetros `id: string`, sem mudança de lógica; backup `.backup-solicitacao012-rev2-20261114-165944-583`.
- Após rev2: build Vite 8.3.4 em 1,38 s (28 módulos); 128/128 testes, 0 falhas, duração 12953,6453 ms; lint e diff check sem erros reportados, avisos LF/CRLF. MAN-15-O/P/Q/R/S: cinco cenários, 28 verificações previstas aprovadas sem observações no ambiente isolado de teste, conforme relato do usuário. Não constitui validação de todos os casos, nem de importação/exportação ou dados reais do navegador.
- A solicitação 013 autoriza atualizar quatro documentos, preservar backups e versionar exatamente 17 arquivos na branch de trabalho. Confirmar SHA e sincronização pelo Git após execução; não declarar push antes da confirmação. Não muda IndexedDB v5, schema 3, envelope ou dependências. Conversão, revisão antes de salvar e regressões integradas seguem pendentes.

### Solicitações 014, 014-rev2 e 015 — conversão e revisão (14/11/2026)

- Base `30842833e5e14befb99f9b758a199d4b52f5e568` (013 confirmada no GitHub). Escopo 014: 18 arquivos (13 existentes, cinco novos), 70 operações; backups `.backup-solicitacao014-20261114-175427-439`. Diff rastreado inicial: 247 inserções e 35 remoções, além dos novos arquivos.
- Reconhecimento local conservador por modelo; revisão de original/resultado, classificação completa/parcial/insuficiente, resolução explícita de conflitos, preservação de trechos recusados ou ambíguos em `freeTextBlocks` e original como versão independente antes de persistir a conversão. Os fragmentos são anexados após a estrutura visual, mantendo a ordem relativa; a ordem integral permanece no original. Não inferir conversão de todo texto arbitrário. Sem IA externa.
- Revisão de nova versão destaca campos obrigatórios vazios, links e limites de listas, distingue avisos de bloqueios e permite cancelar sem gerar versão. Autosave permanece separado do histórico. Verificação de espaço para original e versão visual; falhas não devem anunciar sucesso da conversão sem persistência.
- IndexedDB v6 e schema de backup 4; normalização de schemas 1/2/3, lista vazia nos visuais legados, snapshots preservados. Quatro armazenamentos, envelope e criptografia inalterados; importação/exportação integrada pendente.
- Primeira execução: build e 145 testes aprovados, lint falhou em `no-useless-assignment` na inicialização de `parsed` em `textConversion.ts`. Rev2 removeu a inicialização redundante, sem mudança de lógica; backup `.backup-solicitacao014-rev2-20261114-175758-645`.
- Após rev2: build Vite 8.3.4 em 797 ms (31 módulos); 145/145 testes, 0 falhas, duração 11032,0959 ms; lint e diff check sem erros reportados, avisos LF/CRLF. MAN-16-T a Y: seis cenários, 37 verificações previstas aprovadas sem observações, conforme relato do usuário, na origem isolada `127.0.0.1:5190` com perfil separado e dados fictícios. Não houve validação dos dados reais.
- Solicitação 015 autoriza consolidar quatro documentos e versionar exatamente 22 arquivos na branch de trabalho. Confirmar SHA e sincronização após execução. Não autoriza publicação ou mudança da v1.20. Próximas tarefas 03.09/03.10: regressões gerais e avaliação documental.

### Solicitações 016-A/B e 017 — encerramento da etapa 03 (14/11/2026)

- 016-A: diagnóstico em leitura; divergências D01 (anúncios), D02 (prefixo musical) e D03 (espaçamento de hinos). O usuário decidiu manter dez anúncios por prudência de desempenho; não há benchmark que demonstre travamento com onze. A v1.21 registra essa revisão de requisito.
- 016-B: oito arquivos existentes, 26 operações, backups `.backup-solicitacao016B-20261114-183803-820`, diff 224 inserções/18 remoções. Novos oficiais declaram separador ` - ` e `linkPrefix: ''`; domingo mantém `• `; links de vídeo não mudam. Reconhecimento aceita formatos musicais novos e antigos, preserva ambiguidades e listas excedentes literalmente. Não altera snapshots antigos ou padrões de personalizados armazenados.
- Sem migração nova: IndexedDB v6 e schema 4, quatro armazenamentos, criptografia e dependências intactas. Build Vite 8.3.4 em 1,47 s, 31 módulos; 154/154 testes, duração 12726,7498 ms, lint aprovado e diff check sem erros reportados (avisos LF/CRLF).
- MAN-17-A a H: oito cenários aprovados pelo usuário, sem observações, com dados fictícios em `127.0.0.1:5191` e perfis isolados. Cobrem formatação/cópia, alternância e data, personalizados, conversão, revisão, limites, falha de escrita simulada e coexistência de snapshots. Não representam teste de dados reais, segurança, desempenho amplo ou todos os navegadores.
- 017 autorizada: atualizar seis documentos, aprovar v1.21, consolidar exatamente 14 arquivos na branch de trabalho; verificar SHA e sincronização após execução. Etapa 03 encerrada no escopo validado, sem autorização de deploy.

### Solicitações 018-A/B e 019 — proteção da persistência (17/11/2026)

- 018-A: auditoria em leitura do commit `6c51ed4` contra v1.21 (§8, 9, 10 e 19). Agrupamento operacional proposto: 04.01 auditoria; 04.02 integridade/concorrência; 04.03–05 histórico, filtros, duplicação e edição histórica; 04.06–08 lixeira, limites, diálogos e Home; 04.09–10 regressões e documentação. Riscos identificados por inspeção estática, não por reprodução prévia.

| ID | Lacuna auditada | Estado após 018-B |
| --- | --- | --- |
| E05 | `saveDraft` permitia sobrescrever versão histórica e metadados | Corrigida; rejeita ID de versão existente, inclusive na lixeira |
| E06 | Concorrência de rascunho entre abas e origem excluída | Corrigida nos fluxos testados; comparação transacional de revisão e origem ativa |
| E07 | Histórico ordenado por atualização, pesquisa ISO, sem filtro por tipo | Corrigida (020/rev2, MAN-19) |
| E08 | Duplicação independente de cronograma ausente | Corrigida (020, opção C, MAN-19) |
| E09 | Lixeira sem esvaziamento coletivo; rascunhos não tratados na exclusão definitiva | Corrigida no escopo aprovado (022/rev3, MAN-20); rascunhos preservados |
| E10 | Confirmações/avisos nativos no histórico e lixeira | Corrigida nesses fluxos (022, MAN-20-G/M) |
| E11 | Home e timestamps de operações individuais de versão | Corrigida (022/rev3, MAN-20-H) |
| E12 | Recuperação de falhas e sessões anteriores | Corrigida no escopo (024-B, MAN-21-A–E/I): cópia independente de rascunhos persistidos; JSON de emergência mantido |

- 018-B: quatro arquivos existentes, 50 operações; `database.ts`, `useDraftAutosave.ts`, `App.tsx`, `tests/storage/database.test.ts`. Backups `.backup-solicitacao018B-20261117-143548-523`. Diff: +360/-134; preflight e aplicação aprovados. Sem migração, sem dependências novas, sem mudança de especificação, schema ou criptografia.
- `saveDraft` rejeita versão existente, preserva metadados do cronograma e permite criação estrita (`newScheduleOnly`). `verifyActiveHistorySource` e `checkHistorySource` validam origem ativa; criação de versão/cronograma derivado revalida a origem dentro da transação. Nova criação recebe ID novo; origem apagada não é recriada automaticamente. `saveEditableDraft` compara `expectedUpdatedAt` na transação, rejeita revisão obsoleta ou registro removido, avança timestamp monotonicamente e não incrementa revisão por conteúdo idêntico. Comparação de conteúdo por JSON; não há sincronização nem mesclagem automática entre abas.
- Hook mantém revisão efetivamente carregada/gravada e fila local; usa eventos `visibilitychange`/`pagehide` e desmontagem como tentativas adicionais. Preserva conteúdo em memória diante de falhas; mensagem orienta exportar antes de recarregar. Identidade de versão gravada é adotada em memória mesmo se a atualização de sessionStorage falhar. Exportação de emergência JSON local `cronossom-rascunho-emergencia`, versão de formato 1, contém modos visual/livre, snapshot, valores, omissões, fragmentos, data e prévia; não é backup completo, criptografado ou importável automaticamente.
- Validação relatada: 165/165 testes, 11 adicionais e três expectativas antigas de sobrescrita substituídas por rejeição; build Vite 8.3.4 em 1,56 s (31 módulos), JS 350,73 kB/gzip 100,53 kB, CSS 29,65 kB/gzip 6,96 kB; lint aprovado, diff check sem erros reportados (avisos LF/CRLF). Duração dos testes 11659,6044 ms.
- MAN-18-A a H: oito cenários aprovados pelo usuário, sem observações, em ambiente isolado planejado `127.0.0.1:5192` com dados fictícios. Cobrem imutabilidade, duas abas, exportação, exclusões concorrentes, falha simulada, ciclo de vida e regressões do editor. Não são inspeção independente, garantia de recuperação abrupta nem validação ampla de segurança/desempenho.
- 019 autorizada: quatro documentos e exatamente oito arquivos no commit/push restrito à branch de trabalho. Confirmar SHA/sincronização após execução. 04.01/04.02 concluídas no escopo validado, sem autorização para alterações posteriores. README e especificação permanecem fora do escopo desta consolidação; registros anteriores de 154 testes são históricos.

### Solicitações 020, 020-rev2 e 021 — histórico e duplicação (17/11/2026)

- Base `ed89a29`, 019 confirmada no GitHub em 17/11/2026 às 15:23 (Belém). Opção C aprovada: duplicar somente a versão selecionada (padrão) ou todo o histórico ativo. Cópia independente com IDs novos, sufixo `(Cópia)`, datas da programação, conteúdo, snapshots e fragmentos preservados; novas datas de criação mantêm a ordem histórica. Não copia versões excluídas nem rascunhos; limite de dez cronogramas e atomicidade protegidos na transação. Cópia integral rejeita alteração concorrente no conjunto de versões ativas; definição histórica não resolvida não é reinterpretada.
- 020: quatro arquivos existentes e novo `src/storage/historyList.ts`, 26 operações; backups `.backup-solicitacao020-20261117-154900-662`. Ordenação decrescente pela data da última versão ativa, pesquisa por nome/modelo/data brasileira ou ISO sem distinção de acentos, filtro por tipo da última versão ativa, atualização manual e edição/restauração como novo rascunho. Home não alterada.
- MAN-19 inicial: A/D/E/F/G/H aprovados; B pendente (campo de pesquisa comprimido por botão de atualização); C parcial (alternância de modo na mesma sessão, não criação independente). E13: responsividade; E14: clareza do fluxo, sem falha de identidade comprovada. 020-rev2: três arquivos existentes, sete operações, backups `.backup-solicitacao020-rev2-20261117-220934-800`; estilos locais, orientação e botão de criação independente habilitado após autosave. Não altera hook, banco ou regras de identidade. Alternar modos mantém o cronograma; nova criação gera sessão independente, mesmo na mesma data. Nenhuma separação retroativa de registros.
- Validação relatada: 175/175 testes em ambas execuções; dez novos (sete duplicação, três histórico), build e lint aprovados. 020: 32 módulos, 1,28 s, JS 357,72 kB/gzip 102,24 kB, CSS 30,30 kB/gzip 7,08 kB, testes 12057,2289 ms. Rev2: 32 módulos, 970 ms, JS 358,85 kB/gzip 102,54 kB, CSS 31,49 kB/gzip 7,28 kB, testes 10383,0495 ms. Diff check sem erros reportados (avisos LF/CRLF). Diff rastreado final cinco arquivos +419/-53, além do módulo novo não rastreado.
- MAN-19-B/C e I aprovados após rev2, sem observações. Total 9/9 por relato do usuário em ambiente isolado planejado `127.0.0.1:5193`. E07/E08/E13 corrigidas; E14 resolvida no fluxo de criação independente. Não implica validação abrangente de dispositivos, segurança ou desempenho. 021 autorizada: quatro documentos e seis arquivos de implementação/testes, exatamente dez no commit/push; confirmar SHA. Especificação v1.21, IndexedDB v6, schema 4, dependências e criptografia mantidos. E09/E10/E11/E12 permanecem parciais.

### Solicitações 022, 022-rev2, 022-rev3 e 023 — lixeira e Home (17/11/2026)

- Base `bc1f068`, 021 confirmada. Opção A inicialmente aprovada: esvaziar cronogramas completos excluídos e suas versões, preservar versões individuais de cronogramas ativos. 022: seis arquivos existentes e `src/OperationDialog.tsx`, 46 operações; backups `.backup-solicitacao022-20261117-224755-758`. Primeira execução gravou sete arquivos, mas parou em `git diff --check` por linha vazia excedente no EOF de `tests/storage/database.test.ts`; build falhou em dois TS2552 por importação ausente de `saveEditableDraft`; 185/187 testes (duas ReferenceError), lint aprovado. Rev2 corrigiu somente importação e EOF no arquivo de testes, backup `.backup-solicitacao022-rev2-20261117-225351-901`. Build, 187/187 testes e lint aprovados; 33 módulos, 1,06 s, JS 365,16 kB/gzip 104,17 kB, CSS 32,15 kB/gzip 7,39 kB, testes 11713,6796 ms; diff check sem erros (avisos LF/CRLF). MAN-20-A a I aprovados.
- Observação do usuário em MAN-20: deseja exclusão permanente individual e escolha entre cronogramas, versões, tudo ou seleção manual. Ampliação autorizada na rev3, substitui a restrição anterior pela DEC-046 (v1.22). Rev3: quatro arquivos (`database.ts`, `TrashPage.tsx`, `App.css`, testes), 14 operações; reutiliza `OperationDialog.tsx` sem alterar. Backups `.backup-solicitacao022-rev3-20261117-231629-157`. Diff rastreado acumulado seis arquivos +669/-213, além do novo componente.
- `getTrashContents` consulta as duas categorias; `trashPurgeTarget` captura IDs e marcas/revisão do pai e das versões; `purgeTrashSelection` revalida toda a seleção em transação única de cronogramas/versões. Modos `schedules`, `versions`, `all`, `selected`; nos modos coletivos exige o conjunto completo da categoria, no manual apenas os alvos selecionados. Rejeita alvos ativos, duplicados, sobrepostos ou obsoletos; falha aborta o conjunto. Cronograma excluído leva todas as versões; exclusão individual preserva pai e demais versões, inclusive quando o pai fica sem versões. Rascunhos não são apagados, pois não há vínculo persistente direto comprovável; origem purgada bloqueia gravação histórica derivada. Não há exclusão automática nem mudança de IndexedDB v6/schema 4/dependências.
- `OperationDialog` oferece confirmação, aviso irreversível, foco inicial em Cancelar, Escape, bloqueio durante operação, erro no diálogo e retorno de foco; usado no histórico/lixeira. Seleção manual inicial vazia, limpeza após atualização/exclusão. Atividade do pai avança monotonicamente nas operações de versão; `getHomeActivity` conta ativos e consulta até três registros distintos por atualização, Home atualiza ao recuperar foco. Limites de 10/10 mantidos. Diálogos externos e recuperação de sessões anteriores permanecem pendentes.
- Rev3: build Vite 8.3.4, 33 módulos, 1,10 s, JS 368,59 kB/gzip 105,02 kB, CSS 32,57 kB/gzip 7,48 kB; 197/197 testes em 16768,2042 ms, zero falhas/cancelados/ignorados; lint aprovado, diff check sem erros reportados (LF/CRLF). MAN-20-J a M aprovados sem observações; total A–M 13/13 por relato do usuário em ambiente isolado planejado `127.0.0.1:5194`. A–I antecedem rev3; J–M complementam o requisito novo. E09/E10/E11 corrigidas no escopo, E12 parcial. Não equivale a validação integral de segurança, compatibilidade ou dados reais.
- 023 autorizada: sete arquivos de código/testes já validados, seis documentos (inclui especificação v1.22 e README vigente), 13 arquivos no commit/push restrito à branch; confirmar SHA. Próximas tarefas 04.09/04.10, sem autorização automática para novas alterações.

### Solicitações 024-A, 024-B e 025 — recuperação e regressões finais

- 023 confirmada no GitHub: `6a8fc3e16a6fdd704ab67b733d1b2aa67491abcf`, 2026-11-18T02:42:58Z (17/11 23:42:58 em Belém), 13 arquivos, +849/-271, branch sincronizada. Backups `.backup-solicitacao023-20261117-234250-292`; v1.22, DEC-046 e MAN-20 registrados.
- 024-A em leitura: E12 — recuperação entre sessões indisponível; E15 — confirmação nativa ao remover fragmento literal; E16 — mensagens de armazenamento sem acentos, sem evidência de mojibake nos arquivos inspecionados. Usuário escolheu opção A, cópia independente, e autorizou 024-B para seis arquivos. Não persistir identidade histórica por inferência nem alterar esquema.
- `getEditableDrafts` lista rascunhos por revisão decrescente, incluindo texto livre; `recoverEditableDraft` confere revisão do original na mesma transação `drafts` e usa `add` com novo ID de sessão, novos timestamps e cópia de data, conteúdos, modo, omissões, fragmentos e snapshot. Não grava cronogramas/versões/modelos. `draftRecoveryIssue` bloqueia conteúdo incompatível ou definição histórica não resolvida sem eliminar registros. Oficiais legados podem usar referência congelada, nunca modelo atual. Não há exclusão automática, inclusive de vazios.
- `prepareRecoveredDraft` gera identidade independente em sessionStorage; `DraftRecovery.tsx` na criação lista outros rascunhos sob demanda, permite atualização e confirmação explícita, exige autosave do editor atual e abre cópia com ambos os modos. Se falhar a ativação da sessão, a cópia persistida continua disponível. Só salvar versão explicitamente consome vaga de cronograma; origem purgada não é recriada. `OperationDialog` substitui confirmação nativa de remoção de trecho; mensagens de armazenamento acentuadas. E12/E15/E16 corrigidas no escopo.
- 024-B aplicada em 17/11/2026 (horário local): cinco arquivos existentes e um novo, 26 operações; backups `.backup-solicitacao024B-20261117-235415-018`. Diff rastreado +271/-13, além de `src/DraftRecovery.tsx`. Build Vite 8.3.4: 34 módulos, 965 ms, JS 375,18 kB/gzip 106,49 kB, CSS 33,10 kB/gzip 7,56 kB. 206/206 testes em 12752,6109 ms, zero falhas/cancelados/ignorados; lint e diff check sem erros reportados, avisos LF/CRLF. MAN-21-A a I aprovados pelo usuário sem observações, ambiente isolado planejado `127.0.0.1:5195`. Total etapa 04: 39/39 cenários MAN-18/19/20/21; A–I de MAN-20 na rev2, J–M na rev3. Evidências por logs e relato do usuário, não inspeção independente do navegador.
- 025 autorizada: seis arquivos de implementação/testes já validados e seis documentos; manter v1.22, IndexedDB v6, schema 4, dependências e criptografia. DEC-047; 04.09 validada e 04.10 consolidada por este commit quando confirmado. Não confundir encerramento do escopo com garantia de recuperação após fechamento abrupto, suporte a legados não resolvidos, acessibilidade ampla, compatibilidade, segurança ou deploy. Etapa 05 requer planejamento e autorização próprios.

### Etapa 05 — Auditoria e contrato de backup (026-A/B/rev2)

- 026-A somente leitura sobre `7ca425e`: E17 exportação consistente, E18 rascunhos ausentes, E19 definições personalizadas, E20 duplicados/conflitos, E21 atomicidade e limites, E22 interface, E23 segurança/portabilidade/desempenho. Escolha B aprovada: schema 5 com quatro coleções; 026-B autorizada para cinco arquivos existentes.
- `backupSchema.ts` compartilha `EditableDraftRecord` (reexportado por `database.ts`); `BackupDocument.drafts` obrigatório no schema 5. `backupValidator.ts` normaliza schemas 1–4 para 5 com rascunhos vazios; rejeita coleção não vazia em formato legado, IDs duplicados, dados inválidos, slots trocados e inconsistências de modelo. Preserva data vazia e estados incompletos válidos de edição; mantém snapshot personalizado nulo legado e fragmentos literais. Valida definições modernas e protege identificadores reservados; preserva estrutura legada incompleta admitida sem ativação automática. Não inclui identidade de `sessionStorage`. Não implementa importação ou exportação; não apagar rascunhos locais ao importar formato antigo.
- 026-B: 34 operações; backups `.backup-solicitacao026B-20261118-152511-077`; 222/222 testes (12842,7962 ms), lint aprovado, build reprovado com seis erros reportados (três de estreitamento de `ScheduleContent` repetidos nos dois projetos TypeScript, TS2339/TS2322). A validação isolada estrita anterior não cobria configuração não estrita real. Rev2 corrige somente o validador com discriminação explícita, sem mudança funcional; backup `.backup-solicitacao026B-rev2-20261118-153938-409`. Build aprovado: 846 ms, 34 módulos, CSS 33,10 kB/gzip 7,56 kB, JS 375,18 kB/gzip 106,49 kB; 222/222 em 11127,0831 ms, zero falhas/cancelados/ignorados/todo; lint e diff check sem erros reportados (LF/CRLF). Diff acumulado cinco arquivos +256/-26. Evidência por logs do usuário de 18/11/2026, sem nova bateria manual (não houve mudança de interface). E18/E19 tratadas no contrato; integração e invariantes de importação pendentes.
- 027-A autorizada: cinco arquivos validados e seis documentos, v1.23/DEC-048; IndexedDB v6, formato 1, envelope 1, criptografia e dependências inalterados. Confirmar commit e push antes de avançar.

## 6. Evidências e estado Git

- Branch de trabalho confirmada no GitHub em 12/11/2026: `feature/backup-criptografado`; commit-base `a829714`, mensagem: refactor: conclui desacoplamento do formatador, texto livre e atualiza testes com 100% de aprovação.
- O commit-base alterou `src/App.tsx`, `src/formatter/whatsappFormatter.ts`, `src/storage/database.ts`, `src/storage/useDraftAutosave.ts`, `tests/formatter/whatsappFormatter.test.ts` e `tests/storage/database.test.ts`.
- Especificação v1.23 autorizada na 027-A (DEC-048); v1.22 da 023 e v1.21 da 017 são marcos históricos. IndexedDB v6 mantido, schema 5 no código; não confundir versão funcional, banco, schema do payload e envelope criptográfico.
- Total de **222 testes Node definidos** nos oito arquivos configurados em `package.json`, mais três smoke tests E2E em suíte separada: criptografia 14, validador de backup 50, modelos 18, formatador 29, URLs de vídeo 4, banco/histórico 91, conversão 12 e revisão 4.
- Resultado histórico relatado em 04/11: 100 testes aprovados após a etapa de editor/formatador. O registro anterior deste documento comprovava 99 testes, build e lint aprovados, e `git diff --check` sem erros de whitespace (avisos LF/CRLF). Registros históricos de 99 e 86 testes não são o estado atual.
- A auditoria de 12/11 não executou testes. Em 13/11, a solicitação 002 aprovou 100 testes, build, lint e 15 verificações manuais; a 004 aprovou novamente 100 testes, build, lint e cinco cenários manuais; a 006 aprovou 104 testes, build e lint; a 008 aprovou 114 testes, build e lint e quatro cenários manuais em 14/11; a 010 aprovou 123 testes, build, lint e três cenários manuais de migração em 14/11; a 012-rev2 aprovou 128 testes, build, lint e cinco cenários manuais; a 014-rev2 aprovou 145 testes, build, lint e seis cenários manuais; a 016-B aprovou 154 testes, build, lint e oito cenários manuais; a 018-B aprovou 165 testes, build, lint e oito cenários MAN-18; a 020/rev2 aprovou 175 testes, build, lint e nove cenários MAN-19; a 022/rev2 aprovou 187 testes e MAN-20-A a I; a 022-rev3 aprovou 197 testes, build, lint e MAN-20-J a M; a 024-B aprovou 206 testes, build, lint e MAN-21-A a I; a 026-B/rev2 aprovou 222 testes, build e lint. Revalidar após novas alterações.
- Estado local relatado após a 026-B/rev2: cinco arquivos alterados sobre `7ca425e`, sem commit/push até a 027-A; conferência exata dos cinco arquivos prevista no script de consolidação. Existem backups, LEIA-ME.txt e assets não rastreados a preservar. Consultar o estado atual antes de novas alterações.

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
| 03.02 | Adicionar modo de texto livre | Implementado e validado nos cenários MAN-08/12/16/17; demais regressões de produto seguem nas etapas posteriores |
| 03.03 | Validar e consolidar preservação dos dois modos | Implementado e validado nos cenários C–G |
| 03.04 | Generalizar a estrutura de modelos | Implementado e validado nos cenários executados (A–D); consolidação 011 |
| 03.05 | Implementar gestão de modelos personalizados | Implementado e validado nos cenários O/P/Q; consolidação 013 |
| 03.06 | Integrar modelos personalizados ao editor | Implementado e validado nos cenários Q/R/S; remoção conjunta aprovada |
| 03.07 | Implementar conversão revisável e não destrutiva | Implementado e validado nos cenários V/W/X; consolidação 015 |
| 03.08 | Consolidar revisão e salvamento | Implementado e validado nos cenários V/Y; consolidação 015 |
| 03.09 | Executar testes de integração e regressão | Aprovado (016-B, MAN-17-A a H) |
| 03.10 | Consolidar documentação e avaliar v1.21 | v1.21 aprovada; consolidação 017 confirmada em `6c51ed4` |

### Retomada imediata: etapa 04 — Armazenamento, histórico, versões e lixeira

| ID | Tarefa | Estado |
| --- | --- | --- |
| 04.01 | Auditoria de requisitos e código | Concluída (018-A) |
| 04.02 | Integridade, autosave, concorrência e recuperação | Validada (018-B, MAN-18); 019 confirmada |
| 04.03 | Histórico, pesquisa, filtros e ordenação | Concluída (021 confirmada) |
| 04.04 | Duplicação independente | Concluída (021 confirmada) |
| 04.05 | Edição e restauração de versões históricas | Concluída no escopo (021 confirmada) |
| 04.06 | Limites, lixeira e exclusão definitiva | Concluída no escopo (023 confirmada, MAN-21-H/I) |
| 04.07 | Diálogos, conflitos e avisos | Concluída no escopo (023, MAN-20-G/M e MAN-21-F/G) |
| 04.08 | Home, contadores e atividade recente | Concluída no escopo (023, MAN-20-H e MAN-21-I) |
| 04.09 | Testes integrados e regressões | Validada (024-B, 206 testes, MAN-21-A–I) |
| 04.10 | Consolidação documental | Concluída (025 confirmada, `7ca425e`) |

### Etapa 05 — Backup, importação e criptografia

| ID | Tarefa | Estado |
| --- | --- | --- |
| 05.01 | Auditoria e decisões de escopo | Concluída (026-A, opção B) |
| 05.02 | Schema e validação de dados | Validada (026-B/rev2, 222 testes); consolidação 027-A autorizada |
| 05.03 | Exportação consistente em JSON | Pendente |
| 05.04 | Análise de arquivos e conflitos | Pendente |
| 05.05 | Resolução manual de conflitos | Pendente |
| 05.06 | Importação atômica e limites | Pendente |
| 05.07 | Exportação criptografada | Pendente |
| 05.08 | Importação criptografada | Pendente |
| 05.09 | Regressões, segurança e benchmarks | Pendente |
| 05.10 | Consolidação documental | Pendente |

### Bloco transversal de automação — próximo foco aprovado em 18/11/2026

| Solicitação | Objetivo | Estado |
| --- | --- | --- |
| 027-B | Infraestrutura Playwright e comando unificado `npm run validate` | Consolidada e confirmada em 58a1fc1 |
| 027-C | Automatizar cenários MAN prioritários, inclusive concorrência e persistência | C1 consolidada em 6e2efe1; C2 consolidada em 2fd8b99; C3 consolidada em 290cd4c; C4 validada; consolidação autorizada (confirmar ponta remota) |
| 027-D | Capturas de tela, verificações de layout e regressões visuais | Planejada |
| 027-E | GitHub Actions e relatórios/artefatos | Planejada |
| 027-F | Consolidar infraestrutura, cobertura e evidências | Planejada |

Objetivo aprovado: reduzir verificações manuais repetitivas e permitir ao assistente analisar capturas reais da interface. Playwright em navegador isolado, dados fictícios, porta dedicada, nenhum acesso ao perfil real. Adotar testes E2E complementares aos 222 atuais; verificar desktop 1440×900, tablet 768×1024 e celular 390×844 nas seis páginas principais, incluindo diálogos e estados relevantes. Acessibilidade automatizada (axe-core) e múltiplos motores são metas a planejar; estética final e aprovação das referências visuais continuam humanas. GitHub Actions sem deploy, com artefatos de testes fictícios e permissões mínimas, sujeitos a autorização específica e disponibilidade. Infraestrutura inicial e comando unificado validados localmente na 027-B/rev2; workflows ainda não existem. Não prometer cobertura percentual medida nem acesso direto ao Windows. Conferir a confirmação remota da consolidação 027-B antes de planejar 027-C. Retomar 05.03 depois de 027-F. Preservar dados, backups, main e decisões existentes.

### Etapas posteriores

Backup JSON/criptografia (integração, validação e segurança); PWA/offline; responsividade, acessibilidade, compatibilidade e regressões. Não antecipar escopo nem declarar etapa concluída sem evidência.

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

## 11. Solicitação 027-B — infraestrutura E2E local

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
- Próximo passo: revisão e autorização específica para versionar os 13 arquivos; depois 027-C. Nenhum commit/push realizado pelo script.

## 12. Solicitação 027-B-consolidação

- 027-B-consolidação: autorização específica para revisar e versionar exclusivamente os 13 arquivos da 027-B/rev2, na branch feature/backup-criptografado; main, backups, demais arquivos e dados preservados.
- CheckOnly inicial da consolidação interrompido por `git rev-parse refs/heads/main`: referência local inexistente. Nenhuma escrita, commit ou push ocorreu nessa tentativa. Rev2 do script de consolidação aceita a ausência da referência e verifica a preservação de main local, origin/main local e main remota (presença/ausência e SHA), sem criar branches. A correção é do procedimento de versionamento, não da aplicação ou dos testes.
- Revisão antes do commit: oito arquivos de infraestrutura conferidos contra a implementação autorizada e cinco documentos reconstruídos e comparados com os backups e evidências da rev2. Base 4592e6a; 222/222 Node, 3/3 E2E, build/lint aprovados na rev2. Nenhuma nova execução de testes nesta consolidação; relatório local preservado. Não confundir com validação de produção, concorrência integral, backup integrado, regressão visual ou acessibilidade.
- Este registro destina-se ao commit de consolidação; push e SHA remoto devem ser confirmados pelo log posterior, não presumidos antes de executar. Sem CI, deploy, alteração de src/, requisitos v1.23 ou início da 027-C. Após confirmação remota, próximo passo: planejamento somente leitura da 027-C, com autorização específica para sua implementação.

## 13. Solicitação 027-C1 — MAN-18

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

## 14. Solicitação 027-C1-consolidação

- 027-C1-consolidação autorizada para exatamente oito arquivos (três novos testes/helpers e cinco documentos), na branch feature/backup-criptografado, base 58a1fc1bb463e691976703191e155cc0d1b7e3e6. Nenhuma alteração em src/, dependências, configuração, especificação v1.23, IndexedDB v6 ou schema 5.
- Conferência de conteúdo dos três arquivos contra o payload da rev5 e reconstrução dos cinco documentos a partir dos backups-base e evidências efetivas: E2E-011 isolado 1/1 (38,6 s), validate integral código 0, build 1,51 s, 222/222 Node (18695.6135 ms), lint e 11/11 E2E (2,7 min). Nenhuma reexecução de testes na consolidação. Logs, traces, capturas e relatórios anteriores preservados; nenhum dado real utilizado.
- Preservar presença/ausência e SHA das referências main local, origin/main local e main remota; não criar referências nem realizar merge, force-push ou deploy. Commit e push somente dos oito arquivos autorizados. Este registro antecede o commit; confirmar SHA e ponta remota pelo log posterior, sem presumir sucesso.
- Após confirmação remota, próximo passo: planejamento/revisão de C2 em leitura, com autorização específica antes da implementação. C2 não iniciada nesta consolidação. Limitações de MAN-18 permanecem as declaradas na matriz; não é certificação de segurança, cobertura visual, compatibilidade ou backup integrado.

## 15. Solicitação 027-C2 — MAN-19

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

## 16. Solicitação 027-C2-consolidação

- 027-C2-consolidação autorizada para exatamente sete arquivos (dois novos testes/helpers e cinco documentos), na branch feature/backup-criptografado, base 6e2efe13ce67e1df3a2ba5ae210d713b53cd038c. Nenhuma alteração em src/, configurações, dependências, v1.23, IndexedDB v6 ou schema 5.
- Conferência dos dois arquivos contra o payload rev2 e reconstrução dos cinco documentos a partir dos backups-base e evidências: falha de lint inicial por dois imports não utilizados; rev2 lint aprovado, 9/9 E2E direcionados (3,5 min); validate integral código 0, build 1,09 s, 222/222 Node (24944.4967 ms), lint e 20/20 E2E (7,2 min), total 242/242. Nenhum teste reexecutado na consolidação. Logs, traces C1, relatórios anteriores e direcionado preservados. Nenhum dado real utilizado.
- Preservar presença/ausência e SHA das referências main local, origin/main local e main remota; sem merge, force-push ou deploy. Commit e push exclusivamente dos sete arquivos autorizados. Este registro antecede o commit; confirmar SHA e ponta remota pelo log posterior, sem presumir sucesso.
- Após confirmação remota, próximo passo: planejamento/revisão C3 em leitura, com autorização específica. C3 não iniciada. Limites da matriz MAN-19 permanecem: geometria funcional não é aprovação estética; concorrência representativa; Chromium, modelos oficiais e fluxos exercitados. Backup integrado, outros motores, segurança e acessibilidade ampla pendentes.

## 17. Solicitação 027-C3 — MAN-20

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

## 18. Solicitação 027-C3-consolidação

- 027-C3-consolidação autorizada para exatamente nove arquivos: src/OperationDialog.tsx e src/SchedulesPage.tsx (correção focal autorizada na rev3), tests/e2e/helpers/trash.ts e tests/e2e/trash.spec.ts, cinco documentos. Base 2fd8b996f8398a4f206a8d374c151aa5c8c11d28, branch feature/backup-criptografado. Demais arquivos de produção, configuração, dependências, v1.23, IndexedDB v6 e schema 5 preservados.
- Reconstrução dos documentos desde o backup-base; conferência dos dois componentes pelas cinco âncoras da rev3 e dos testes por SHA-256. C3 inicial 12/13 E2E (8,1 min); rev2 reproduziu a falha de foco, 35 eventos coletados e verificação do array interrompida; rev3 recuperou JSON pelo Node, corrigiu a corrida e restaurou o teste original. E2E-027 aprovado em três execuções: 18,4 s isolado, 10,6 s direcionado, 11,3 s integral. Lint e TypeScript aprovados; 1/1 isolado (29,9 s), 13/13 direcionados (7,6 min), validate código 0, build 996 ms, 222/222 Node (22070.1764 ms) e 33/33 E2E (13,2 min), total 255/255. Nenhum teste reexecutado na consolidação.
- Evidências preservadas: backups C3 inicial, rev2 e rev3; dois traces de falha, screenshots, contextos, JSON diagnóstico, trace isolado aprovado, relatórios e logs. E2E-028 usou fallback sintético em ambas as execuções da rev3; comprova listener, não foco nativo entre janelas. Mantidos limites de cobertura visual, concorrência, acessibilidade, outros motores e backup integrado.
- Preservar SHA e presença/ausência de main local, origin/main e main remota; sem merge, force-push ou deploy. Commit e push exclusivos dos nove arquivos. Este registro antecede o commit; confirmar SHA e ponta remota pelo log posterior. Próximo passo após confirmação: planejamento/revisão C4 somente leitura com autorização específica. C4 não iniciada.

## 19. Solicitação 027-C4 — MAN-21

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

## 20. Solicitação 027-C4-consolidação

- 027-C4-consolidação autorizada para exatamente sete arquivos: tests/e2e/helpers/recovery.ts e tests/e2e/recovery.spec.ts, mais cinco documentos. Base 290cd4c5e1f0aa70de58e25f3b11cf211027c87e, branch feature/backup-criptografado. Src/, quatro helpers anteriores, testes anteriores, configurações, dependências, v1.23, IndexedDB v6 e schema 5 preservados. Correção de foco C3 e 35 eventos diagnósticos preservados.
- Reconstrução dos cinco documentos desde backup-base e do E2E-035 desde versão inicial com única substituição autorizada, conferência SHA-256 dos dois testes. C4 inicial 8/9 (4,8 min); E2E-034 isolado 1/1 (38,1 s), falha E2E-035 por heading inexistente no bloco omitido. Rev2: unicidade, aviso de omissão e botão Restaurar; sem alteração em src/ ou demais cenários. E2E-035 aprovado em três execuções (32,9 s isolado, 22,4 s direcionado, 24,0 s integral); TypeScript e lint aprovados; 1/1 isolado (45,0 s), 9/9 direcionados (4,5 min), validate código 0, build 1,09 s, Node 222/222 (22070.6112 ms), E2E 42/42 (17,8 min), total 264/264. 39/39 cenários MAN prioritários automatizados, além de três smoke; não equivale a cobertura integral. Nenhum teste reexecutado na consolidação.
- Evidências preservadas: backups/solicitacao027C4-20261118-204444-492/ e backups/solicitacao027C4-rev2-20261118-210210-666/, traces isolados aprovados E2E-034 e E2E-035, trace da falha inicial, screenshot, contexto, relatórios HTML e logs. E2E-034 comprovou encerramento normal e reabertura do Chromium em quatro execuções, não falha abrupta. E2E-028 manteve fallback sintético; não comprova foco nativo. Permanecem limites de cobertura visual, acessibilidade, outros motores, backup integrado, segurança e desempenho.
- Preservar main local/origin/main e main remota, 274 não rastreados por caminhos e SHA-256; sem merge, force-push ou deploy. Commit e push exclusivos dos sete arquivos. Este registro antecede o commit; confirmar SHA e ponta remota pelo log posterior. Após confirmação, 027-C encerrada no escopo; 027-D somente com autorização específica, não iniciada. E e F pendentes; depois retomar 05.03.
