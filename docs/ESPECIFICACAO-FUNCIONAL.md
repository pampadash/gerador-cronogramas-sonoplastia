# Especificação Funcional — Gerador de Cronogramas para Sonoplastia

## Checkpoint vigente — PRE-12E (30/11/2026)

**Responsável e autor do projeto:** Yan William Veloso da Costa (Amarath Pampadash).

- Base anterior homologada: `0a5fcc8f95b8e21d64d4fa3d0ad1c682b88c76c1`, main e feature sincronizadas, CI [#14](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/46337528709) e [#15](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/46338180950) aprovadas. A CI é seletiva; resultados anteriores não homologam automaticamente a adaptação de hospedagem.
- PRE-12D: revisão humana relatada 16/16 favorável, teclado favorável com confirmação complementar da visibilidade responsiva e semântica de Rolagem suave. Contraste não integralmente medido e cold-start DEV aceitos como ressalvas; manter verificações em produção e corrigir violações efetivamente identificadas. Não há certificação WCAG. Sete diretrizes de suporte e privacidade aprovadas.
- PRE-11C / PRE-12E: Deploybase Free priorizada em substituição à preferência anterior por Cloudflare Pages (DEC-031), condicionada às verificações jurídicas, financeiras e técnicas. Formulário mostrou Free (0/1), repo privado, main, raiz, Vite 8, npm, `npm run build`, `dist` e slug disponível `https://cronossom.on.deploybase.dev/`. Disponibilidade não equivale a reserva ou deploy. Cadastro via GitHub; acesso efetivo da instalação deve se restringir ao repositório selecionado. Não clicar Deploy nesta fase: o primeiro build publica e pushes posteriores na main podem publicar automaticamente.
- PRE-12E adapta apenas sete arquivos públicos/entrada e sete documentos de referência; preserva versão 1.0.0, especificação funcional v1.24, implementação, dependências, dados, identidade visual e `_headers`. PRE-12F deve validar alterações; PRE-12G exige autorização de Git, seguida de CI e integração protegida. PRE-13/14 (tag, release, deploy) permanecem separados e não autorizados. PRE-15 inclui verificações reais de HTTPS, 404, cabeçalhos, cookies/rede, acessibilidade, armazenamento e backup. Parecer técnico anterior favorável com ressalvas; publicação condicionada ao fechamento jurídico e operacional. Não confundir adaptação com aceite de publicação.

O checkpoint de 29/11 e as referências históricas abaixo são preservados como evidências de fases anteriores; este checkpoint prevalece para a hospedagem pretendida e o estado vigente. Nenhuma migração de dados é executada: o armazenamento do navegador é segregado por origem.

A seção 15 e referências anteriores à Cloudflare documentam a preferência original; para o primeiro lançamento, a preferência atual é Deploybase Free sob PRE-11C, nos limites desta revisão da DEC-031. Nenhuma regra funcional de v1.24 muda.

## Checkpoint histórico — PRE-12 (29/11/2026)

**Responsável e autor do projeto:** Yan William Veloso da Costa (Amarath Pampadash).

- Especificação funcional **v1.24 / DEC-049** mantida: nenhum requisito, critério ou identificador alterado. Produto candidato 1.0.0; etapas 01–05 concluídas no escopo, 06 encerrada por decisão de escopo, 07 em fechamento.
- Candidato 1.0.0, base homologada `a39bb0335cfeb963726528c807fe9f41c9cd71c7`; integração fast-forward concluída, preservando 68 commits e a branch de trabalho. CI [feature #12](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/46326243975) e [main #13](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/46328020334) aprovadas (build, Node, ESLint e 9 E2E Chromium seletivos em cada execução).
- PRE-07A: 258/258 Node, 219/224 E2E, cinco timeouts; PRE-07B: os cinco retestes passaram sem alteração do candidato. Cobertura consolidada de 482 casos aprovados (258 Node + 224 E2E em duas execuções), não uma única rodada sem falhas. D5 18/18, sem atualização de snapshots na regressão final. Build, lint e auditorias npm completa e de produção aprovados nas execuções registradas.
- PRE-08 REV2: duas correções de whitespace antes dos commits; build preservou os 41 hashes do dist homologado. Aceite visual V11 Royal e rebaseline protegido PRE-05E já concluídos.
- Acessibilidade: inconclusivos axe permanecem para revisão/decisão explícita; nenhuma certificação WCAG. Cold-start DEV: ressalva registrada, causa não comprovada; não equivale a falha em produção.
- PRE-11: DPA geral aplicável ao self-service, mecanismo brasileiro de transferência internacional e retenção interna do Pages Free ainda não esclarecidos; consulta à equipe de privacidade enviada conforme relato do responsável. Práticas operacionais de suporte/conservação e aceite de riscos residuais aguardam confirmação. Nenhuma declaração de conformidade LGPD.
- PRE-12: consolidação documental autorizada; tag, release, deploy e homologação em produção continuam pendentes. Cloudflare Pages Free, `cronossom.pages.dev` pretendido, ainda sem comprovação de reserva ou disponibilidade. Não clicar Save and Deploy antes dos gates e autorização específica.

O bloco de identificação original abaixo descreve a revisão de escopo de 22/11/2026, não o estado corrente de implementação.

Os registros abaixo permanecem como histórico dos respectivos checkpoints; em caso de divergência temporal, consultar este resumo vigente e o registro de pré-lançamento. Nenhum resultado histórico foi reclassificado como nova execução.

---

- **Versão:** 1.24 (DEC-049; v1.23 de 18/11/2026 preservada como marco histórico)
- **Estado:** requisitos funcionais aprovados; implementação em andamento, com pendências de integração e validação registradas neste documento.
- **Repositório:** `pampadash/gerador-cronogramas-sonoplastia`
- **Última revisão de escopo:** 2026-11-22 (DEC-049, opção A; sem implementação de PWA/offline)
- **Implementação:** parcial; verificar a seção de estado atual e as pendências antes de considerar o produto concluído.
- **Validação:** etapa 05 concluída no escopo executado até o commit `6905b28`, CI #45096668083 aprovada; 258 Node, 18/18 D5 e E2E dirigidos previamente relatados. A homologação integral da etapa 07 permanece pendente; consultar `docs/TESTES.md`.

## 1. Objetivo

Criar um site responsivo para montar, editar, organizar, salvar e gerar cronogramas de programação de sonoplastia em texto pronto para copiar e enviar pelo WhatsApp. O produto será um site convencional acessado pelo navegador, sem PWA instalável ou garantia de uso offline na primeira versão; não será aplicativo Android nativo (DEC-049).

Princípios:
- Simplicidade e interface clara.
- Controle explícito do usuário sobre criação de versões, restauração, importação e exclusão definitiva.
- Preservação de conteúdo e versões.
- Privacidade por padrão e armazenamento local na primeira versão.
- Backups portáveis.
- Comportamento previsível, sem geração por IA nem APIs de IA.

## 2. Escopo da primeira versão

### Incluído
- Modelos oficiais de sábado e domingo.
- Editor visual e editor de texto livre.
- Modelos personalizados.
- Geração de texto para WhatsApp.
- Salvamento automático de rascunhos.
- Histórico, versões, duplicação e lixeira.
- Exportação e importação JSON.
- Backup opcional protegido por senha, condicionado à implementação e validação criptográfica adequadas.
- Acesso pelo navegador com disponibilidade de rede para abertura e recarga confiáveis; dados de trabalho persistem localmente no dispositivo.
- Layout responsivo e acessibilidade básica.

### Fora do escopo inicial
- Login ou contas.
- Backend, banco de dados remoto ou sincronização automática.
- Envio automático para WhatsApp.
- Integração com Louvor JA.
- Geração de conteúdo por IA.
- PWA instalável e disponibilidade offline garantida na primeira versão (DEC-049; possibilidade futura mediante decisão e testes próprios).
- Publicação ou hospedagem escolhida antes da comparação de opções e aprovação.

## 3. Interface proposta

Áreas principais:
1. Início.
2. Criar cronograma.
3. Meus modelos.
4. Meus cronogramas.
5. Configurações e backup.

No desktop, editor e prévia podem aparecer lado a lado; em telas menores, empilhados. A prévia deve representar fielmente o texto que será copiado. A ação de copiar precisa indicar sucesso ou falha e oferecer alternativa manual de seleção/cópia.

Direção visual aprovada (DEC-030): A — Clean e funcional, cor principal azul e densidade equilibrada. Usar hierarquia visual clara, cartões discretos e controles consistentes. Priorizar uso móvel sem prejudicar o fluxo de trabalho em desktop. No desktop, editor e prévia podem ficar lado a lado; em telas menores, empilhados. Esta decisão define a direção visual, não autoriza por si só o início da implementação.

## 4. Formato de saída para WhatsApp

### 4.1 Cabeçalho
Usar nome da programação e data no formato `dd/mm/aaaa`, delimitados por três crases literais. Exemplo:

```
```Culto de Sábado (17/10/2026)```
```

### 4.2 Campos e seções
- Rótulos com valor usam asteriscos literais ao redor do rótulo e dos dois-pontos; o valor fica fora do negrito. Exemplo: `*Hino Inicial (E.S.):* Nome do Hino - 15`.
- Títulos sem dois-pontos preservam seu formato, por exemplo `*● Sermão*`.
- Preservar asteriscos, crases, símbolos, links e quebras de linha literalmente.
- Uma linha em branco entre seções.
- Não adicionar linhas em branco no começo ou no final.
- Preservar a ordem definida no modelo.
- O marcador genérico vazio é `indefinido`; nos campos especiais Regência, Cantor(a) do Dia e Mensagem Musical completamente vazia, usar `Indefinido`.
- Campos opcionais vazios são omitidos quando a regra do modelo determinar.
- Campos obrigatórios vazios geram o marcador definido pela regra do campo e aviso na revisão.

### 4.3 Hinos
Cada hino possui dois campos independentes: **Nome do Hino/Música** e **Nº no NHA/Nome da Coletânea**.

| Entrada | Saída |
| --- | --- |
| Nome e identificador | `Nome do Hino - 15` |
| Só nome | `Nome do Hino - indefinido` |
| Só identificador | `indefinido - 15` |
| Ambos vazios | `indefinido` |

Hinos congregacionais aceitam de zero a três itens; se houver zero, a seção inteira é ocultada. Hinos iniciais e finais permanecem no modelo mesmo quando seus campos estão vazios. A consulta de dados de hinos é manual nesta versão; sem integração com Louvor JA.

### 4.4 Mensagem musical
Cada item permite música, responsável (cantor, compositor, grupo ou artista) e link opcional.
- Música + responsável: `Nome da Música - Nome do Artista`.
- Só música: nome da música.
- Só responsável: nome do responsável.
- Link preenchido: em linha própria, sem prefixo `Link:`; o modelo de domingo conserva o marcador `• `. Links das demais seções seguem suas regras próprias.
- Todos os campos vazios: `Indefinido`.

Regência e Cantor(a) do Dia são campos independentes; quando vazios, ambos geram `Indefinido`. Cantor(a) do Dia identifica a pessoa responsável pelas mensagens musicais.

### 4.5 Anúncios
Lista dinâmica de zero a dez anúncios no modelo oficial de sábado. Limite preventivo aprovado em 2026-11-14 (DEC-044), para previsibilidade e otimização; não implica comprovação de travamento acima do limite. Cada anúncio tem nome e tipo: Imagem, Vídeo, Áudio ou Indefinido. O tipo inicial é Indefinido.
- Item preenchido: `• Nome do Anúncio - Tipo`.
- Nome vazio em item ativo: `• indefinido - Indefinido`.
- Nenhum anúncio: manter a seção e gerar `• indefinido`.
A seção oficial não pode ser removida dos modelos oficiais.

## 5. Modelos oficiais

A estrutura oficial é protegida. As classificações abaixo foram aprovadas pelo usuário em 2026-10-19. A classificação do bloco não elimina as regras específicas de seus campos.

### 5.1 Sábado — estrutura proposta
1. Momentos Prévios 1
2. Hinos Congregacionais (E.S.) — zero a três; ocultar seção se vazia.
3. Hino Inicial (E.S.)
4. Oração Inicial
5. Informativo Mundial das Missões
6. Mensagem Musical
7. Estudo da Lição
8. Hino Final (E.S.)
9. Anúncios — seção obrigatória.
10. Momentos Prévios 2 — grupo opcional, removível na cópia junto aos Hinos Congregacionais (Culto).
11. Hinos Congregacionais (Culto) — zero a três; ocultar seção se vazia.
12. Hino Inicial (Culto)
13. Oração Intercessora
14. Provai e Vede
15. Dízimos e Ofertas (Recolhimento): Quero Ofertar — valor protegido.
16. Mensagem Musical
17. Sermão
18. Hino Final (Culto)
19. Oração Final
20. Música de Saída: Permaneça Em Mim — valor protegido.
21. Regência
22. Cantor(a) do Dia

### 5.2 Domingo — estrutura proposta
1. Momentos Prévios
2. Hinos Congregacionais — zero a três; ocultar seção se vazia.
3. Hino Inicial
4. Oração Inicial Intercessora
5. Provai e Vede (Ano Passado)
6. Dízimos e Ofertas (Recolhimento): Quero Ofertar — valor protegido.
7. Mensagem Musical
8. Sermão
9. Hino Final
10. Oração Final
11. Música de Saída: Permaneça Em Mim — valor protegido.
12. Regência
13. Cantor(a) do Dia

### 5.3 Proteções
- Não alterar diretamente a estrutura oficial.
- Campos fixos preservam seus valores em cópias.
- Momentos Prévios 2 do sábado pode ser removido da cópia; a remoção omite também Hinos Congregacionais (Culto), mantendo os valores para restauração. Não modifica snapshots históricos.
- Hinos congregacionais aceitam zero a três itens.
- A seção de anúncios permanece no modelo oficial.
- Valores protegidos “Quero Ofertar” e “Permaneça Em Mim” não podem ser alterados.
- Criar cronograma não modifica o modelo original.

### 5.4 Classificações aprovadas

Legenda:
- **Fixo:** bloco/estrutura protegidos; os valores definidos como fixos não podem ser editados.
- **Obrigatório + conteúdo editável:** o bloco permanece no modelo oficial, mas seu conteúdo pode ser preenchido/alterado conforme as regras específicas.
- **Opcional:** pode ser ocultado ou removido somente nos casos expressamente permitidos.
- **Fixo + conteúdo editável:** a estrutura e os valores protegidos permanecem intactos; apenas campos expressamente editáveis podem ser alterados.

**Sábado**

| Bloco | Classificação aprovada | Regra específica |
| --- | --- | --- |
| Momentos Prévios 1 | Fixo | Preservar o bloco oficial. |
| Hinos Congregacionais (E.S.) | Opcional | De zero a três; ocultar a seção se houver zero. |
| Hino Inicial (E.S.) | Obrigatório + conteúdo editável | Aplicar as regras de campos vazios de hinos. |
| Oração Inicial | Fixo | Preservar o bloco oficial. |
| Informativo Mundial das Missões | Obrigatório + conteúdo editável | Conteúdo preenchível conforme o formato do modelo. |
| Mensagem Musical (após Informativo) | Obrigatório + conteúdo editável | Música, responsável e link opcionais conforme as regras da mensagem musical. |
| Estudo da Lição | Fixo | Preservar o bloco oficial. |
| Hino Final (E.S.) | Obrigatório + conteúdo editável | Aplicar as regras de campos vazios de hinos. |
| Anúncios | Obrigatório + conteúdo editável | Seção não removível; lista dinâmica de até dez itens e tipos conforme as regras de anúncios. |
| Momentos Prévios 2 | Opcional | Grupo pode ser removido de uma cópia junto aos Hinos Congregacionais (Culto); valores restauráveis. |
| Hinos Congregacionais (Culto) | Opcional | De zero a três; ocultar a seção se houver zero. |
| Hino Inicial (Culto) | Obrigatório + conteúdo editável | Aplicar as regras de campos vazios de hinos. |
| Oração Intercessora | Fixo | Preservar o bloco oficial. |
| Provai e Vede | Obrigatório + conteúdo editável | Conteúdo preenchível; preservar rótulo e formato oficial. |
| Dízimos e Ofertas (Recolhimento): Quero Ofertar | Fixo | Rótulo e valor “Quero Ofertar” protegidos. |
| Mensagem Musical (após Dízimos e Ofertas) | Obrigatório + conteúdo editável | Música, responsável e link opcionais conforme as regras da mensagem musical. |
| Sermão | Fixo | Preservar o título/bloco oficial. |
| Hino Final (Culto) | Obrigatório + conteúdo editável | Aplicar as regras de campos vazios de hinos. |
| Oração Final | Fixo | Preservar o bloco oficial. |
| Música de Saída: Permaneça Em Mim | Fixo | Rótulo e valor “Permaneça Em Mim” protegidos. |
| Regência | Obrigatório + conteúdo editável | Pessoa editável; vazio gera “Indefinido”. |
| Cantor(a) do Dia | Obrigatório + conteúdo editável | Pessoa editável; vazio gera “Indefinido”. |

**Domingo**

| Bloco | Classificação aprovada | Regra específica |
| --- | --- | --- |
| Momentos Prévios | Fixo | Preservar o bloco oficial. |
| Hinos Congregacionais | Opcional | De zero a três; ocultar a seção se houver zero. |
| Hino Inicial | Obrigatório + conteúdo editável | Aplicar as regras de campos vazios de hinos. |
| Oração Inicial Intercessora | Fixo | Preservar o bloco oficial. |
| Provai e Vede (Ano Passado) | Obrigatório + conteúdo editável | Conteúdo preenchível; preservar rótulo e formato oficial. |
| Dízimos e Ofertas (Recolhimento): Quero Ofertar | Fixo | Rótulo e valor “Quero Ofertar” protegidos. |
| Mensagem Musical | Obrigatório + conteúdo editável | Música, responsável e link opcionais conforme as regras da mensagem musical. |
| Sermão | Fixo | Preservar o título/bloco oficial. |
| Hino Final | Obrigatório + conteúdo editável | Aplicar as regras de campos vazios de hinos. |
| Oração Final | Fixo | Preservar o bloco oficial. |
| Música de Saída: Permaneça Em Mim | Fixo | Rótulo e valor “Permaneça Em Mim” protegidos. |
| Regência | Obrigatório + conteúdo editável | Pessoa editável; vazio gera “Indefinido”. |
| Cantor(a) do Dia | Obrigatório + conteúdo editável | Pessoa editável; vazio gera “Indefinido”. |

## 6. Editor visual e texto livre

### Editor visual
Apresentar campos conforme o modelo. Listas podem permitir adicionar, remover e reordenar itens conforme as regras do modelo.

### Editor de texto livre
Permitir texto arbitrário, mantendo conteúdo literal, ordem, símbolos, links, espaços e quebras de linha.

### Conversão de texto livre para visual
- Reconhecimento completo: apresentar estrutura detectada para revisão.
- Reconhecimento parcial: mostrar trechos reconhecidos e não reconhecidos e exigir confirmação explícita.
- Sem reconhecimento confiável: permanecer em texto livre.
- Não descartar conteúdo silenciosamente.
- Permitir comparar original e resultado.
- Preservar trechos não reconhecidos como blocos de texto livre.
- Manter o original integral como versão separada antes de persistir o rascunho visual; conversão não pode substituir irreversivelmente o conteúdo.
- Reconhecer localmente conforme rótulos e formatos do modelo; não inferir campos ambíguos. Alternância de modo não equivale a conversão.
- Exigir resolução explícita de conflitos com campos preenchidos; trechos recusados e não reconhecidos ficam como blocos literais editáveis, anexados após a estrutura visual em sua ordem relativa. A ordem integral é preservada na versão original.
- Verificar espaço no histórico para original e futura versão visual. Cancelamento não cria versão; falha de persistência não deve anunciar sucesso. Listas acima do limite do modelo não devem ser truncadas durante a conversão.

## 7. Modelos personalizados

Permitir criar, duplicar e organizar modelos próprios; adicionar, remover, duplicar e reordenar blocos; definir campos fixos, editáveis, obrigatórios e opcionais; personalizar rótulos, pontuação, marcadores literais, posição do valor, comportamento de campo vazio e ocultação de campos opcionais vazios.

Configuração por controles da interface, sem execução de código arbitrário. Alterar ou excluir um modelo não modifica cronogramas existentes criados a partir dele. Rascunhos visuais e versões conservam snapshots independentes da definição utilizada, inclusive regras de formatação e limites. Novos modelos oficiais podem evoluir sem reinterpretar snapshots anteriores; referências legadas não resolvidas não são substituídas silenciosamente por definições atuais.

## 8. Salvamento e criação de versões

### 8.1 Salvamento automático
- Tentar salvar após 0,5 a 1 segundo sem novas alterações.
- Fazer tentativas adicionais em momentos apropriados do ciclo de vida da página, sem depender exclusivamente de eventos de fechamento.
- Mostrar “Salvo” apenas após confirmar a gravação.
- Avisar em caso de falha, preservar dados em memória quando possível, tentar novamente com segurança e oferecer exportação de emergência dos dados recuperáveis.
- Não prometer recuperação absoluta.

### 8.2 Registro de nova versão
1. Preencher ou editar o cronograma.
2. Conferir a prévia completa.
3. Destacar campos obrigatórios vazios.
4. O usuário decide explicitamente quando salvar uma nova versão no histórico.
O usuário pode voltar para editar antes de salvar. Campos vazios podem ser avisos, não bloqueios, quando houver marcador de substituição definido. A revisão distingue avisos (incluindo links inválidos) de bloqueios (por exemplo, excesso de itens ou ausência de substituto obrigatório); confirmação só ocorre com prévia válida e sem bloqueios. Cancelar não cria versão, e salvamento idêntico à versão de referência não duplica o histórico. Autosave não cria versões por si só.

### 8.3 Identificadores e versões
- Cada cronograma possui identificador estável.
- Cada versão possui identificador único.
- Versões históricas não são sobrescritas.
- Editar uma versão histórica cria um rascunho independente, sem alterar a versão de origem, conforme DEC-039.
- Um novo rascunho pode partir de qualquer versão anterior.
- Restaurar uma versão antiga cria um novo rascunho e preserva as versões posteriores.
- Cronograma criado a partir de modelo não altera o modelo.
## 9. Histórico, duplicação e lixeira

Histórico com ordenação cronológica pela data da programação, pesquisa por nome/data, filtro por tipo, visualização de versões, duplicação, criação de nova versão e exclusão com confirmação. Nomes e datas duplicados são permitidos.

Duplicar cria registro independente com sufixo inicial `(Cópia)`, novo identificador e original intacto. Conforme DEC-045, escolher somente a versão selecionada (padrão) ou todo o histórico ativo; não copiar rascunhos ou versões excluídas.

Regras da lixeira:
- Excluir cronograma move todo o conjunto de versões para a lixeira.
- Permanecer na lixeira até esvaziamento manual; sem exclusão automática por tempo.
- Qualquer versão pode ser movida individualmente para a lixeira, sem distinção de estado.
- A exclusão definitiva exige que o cronograma ou a versão individual já esteja na lixeira e confirmação explícita, conforme DEC-016 revisada pela DEC-046.
- Excluir definitivamente um cronograma completo elimina todas as suas versões; excluir uma versão individual de cronograma ativo não elimina o cronograma nem outras versões. O pai continua ativo mesmo se não restar nenhuma versão.
- Permitir quatro modalidades de esvaziamento: todos os cronogramas excluídos, todas as versões excluídas individualmente de cronogramas ativos, tudo da lixeira ou seleção manual de itens de ambas as categorias. Oferecer também exclusão definitiva de item individual.
- A seleção manual começa vazia e é limpa após atualização da lixeira ou conclusão da operação. Exibir quantidades de cronogramas e versões sem duplicidade, aviso de irreversibilidade e cancelamento. Revalidar os alvos e conjuntos coletivos na mesma transação, bloquear alterações concorrentes e reverter integralmente em caso de falha. Preservar rascunhos editáveis; impedir novas gravações históricas derivadas de origens purgadas.
- Restaurar cronograma recupera o registro e suas versões que não foram excluídas individualmente, preservando IDs; versões excluídas individualmente permanecem recuperáveis separadamente. Respeitar os limites de ativos.

## 10. Armazenamento e privacidade

Arquitetura proposta:
- IndexedDB: cronogramas, versões, modelos e histórico.
- localStorage: preferências pequenas.
- JSON: exportação/importação.
- Service worker/cache offline: não exigidos nem planejados para a primeira versão (DEC-049).

Sem login, sincronização automática ou envio remoto de cronogramas na primeira versão. Dados locais não são automaticamente criptografados. Limpar dados do navegador, perder o dispositivo ou falha de armazenamento pode causar perda; backups externos são importantes. Backup pode conter nomes, links e conteúdo dos cronogramas e deve ser armazenado com cuidado.

A primeira versão não garante que a aplicação abra ou recarregue sem internet. O IndexedDB conserva dados no navegador, mas não substitui arquivos necessários para iniciar a interface; backups externos permanecem essenciais.

## 11. Backup e restauração

O backup completo inclui cronogramas (inclusive lixeira), versões históricas, modelos personalizados e rascunhos editáveis (DEC-048, schema 5). Preservar os dois modos, data, snapshots, omissões, fragmentos, conteúdo e metadados de identidade/revisão dos rascunhos, inclusive trabalhos incompletos; não exportar identidades temporárias de sessão. Aceitar schemas 1 a 4 e normalizá-los sem apagar rascunhos locais por ausência da coleção. Preservar referências legadas não resolvidas sem substituição silenciosa; modelos oficiais protegidos. O schema e validador 5 foram implementados e testados na 026-B/rev2; exportação e importação JSON e criptografada foram integradas nas etapas 05.03–05.08 e verificadas nos testes dirigidos registrados, sem homologação integral da etapa 07. IndexedDB v6 e formatos de envelope/backup 1 mantidos.

Oferecer exportação JSON comum. A proposta técnica da DEC-033 embasou a integração das etapas 05.07–05.08; as evidências atuais não equivalem a auditoria independente de segurança nem a autorização de produção. A opção criptografada usará Web Crypto API: AES-GCM-256 com IV aleatório de 96 bits e tag de 128 bits; chave derivada da senha por PBKDF2-HMAC-SHA-256, salt aleatório de pelo menos 16 bytes e parâmetro inicial de 600.000 iterações, a calibrar com benchmark nos navegadores suportados. O arquivo deve conter versão de formato/esquema e parâmetros necessários para recuperação, salt, IV e ciphertext; nunca senha nem chave derivada.

Importação:
1. Selecionar arquivo.
2. Validar esquema, estrutura, campos obrigatórios, compatibilidade e integridade.
3. Comparar itens novos, duplicados e conflitos.
4. Permitir resolução manual.
5. Pedir confirmação explícita.
6. Aplicar alterações apenas após confirmação.

Não sobrescrever automaticamente. Arquivos inválidos/incompatíveis devem ser rejeitados sem alterar dados locais. Modelos oficiais protegidos não podem ser alterados pela importação. O módulo criptográfico está integrado aos fluxos de exportação/importação de backup, com testes unitários e E2E dirigidos; a segurança para produção e a compatibilidade ampla ainda exigem homologação específica. Exigir teste de senha incorreta, arquivo adulterado, integridade, recuperação em outro navegador/dispositivo, incompatibilidade de formato e preservação dos dados locais quando a importação falhar. A senha esquecida não pode ser recuperada; informar isso claramente. Se não for possível validar, não disponibilizar o recurso.

## 12. Navegadores e acessibilidade

Priorizar versões estáveis atuais e versões anteriores recentes, quando viável, de Chrome, Edge, Samsung Internet, Firefox e Safari. Diferenças entre navegadores devem ser testadas, não presumidas como equivalentes.

Nesta versão, testes de instalação PWA e de abertura offline não são critérios de aprovação; a etapa 07 validará os fluxos do site convencional em navegadores suportados (DEC-049).

Acessibilidade: navegação por teclado, rótulos claros, suporte a leitores de tela, foco visível, contraste adequado, mensagens de erro claras, confirmações destrutivas, layout responsivo e alternativa manual de cópia.

## 13. Critérios de aceitação

Todos começam como **Não testado**; nenhum teste é considerado aprovado sem execução e evidência.

| ID | Critério |
| --- | --- |
| CA-01 | Cabeçalho, símbolos e marcadores gerados exatamente como especificado. |
| CA-02 | Pontuação, links, símbolos e quebras de linha preservados. |
| CA-03 | Regras de campos vazios dos hinos corretas. |
| CA-04 | Regras de mensagens musicais corretas. |
| CA-05 | Estrutura e valores protegidos dos modelos preservados. |
| CA-06 | Salvamento de rascunho e falhas indicados corretamente. |
| CA-07 | Nova versão criada apenas após confirmação explícita. |
| CA-08 | Versões anteriores preservadas. |
| CA-09 | Exclusão, restauração e esvaziamento da lixeira corretos. |
| CA-10 | Backup importado sem sobrescrita automática. |
| CA-11 | Critério histórico suspenso na v1.24: funcionamento offline após preparação não é exigido na primeira versão (DEC-049). |
| CA-12 | Interface utilizável em celular, tablet e computador. |
| CA-13 | Nenhum envio automático de dados a servidores. |
| CA-14 | Exportação e recuperação consistentes. |
| CA-15 | Antes do deploy, refinamento estético final com identidade visual própria e sem aparência genérica; após as mudanças, regressões, acessibilidade, responsividade e aprovação visual explícita. |

## 14. Etapas de desenvolvimento

1. Fundação: estrutura, interface inicial, configuração e compilação.
2. Modelos oficiais e geração de texto.
3. Editores, modelos personalizados e conversão revisável.
4. Armazenamento, histórico, versões e lixeira.
5. Backup, importação e criptografia.
6. Decisão de escopo sobre PWA/offline: opção A aprovada, sem implementação na primeira versão (DEC-049).
7. Homologação funcional e técnica, refinamento estético final (07.07), revalidação pós-mudanças (07.08) e aceite final visual/técnico (07.09), antes de qualquer decisão de deploy.

Registrar mudanças, evidências e pendências por etapa. Classificar testes como Aprovado, Reprovado ou Não testado. Usar dados de teste em operações destrutivas. Não alegar testes sem executá-los.

## 15. Hospedagem

> **Atualização PRE-12E:** Deploybase Free é a preferência vigente, condicionada aos gates de publicação. Os parágrafos a seguir registram a preferência histórica; prevalece o checkpoint vigente.

Cloudflare Pages foi aprovado como hospedagem pretendida (DEC-031), após comparação preliminar. “Gratuito” não significa ilimitado. Antes de conectar o repositório, criar o projeto, configurar deploy ou publicar, confirmar os limites atuais e obter autorização explícita específica.

## 16. Registro de decisões

- **DEC-019:** backup JSON comum e opção criptografada por senha, condicionada à validação.
- **DEC-020:** priorizar navegadores estáveis atuais e versões anteriores recentes.
- **DEC-021:** salvamento automático com confirmação real de sucesso e tratamento de falhas.
- **DEC-022:** prévia completa, destaque de campos vazios e confirmação antes de criar uma nova versão; a referência anterior à finalização foi substituída pela DEC-043.
- **DEC-023:** itens permanecem na lixeira até esvaziamento manual.
- **DEC-024:** a antiga restrição especial de exclusão de versões finalizadas foi revogada pela DEC-043; permanecem válidas as regras gerais de exclusão e lixeira.
- **DEC-043:** remoção integral do conceito de versões finalizadas; todas as versões seguem as mesmas regras de edição, histórico, exclusão recuperável, restauração e exclusão definitiva.
- **DEC-044:** manter dez anúncios no oficial de sábado, remoção conjunta aprovada, preservação de snapshots e consolidação do editor na v1.21; ver registro de decisões.
- **DEC-045:** escolha entre duplicação da versão selecionada ou de todo o histórico ativo.
- **DEC-046:** revisão da DEC-016; exclusão definitiva individual e quatro modalidades de esvaziamento, confirmadas, atômicas e sem exclusão automática. Consolidação na v1.22.
- **DEC-047:** recuperação independente de rascunhos persistidos de sessões anteriores (opção A); implementação validada na 024-B, v1.22 mantida.
- **DEC-048:** backup completo com rascunhos editáveis (opção B), schema 5 compatível com 1–4, v1.23 na 027-A.
- **DEC-049:** revisão da DEC-001 para o lançamento inicial: site convencional, sem PWA instalável e sem garantia de abertura offline; v1.24. IndexedDB e backups preservados.

## 17. Pendências de implementação e validação

1. Concluir o bloco transversal de automação aprovado (027-B–F), depois revisar e aprovar cada escopo de integração de backup/criptografia, conflitos, atomicidade, segurança e testes.
2. Definir a licença do código antes de qualquer eventual mudança do repositório para público.
3. Obter autorização específica antes de conectar o repositório ao Cloudflare Pages, configurar deploy ou publicar.

## 18. Estado do projeto

Esta especificação foi aprovada como base funcional em 2026-10-19; as classificações dos modelos oficiais foram aprovadas na versão 1.16, a direção visual foi aprovada na versão 1.17 e a proposta técnica de backup criptografado foi documentada na versão 1.18 e aprovada como base de planejamento na versão 1.19. A aprovação não equivale à implementação ou validação de segurança; as pendências acima continuam abertas. A aprovação da especificação não significa que todo o código foi implementado nem que todos os testes foram executados. Em 2026-11-14, a etapa 03 foi implementada e validada nos cenários registrados (154 testes automatizados e MAN-17-A a H); a v1.21 foi autorizada na 017. Em 2026-11-17, 04.01–04.08 foram validadas no escopo registrado (197 testes automatizados e MAN-20-A a M), com v1.22 autorizada na 023; a 024-B validou recuperação independente e regressões integradas (206 testes e MAN-21-A a I). Consolidação final 025 confirmada em `7ca425e`, etapa 04 encerrada no escopo. Em 2026-11-18, 026-B/rev2 validou schema 5 com 222 testes, v1.23 autorizada na 027-A. Etapa 05 prossegue após bloco transversal de automação 027-B–F aprovado, ainda não implementado. Backup integrado, PWA, segurança, desempenho, compatibilidade e deploy continuam pendentes.

## 19. Regras aprovadas de histórico, limites e interface

### 19.1 Identidade e salvamento
- Cada cronograma representa um registro independente, identificado por ID próprio. Modelo e data não são suficientes para determinar a identidade.
- Cronogramas de sábado e domingo devem permanecer independentes, mesmo com a mesma data.
- Alterar a data de um cronograma e salvar uma nova versão deve criar outro cronograma independente, preservando o registro anterior.
- Iniciar uma nova criação deve gerar uma identidade independente, ainda que o modelo e a data coincidam com outro cronograma.
- O salvamento automático persiste somente o rascunho editável; não cria versões históricas. Somente a ação explícita de salvar nova versão pode acrescentar uma versão ao histórico.
- A retomada de um rascunho após recarga deve continuar possível, sem reutilizar a identidade de outro cronograma. Na implementação validada (DEC-047), rascunhos de sessões anteriores podem ser listados e recuperados explicitamente como cópias independentes, sem alterar o original ou criar versão automaticamente. Preservam-se os dois modos, data, snapshot, omissões e fragmentos. A recuperação depende de dados persistidos; legados não resolvidos permanecem preservados sem substituição silenciosa da definição.

### 19.2 Home
- Não exibir um contador separado de rascunhos na Home; esse indicador não oferece informação suficientemente distinta do total de cronogramas salvos.
- Exibir a quantidade de cronogramas ativos/salvos, conforme a definição do armazenamento.
- A atividade recente deve mostrar no máximo três cronogramas distintos, ordenados pela atualização mais recente. Versões diferentes do mesmo cronograma não ocupam posições separadas. Exclusão, restauração e purga individual de versão atualizam a atividade do pai; atualizar a Home ao retornar à página ou ao recuperar o foco da janela.

### 19.3 Limite de cronogramas
- Manter no máximo 10 cronogramas ativos.
- Ao atingir o limite, impedir a criação de outro cronograma e explicar como liberar espaço por meio de uma janela personalizada.
- Mover um cronograma para a lixeira libera uma vaga ativa, mas não elimina seus dados.
- Restaurar um cronograma deve respeitar o limite; se não houver vaga, a restauração não pode sobrescrever ou excluir outros registros automaticamente.

### 19.4 Limite de versões
- Manter no máximo 10 versões ativas por cronograma.
- Ao atingir o limite, impedir a criação de outra versão e apresentar uma janela personalizada com orientação para liberar espaço.
- Qualquer versão pode ser movida para a lixeira de versões, liberando vaga. A restauração de uma versão deve respeitar o limite.
- Todas as versões seguem as mesmas regras de exclusão recuperável. Ao atingir o limite, o usuário pode mover qualquer versão para a lixeira para liberar uma vaga; a restauração continua sujeita ao limite.
- Os limites foram validados nos cenários MAN-20-F, MAN-21-I e testes de persistência; revalidar ao integrar backup.

### 19.5 Edição de versões
- O usuário pode selecionar uma versão específica como base para edição.
- A edição deve carregar o conteúdo daquela versão em um rascunho independente, preservando a versão original.
- Salvar a edição como nova versão acrescenta um registro histórico; não substitui nem altera silenciosamente a versão de origem.
- Uma versão histórica nunca é sobrescrita; editar seu conteúdo cria uma nova versão independente, conforme DEC-039.

### 19.6 Exclusão, restauração e conflitos
- A exclusão de cronogramas é lógica: o cronograma e suas versões permanecem recuperáveis até o esvaziamento manual da lixeira.
- A exclusão individual recuperável é permitida para qualquer versão, sem distinção de estado. A exclusão definitiva de versão já na lixeira é permitida conforme DEC-046 e §9; não elimina automaticamente o cronograma pai.
- A restauração deve preservar IDs e relacionamentos e respeitar os limites de cronogramas e versões.
- Em conflitos, não sobrescrever dados silenciosamente. Apresentar as alternativas e suas consequências em uma janela personalizada.
- A edição de uma versão histórica deve criar um novo rascunho independente, preservando a versão de origem conforme DEC-039. Não há estado de finalização nem proteção especial associada a versões.
- As janelas personalizadas devem ser acessíveis por teclado, ter foco visível, explicar a ação e oferecer cancelamento para operações destrutivas.

### 19.7 Codificação e textos da interface
- Investigar a origem dos caracteres corrompidos antes de substituir conteúdo.
- Inspecionar a codificação dos arquivos e os textos efetivamente renderizados no navegador, distinguindo corrupção real de problemas de exibição do terminal.
- Corrigir somente ocorrências comprovadas e adicionar uma verificação de regressão para sequências de mojibake, como `Ã`, `Â` e `�` em contextos indevidos.
- A correção de caracteres ainda não está declarada concluída.

### 19.8 Estado das validações em 2026-10-28
- Build e lint aprovados na execução local relatada.
- `npm test`: 86 aprovados, 0 falhas.
- Testes manuais aprovados: sábado e domingo na mesma data permanecem separados; mudança de data gera cronograma independente; iniciar nova criação com mesmo modelo/data gera outro cronograma; autosave não cria versão histórica.
- Home foi testada, mas os limites e fluxos restantes continuam sem validação.
- Esses resultados não comprovam os limites, a edição de versões específicas, os fluxos completos da lixeira, os pop-ups personalizados, a Home ou a correção da codificação.

## Etapa 06 — DEC-049: site convencional na primeira versão (22/11/2026)

**Revisão normativa:** a v1.23 permanece documentada na revisão anterior do Git. A v1.24 registra a escolha expressa do usuário pela opção A: site convencional, sem PWA e sem funcionamento offline garantido no lançamento inicial. DEC-001 permanece como decisão histórica, revisada quanto ao escopo de entrega pela DEC-049. Não remover IndexedDB, backup externo ou suporte responsivo.

**CA-11:** mantido como identificador histórico, mas suspenso para o aceite da primeira versão. A retirada não elimina CA-01 a CA-10 ou CA-12 a CA-14. Nenhum teste offline é considerado aprovado. Etapa 07 requer homologação documentada antes de qualquer decisão de produção/deploy.


## Atualização de homologação — 29/11/2026 (PRE-01 a PRE-04)

Complemento de homologação à especificação vigente, sem renumerar critérios nem declarar nova versão: barras de rolagem invisíveis sem desabilitar rolagem, preservando modo forced-colors; páginas legais públicas e rodapé com links reais; pop-up de cookies somente quando necessário; metadados e rastreamento público permissivo; aceite visual simplificado antes de pré-deploy. Os documentos legais locais são candidatos sujeitos à confirmação da hospedagem e vigência. A correção de opacidade de entrada PRE-04 preserva o deslocamento normal e respeita a preferência por movimento reduzido.
