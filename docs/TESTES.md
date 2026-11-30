# Plano e Registro de Testes — Gerador de Cronogramas para Sonoplastia

## Checkpoint vigente — PRE-12E (30/11/2026)

**Responsável e autor do projeto:** Yan William Veloso da Costa (Amarath Pampadash).

- Base anterior homologada: `0a5fcc8f95b8e21d64d4fa3d0ad1c682b88c76c1`, main e feature sincronizadas, CI [#14](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/46337528709) e [#15](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/46338180950) aprovadas. A CI é seletiva; resultados anteriores não homologam automaticamente a adaptação de hospedagem.
- PRE-12D: revisão humana relatada 16/16 favorável, teclado favorável com confirmação complementar da visibilidade responsiva e semântica de Rolagem suave. Contraste não integralmente medido e cold-start DEV aceitos como ressalvas; manter verificações em produção e corrigir violações efetivamente identificadas. Não há certificação WCAG. Sete diretrizes de suporte e privacidade aprovadas.
- PRE-11C / PRE-12E: Deploybase Free priorizada em substituição à preferência anterior por Cloudflare Pages (DEC-031), condicionada às verificações jurídicas, financeiras e técnicas. Formulário mostrou Free (0/1), repo privado, main, raiz, Vite 8, npm, `npm run build`, `dist` e slug disponível `https://cronossom.on.deploybase.dev/`. Disponibilidade não equivale a reserva ou deploy. Cadastro via GitHub; acesso efetivo da instalação deve se restringir ao repositório selecionado. Não clicar Deploy nesta fase: o primeiro build publica e pushes posteriores na main podem publicar automaticamente.
- PRE-12E adapta apenas sete arquivos públicos/entrada e sete documentos de referência; preserva versão 1.0.0, especificação funcional v1.24, implementação, dependências, dados, identidade visual e `_headers`. PRE-12F deve validar alterações; PRE-12G exige autorização de Git, seguida de CI e integração protegida. PRE-13/14 (tag, release, deploy) permanecem separados e não autorizados. PRE-15 inclui verificações reais de HTTPS, 404, cabeçalhos, cookies/rede, acessibilidade, armazenamento e backup. Parecer técnico anterior favorável com ressalvas; publicação condicionada ao fechamento jurídico e operacional. Não confundir adaptação com aceite de publicação.

O checkpoint de 29/11 e as referências históricas abaixo são preservados como evidências de fases anteriores; este checkpoint prevalece para a hospedagem pretendida e o estado vigente. Nenhuma migração de dados é executada: o armazenamento do navegador é segregado por origem.

PRE-12F (a executar): verificar escopo exato e hashes, `git diff --check`, build/TypeScript, links e 25 URLs atualizadas, páginas legais/SEO/robots/sitemap/llms, CSP e `_headers` intactos, inspeção de `dist` contra segredos e arquivos internos, smoke de navegação/legal/404 local conforme capacidades do preview. CI seletiva após commit autorizado; verificar 404 HTTP e cabeçalhos reais na PRE-15. Não repetir a regressão integral sem mudança material; não registrar PASS sem evidência.

## Checkpoint histórico — PRE-12 (29/11/2026)

- Candidato 1.0.0, base homologada `a39bb0335cfeb963726528c807fe9f41c9cd71c7`; integração fast-forward concluída, preservando 68 commits e a branch de trabalho. CI [feature #12](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/46326243975) e [main #13](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/46328020334) aprovadas (build, Node, ESLint e 9 E2E Chromium seletivos em cada execução).
- PRE-07A: 258/258 Node, 219/224 E2E, cinco timeouts; PRE-07B: os cinco retestes passaram sem alteração do candidato. Cobertura consolidada de 482 casos aprovados (258 Node + 224 E2E em duas execuções), não uma única rodada sem falhas. D5 18/18, sem atualização de snapshots na regressão final. Build, lint e auditorias npm completa e de produção aprovados nas execuções registradas.
- PRE-08 REV2: duas correções de whitespace antes dos commits; build preservou os 41 hashes do dist homologado. Aceite visual V11 Royal e rebaseline protegido PRE-05E já concluídos.
- Acessibilidade: inconclusivos axe permanecem para revisão/decisão explícita; nenhuma certificação WCAG. Cold-start DEV: ressalva registrada, causa não comprovada; não equivale a falha em produção.
- PRE-11: DPA geral aplicável ao self-service, mecanismo brasileiro de transferência internacional e retenção interna do Pages Free ainda não esclarecidos; consulta à equipe de privacidade enviada conforme relato do responsável. Práticas operacionais de suporte/conservação e aceite de riscos residuais aguardam confirmação. Nenhuma declaração de conformidade LGPD.
- PRE-12: consolidação documental autorizada; tag, release, deploy e homologação em produção continuam pendentes. Cloudflare Pages Free, `cronossom.pages.dev` pretendido, ainda sem comprovação de reserva ou disponibilidade. Não clicar Save and Deploy antes dos gates e autorização específica.

PRE-07A e PRE-07B usaram o mesmo inventário candidato e hashes dist. A CI não executa a regressão global, nem os snapshots Windows em Linux. O resultado 482 casos não deve somar D5 ou smoke novamente. A atualização documental não executa build, testes ou rebaseline; não repetir a bateria integral sem mudança material. Consultar PRE-LANCAMENTO.md para o protocolo em produção.

Os registros abaixo permanecem como histórico dos respectivos checkpoints; em caso de divergência temporal, consultar este resumo vigente e o registro de pré-lançamento. Nenhum resultado histórico foi reclassificado como nova execução.

---

## Estado histórico — checkpoint de 22/11/2026

- **Especificação funcional:** versão 1.24 (DEC-049, revisão de escopo da v1.23).
- **Implementação:** base React, Vite e TypeScript; modelos oficiais, formatação para WhatsApp, interface inicial, validação local de links de vídeo, esquema de backup e validador estrutural implementados.
- **Suítes automatizadas configuradas:** criptografia, validação estrutural de backups, modelos oficiais, formatação para WhatsApp, validação de links de vídeo, persistência local, conversão e revisão de cronogramas.
- **Cobertura automatizada atual (checkpoint 22/11/2026):** 258 testes Node aprovados na 05.08 e reportados na 05.09; build e ESLint aprovados localmente; E2E dirigidas de backup/interface aprovadas na 05.09. Suite D5 completa 18/18 no Windows apos rebaseline auditada de 3 PNG de settings, preservando as outras 15. CI da 05.09 [#45093674143](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/45093674143) `completed/success` para build, testes Node, ESLint e 9 E2E Chromium. Os 155 casos E2E inicialmente examinados na 05.09 tiveram 150 aprovados e 5 falhas; reparos dirigidos posteriores passaram, mas a suite integral nao foi novamente certificada como 155/155. Cross-browser, acessibilidade e seguranca completas continuam fora do escopo certificado.
- **Execução histórica anterior:** em 2026-10-28, `npm test` aprovou 86 testes; `npm run build` e `npm run lint` também foram aprovados.
- **Validação manual de edição histórica:** 15 verificações aprovadas em 2026-11-13, nos cenários MAN-08-A e MAN-08-B.
- **Preservação dos modos:** cinco cenários MAN-12-C a MAN-12-G aprovados em 2026-11-13 após correção da E01 (solicitação 004).
- **Regras declarativas:** quatro cenários MAN-13-H a MAN-13-K aprovados em 2026-11-14 (solicitação 008).
- **Snapshots e migração:** três cenários MAN-14-L a MAN-14-N (15 verificações) aprovados em 2026-11-14, em ambiente isolado com dados fictícios (solicitação 010).
- **Modelos personalizados e integração:** cinco cenários MAN-15-O a MAN-15-S (28 verificações previstas) aprovados em 2026-11-14 (012/rev2).
- **Migração v5/v6, conversão e revisão:** seis cenários MAN-16-T a MAN-16-Y (37 verificações previstas) aprovados em 2026-11-14 (014/rev2), em ambiente isolado com dados fictícios.
- **Regressões finais do editor:** MAN-17-A a H, oito cenários aprovados em 2026-11-14 (016-B), dados fictícios e ambiente isolado.
- **Limitação geral:** resultados anteriores não comprovam a homologação final da v1.24; a CI é seletiva, a suíte E2E integral após 05.09 não foi reexecutada como 155/155, e segurança/compatibilidade/acessibilidade não estão certificadas. PWA/offline não são critérios da primeira versão (DEC-049).

## Estados permitidos

- **Não testado:** não há execução confirmada para o cenário.
- **Aprovado:** cenário executado e resultados esperados observados.
- **Reprovado:** cenário executado e pelo menos um resultado esperado falhou.
- **Bloqueado:** não foi possível executar por dependência ou ambiente indisponível; registrar o motivo.
- **Parcial:** existe implementação ou cobertura para parte dos critérios, mas a área ou o conjunto de cenários ainda não foi integralmente validado.

Não atribuir o estado Aprovado a uma área inteira quando apenas alguns dos seus critérios foram executados.

## Plano por etapa

| Etapa | Área                            | Verificações planejadas                                                                                                                      | Estado                                           |
| ----- | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| T-01  | Fundação e compilação           | Dependências, inicialização local, compilação e verificações configuradas.                                                                   | Aprovado na última execução conhecida; revalidar |
| T-02  | Formatação                      | Cabeçalho com três crases literais, asteriscos, símbolos, links, pontuação, linhas em branco e espaços extras no início/fim.                 | Parcial                                          |
| T-03  | Hinos                           | Combinações de nome/identificador; zero a três hinos congregacionais; ocultação de seções vazias.                                            | Parcial                                          |
| T-04  | Mensagem musical                | Música e responsável juntos ou isolados, link isolado, campos vazios, Regência e Cantor(a) do Dia.                                           | Parcial                                          |
| T-05  | Anúncios                        | Tipos de apresentação, nome vazio, lista sem itens e lista extensa.                                                                          | Parcial                                          |
| T-06  | Modelos oficiais                | Ordem dos blocos, valores protegidos, campos e regras estruturais.                                                                           | Parcial                                          |
| T-07  | Editor de texto livre           | Preservação literal de espaços, links, símbolos, ordem e quebras de linha.                                                                   | Parcial (MAN-08 e MAN-12) |
| T-08  | Conversão                       | Reconhecimento completo, parcial e nulo; revisão e preservação do original e de trechos não reconhecidos.                                    | Aprovado nos cenários MAN-16-V/W/X e MAN-17-D |
| T-09  | Modelos personalizados          | Criar, duplicar, reordenar e editar blocos; preservar cronogramas existentes.                                                                | Aprovado nos cenários MAN-15 e MAN-17-C/H |
| T-10  | Salvamento                      | Persistência de rascunhos, confirmação após gravação e tratamento de falhas.                                                                 | Aprovado nos cenários MAN-18/21; recuperação limitada a dados persistidos |
| T-11  | Histórico e versões              | Criação explícita de versões, edição histórica independente, IDs estáveis, preservação e recuperação de versões.                              | Aprovado nos cenários MAN-18/19/20/21; regressões futuras necessárias |
| T-12  | Histórico e lixeira             | Pesquisa, filtros, duplicação, exclusão, restauração e gerenciamento uniforme de todas as versões.                                          | Aprovado nos cenários MAN-19/20/21 |
| T-13  | Backup JSON                     | Exportação, importação, arquivo inválido, duplicados, conflitos e ausência de alterações durante a análise.                                  | Parcial: integração JSON testada em cenários dirigidos 05.03–05.06; homologação integral/portabilidade e falhas adversas pendentes |
| T-14  | Backup criptografado            | Envelope, senha, adulteração, limites, validação de esquema, importação, atomicidade, portabilidade, desempenho, acessibilidade e segurança. | Parcial                                          |
| T-15  | PWA/offline (histórico) | Preparação, recarga offline e instalação previstas anteriormente. | Fora do escopo obrigatório da v1.24 (DEC-049); não testado e não exigido para homologação da primeira versão |
| T-16  | Responsividade e acessibilidade | Celular, tablet e desktop; teclado, foco, rótulos, contraste, erros e cópia manual. | **Parcial:** 027-D1/D2/D3B/D5C com evidências específicas; sem certificação WCAG ou dispositivos físicos. |
| T-17  | Compatibilidade | Navegadores e versões definidos para suporte. | **Parcial:** D4A 8/8 cenários Firefox/WebKit dirigidos em desktop/mobile; não matriz completa. |
| T-18  | Regressão                       | Reexecutar os testes afetados e confirmar a manutenção dos critérios anteriormente aprovados.                                                | Parcial                                          |

Os estados acima descrevem a cobertura conhecida, não uma aprovação integral de cada área. Os resultados devem ser atualizados após novas execuções.

## Suítes automatizadas existentes

| Arquivo | Quantidade de testes | Escopo conhecido |
| --- | ---: | --- |
| `tests/backup/crypto.test.ts` | 14 | Criptografia/descriptografia, senha incorreta, adulteração, envelope inválido e limites. |
| `tests/backup/backupValidator.test.ts` | 50 | Estrutura, versões, IDs, referências, datas, timestamps, snapshots, fragmentos, schema 5 com rascunhos, schemas 1–4 e modelos modernos/legados. |
| `tests/formatter/whatsappFormatter.test.ts` | 29 | Datas, formatação, valores protegidos, hinos, mensagens musicais, anúncios, modelos genéricos, saídas oficiais integrais vazias/preenchidas, regras declarativas, dependências, isolamento de IDs e ausência de mutação. |
| `tests/templates/officialTemplates.test.ts` | 18 | Modelos oficiais, ordem, unicidade, limites, valores protegidos, contrato compartilhado, isolamento de cópia, cabeçalhos, regras especiais e dependências declaradas. |
| `tests/validation/videoUrl.test.ts` | 4 | URLs HTTP(S), campos vazios, endereços incompletos e protocolos não permitidos. |
| `tests/storage/database.test.ts` | 91 | Persistência, recuperação independente, lixeira seletiva, atomicidade, concorrência, atividade recente, limites, migrações v2/v4/v5 → v6, snapshots, fragmentos, imutabilidade, origem ativa, revisão de rascunho, duplicação, pesquisa, filtros e ordenação. |
| `tests/conversion/textConversion.test.ts` | 12 | Reconhecimento, ambiguidades, listas, conflitos, texto literal e saídas oficiais. |
| `tests/validation/scheduleReview.test.ts` | 4 | Obrigatoriedade, omissões, limites e URLs; avisos e bloqueios. |
| **Total definido** | **222** | Oito arquivos de teste incluídos no comando `npm test`. |

Os testes unitários não substituem testes integrados da interface, de acessibilidade, importação real ou compatibilidade entre navegadores.
## Execução registrada — suíte automatizada

- **Data da execução relatada:** 2026-10-21, após a inclusão dos testes adicionais de criptografia.
- **Branch:** `feature/backup-criptografado`.
- **Comando de testes:** `npm test`.
- **Resultado relatado:** 38 testes aprovados, 0 falhas, nenhum cancelado ou ignorado.
- **Build:** `npm run build` aprovado (código de saída 0).
- **Lint:** `npm run lint` aprovado (código de saída 0).
- **Verificação adicional:** `git diff --check -- README.md docs/DECISOES.md docs/TESTES.md docs/ARQUITETURA-TECNICA.md` aprovado (código de saída 0) na mesma revisão.
- **Escopo:** testes automatizados das quatro suítes listadas acima. A aprovação não implica que todos os cenários da matriz estejam implementados ou aprovados.

## Cobertura do núcleo criptográfico

O arquivo `tests/backup/crypto.test.ts` contém 14 testes automatizados:

1. Criptografar e restaurar um payload fictício com a senha correta, verificando propriedades do envelope e ausência de alguns valores privados legíveis no JSON externo.
2. Rejeitar senha incorreta sem retornar o conteúdo em texto claro.
3. Rejeitar adulteração do ciphertext.
4. Rejeitar JSON malformado, envelope inválido, campos extras e versões ou parâmetros incompatíveis.
5. Rejeitar senha curta e payload acima do limite de 16 MiB.
6. Rejeitar alterações no salt e no IV, além de ciphertext truncado.
7. Rejeitar base64 inválido e comprimentos incorretos de campos criptográficos.
8. Rejeitar payloads que não podem ser representados em JSON, incluindo undefined, BigInt e referências circulares.
9. Rejeitar senhas vazias, abaixo do mínimo e acima do limite permitido.
10. Aceitar uma senha no comprimento mínimo permitido.
11. Rejeitar versões incompatíveis do esquema do payload.
12. Rejeitar envelopes serializados que ultrapassem o limite de entrada.
13. Validar o envelope antes de serializá-lo.

A suíte testa o módulo isoladamente. Ela não demonstra, por si só, que os dados de aplicação são validados integralmente, que a importação é atômica ou que nenhum dado é alterado em caso de falha. Também não constitui auditoria de segurança.

### Estado individual da cobertura criptográfica

| Área                                         | Estado      | Limite conhecido                                                                                                                             |
| -------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Criptografar e restaurar payload fictício    | Parcial     | Existe teste automatizado; revalidar execução recente.                                                                                       |
| Senha incorreta                              | Parcial     | Existe teste automatizado; não equivale a validar todo o fluxo de importação.                                                                |
| Adulteração do ciphertext                    | Parcial     | Existe teste automatizado.                                                                                                                   |
| Envelope malformado e versão desconhecida    | Parcial     | Há cenários cobertos; a matriz completa continua pendente.                                                                                   |
| Parâmetros KDF fora do valor aceito          | Parcial     | Há cenário de iterações incompatíveis; não equivale a testar todos os limites e entradas extremas.                                           |
| Senha curta e payload excessivo              | Parcial     | Existem testes unitários; outros limites e condições de ambiente permanecem pendentes.                                                       |
| Salt, IV, ciphertext truncado e base64       | Parcial     | Há cenários cobertos; falta validar toda a matriz prevista.                                                                                  |
| Esquema de dados da aplicação                | Parcial     | Existe um validador estrutural com testes unitários; a integração ao fluxo de importação e as regras completas ainda precisam ser validadas. |
| Atomicidade da importação                    | Não testado | A integração e as falhas durante a gravação precisam ser testadas.                                                                           |
| Ausência de segredos em armazenamento e logs | Não testado | Exige verificação do fluxo integrado.                                                                                                        |
| Portabilidade entre navegadores/dispositivos | Não testado | Não há evidência registrada de teste cruzado.                                                                                                |
| Desempenho em dispositivos modestos          | Não testado | Benchmark pendente.                                                                                                                          |
| Acessibilidade do fluxo criptografado        | Não testado | Fluxo integrado e testes de acessibilidade pendentes.                                                                                        |
| BT-01–BT-15 como matriz completa             | Não testado | A suíte unitária não cobre todos os cenários de integração.                                                                                  |

## Registro por execução

Para cada execução relevante, registrar:

- ID do teste e versão ou commit avaliado;
- data e ambiente;
- comando ou passos executados;
- resultado esperado e resultado observado;
- estado;
- evidência ou referência ao log;
- defeitos identificados e próximos passos.

Manter separadas as evidências da suíte automatizada e dos testes manuais.

## Segurança dos testes

- Usar dados fictícios para exclusão, restauração, importação e conflitos.
- Não usar dados pessoais reais desnecessários.
- Não colocar senhas, tokens, chaves ou backups privados no repositório.
- Não executar ações destrutivas sobre dados reais para validar fluxos.
- Não marcar como aprovado com base apenas em leitura de código ou expectativa.
- Testar importação inválida em ambiente ou cópia de teste e confirmar que os dados anteriores permanecem intactos.
- Não considerar a criptografia isolada como prova de segurança do backup completo.
- Não publicar nem integrar serviços externos sem a autorização específica necessária.

## Regra de saída de etapa

Uma etapa pode avançar quando os critérios aplicáveis forem aprovados ou quando uma exceção estiver documentada e explicitamente aceita. Testes bloqueados ou reprovados devem ter causa e plano de resolução registrados. A conclusão de uma suíte unitária não libera automaticamente funcionalidades que dependam de integração, persistência, testes manuais ou revisão de segurança.

## Plano específico — backup criptografado

**Estado atualizado (23/11/2026):** validação estrutural e importação/exportação criptografada integradas e verificadas nos testes dirigidos 05.07–05.09; segurança completa, portabilidade e homologação da etapa 07 ainda pendentes. As etapas abaixo preservam o plano técnico histórico.

### Sequência de implementação

1. Confirmar o contrato do envelope versionado e os limites aceitos.
2. Manter funções criptográficas isoladas com Web Crypto API, derivação de chave, AES-GCM, serialização e validação do formato.
3. Integrar a exportação criptografada sem alterar o exportador JSON comum.
4. Integrar a importação com descriptografia, validação integral do esquema, prévia, detecção de conflitos e confirmação antes de gravar.
5. Evitar mensagens que revelem detalhes sensíveis; não persistir senha ou chave nem registrar conteúdo do backup.
6. Executar testes unitários criptográficos e de validação com dados artificiais.
7. Executar testes de integração e atomicidade, verificando que falhas não alteram dados locais.
8. Testar portabilidade e desempenho nos navegadores e dispositivos-alvo.
9. Revisar segurança, acessibilidade e regressão antes de considerar a funcionalidade pronta.

### Matriz de casos BT-01–BT-15

- **BT-01:** exportar backup fictício com senha válida; verificar envelope versionado e ausência de conteúdo privado legível fora do ciphertext.
- **BT-02:** importar com senha correta; confirmar restauração fiel de Unicode, links, ordem e quebras de linha.
- **BT-03:** importar com senha incorreta; rejeitar e preservar os dados existentes.
- **BT-04:** alterar o ciphertext; rejeitar pela autenticação AES-GCM.
- **BT-05:** truncar arquivo, IV, salt ou tag; rejeitar sem travar a interface.
- **BT-06:** rejeitar JSON inválido, versão desconhecida, campos ausentes, tipos incorretos e codificação inválida.
- **BT-07:** rejeitar parâmetros KDF não permitidos, contagens extremas e arquivos excessivos antes de operações caras.
- **BT-08:** rejeitar payload criptograficamente válido, mas inválido no esquema de dados da aplicação.
- **BT-09:** detectar IDs duplicados e conflitos; mostrar prévia e exigir resolução sem sobrescrita automática.
- **BT-10:** provocar falha antes ou durante a importação; confirmar atomicidade e preservação dos dados anteriores.
- **BT-11:** verificar ausência de senha ou chave em armazenamento local, logs, URLs, mensagens e arquivo exportado.
- **BT-12:** exportar em um navegador suportado e importar em outro dispositivo; confirmar interoperabilidade.
- **BT-13:** medir tempo de derivação e memória em dispositivos modestos e registrar resultados.
- **BT-14:** validar teclado, foco, rótulos, leitor de tela e aviso de senha irrecuperável.
- **BT-15:** reexecutar os testes do backup JSON comum e dos fluxos de importação e conflitos como regressão.

**Nenhum caso BT será considerado aprovado por inferência:** cada resultado exige execução real, ambiente, versão avaliada e evidência. Os testes unitários existentes representam cobertura parcial dessa matriz.

## Validação manual — separação de cronogramas (2026-10-28)

**Resultado: aprovado nos cenários abaixo.**

| ID | Cenário executado | Resultado observado |
| --- | --- | --- |
| MAN-01 | Salvar sábado e depois domingo na mesma data, durante a mesma sessão de criação. | Históricos independentes. |
| MAN-02 | Salvar um cronograma e, na mesma sessão, alterar a data e salvar novamente. | A nova data cria outro cronograma independente. |
| MAN-03 | Sair da criação e iniciar outro cronograma com o mesmo modelo e a mesma data. | O segundo cronograma fica separado do primeiro. |
| MAN-04 | Alterar campos e aguardar o autosave sem acionar salvar nova versão. | O autosave não cria uma versão histórica. |

### Verificações manuais — limites e interface

| ID | Cenário | Estado |
| --- | --- | --- |
| MAN-05 | Atingir 10 cronogramas ativos e verificar bloqueio, diálogo e liberação de vaga pela lixeira. | Não testado |
| MAN-06 | Atingir 10 versões ativas e verificar bloqueio, exclusão recuperável de qualquer versão e restauração respeitando o limite. | Não testado |
| MAN-07 | Mover uma versão individual para a lixeira e restaurá-la; restaurar um cronograma completo e excluí-lo permanentemente pela lixeira. | Aprovado em 2026-11-02 |
| MAN-08 | Editar uma versão histórica específica sem alterar a original. | Aprovado em 2026-11-13 nos cenários MAN-08-A/B; casos adicionais pendentes |
| MAN-09 | Conferir Home: contador de cronogramas e no máximo três cronogramas distintos recentes. | Aprovado em 2026-10-28 |
| MAN-10 | Verificar diálogos personalizados e resolução de conflitos sem sobrescrita silenciosa. | Não testado |
| MAN-11 | Investigar caracteres corrompidos no navegador e testar regressão de codificação. | Aprovado no escopo MAN-21-G; compatibilidade ampla pendente |

### Observações da validação manual da interface — 2026-11-02

- A criação de cronogramas permite selecionar um modelo oficial e preencher as informações; não há campo para definir o nome manualmente.
- O nome do cronograma é gerado automaticamente com base na data.
- A consulta de uma versão salva apresenta informações como data, modelo e campos preenchidos, mas não oferece uma visualização integral e organizada de todo o conteúdo da versão.
- Uma versão individual pode ser enviada à lixeira e restaurada.
- A lixeira do cronograma oferece restauração do cronograma completo e exclusão permanente.
- Ao excluir permanentemente um cronograma da lixeira, suas versões associadas também são removidas, inclusive as que haviam sido enviadas individualmente à lixeira.
- Naquela data, não existia exclusão permanente individual de versão; a 022-rev3 implementou essa operação, autorizada pela DEC-046 e validada em MAN-20-J a M.
- A edição de uma versão histórica não está disponível na interface e permanece pendente.

À data da observação de 2026-11-02, a aprovação de MAN-01 a MAN-04, MAN-07 e MAN-09 não implicava aprovação dos cenários de limites, edição histórica, diálogos, conflitos ou codificação. Os cenários ainda não testados permanecem pendentes. A edição histórica foi posteriormente validada nos cenários de 2026-11-13 abaixo.

## Validação manual e automatizada — edição histórica (2026-11-13)

**Solicitação 002 / DEC-039 / MAN-08.** Base: commit `2d2652a`, com correções locais em `src/App.tsx`, `src/SchedulesPage.tsx` e `src/storage/useDraftAutosave.ts` (119 inserções, 11 remoções). Ambiente: PowerShell/Windows, Vite em `localhost:5174`, dados fictícios. Navegador e versão não informados. Evidências: saídas do terminal e relato de execução do usuário.

| Verificação automatizada | Resultado observado |
| --- | --- |
| `npm run build` | Aprovado; TypeScript e Vite 8.3.4, build Vite em 1,02 s |
| `npm test` | 100 aprovados, 0 falhas, 0 ignorados/cancelados; 9125,0518 ms |
| `npm run lint` | Aprovado, sem erros reportados |
| `git diff --check` | Sem erros reportados; avisos LF/CRLF |

### MAN-08 — cenários manuais

| ID | Verificação executada | Estado |
| --- | --- | --- |
| MAN-08-A01 | Criar cronograma de sábado com hino Teste A e salvar versão 1. | Aprovado |
| MAN-08-A02 | Alterar hino para Teste B e salvar versão 2 sem mudar a data. | Aprovado |
| MAN-08-A03 | Abrir Meus cronogramas e selecionar a versão 1. | Aprovado |
| MAN-08-A04 | Acionar Editar esta versão em novo rascunho. | Aprovado |
| MAN-08-A05 | Recuperar Teste A, não Teste B. | Aprovado |
| MAN-08-A06 | Alterar para Teste C e aguardar confirmação do autosave. | Aprovado |
| MAN-08-A07 | Consultar histórico: ainda somente duas versões. | Aprovado |
| MAN-08-A08 | Retornar ao rascunho e recuperar Teste C. | Aprovado |
| MAN-08-A09 | Salvar nova versão: três versões no mesmo cronograma. | Aprovado |
| MAN-08-A10 | Conferir versões 1 e 2 intactas. | Aprovado |
| MAN-08-B01 | Criar outro cronograma em texto livre com Teste Livre A e salvar. | Aprovado |
| MAN-08-B02 | Abrir a versão histórica para edição. | Aprovado |
| MAN-08-B03 | Recuperar literalmente o texto no editor. | Aprovado |
| MAN-08-B04 | Alterar para Teste Livre B e aguardar autosave. | Aprovado |
| MAN-08-B05 | Salvar nova versão e confirmar original intacto no mesmo cronograma. | Aprovado |

Total: 15 verificações aprovadas em dois cenários. Nenhuma falha relatada pelo usuário. A cobertura de texto livre é limitada ao conteúdo de teste; não comprova todos os espaços, símbolos e quebras de linha. Continuam pendentes os testes integrados de mudança de data, troca de modelo, limites, conflitos, falhas de armazenamento e recuperação em diferentes navegadores. A suíte automatizada existente não cobre integralmente a integração do hook React com a interface. Não atribuir aprovação integral às etapas T-07, T-10 ou T-11.

## Validação manual e automatizada — preservação dos modos (2026-11-13)

**Solicitação 004 / E01 / tarefa 03.03 / MAN-12.** Base: `4868c23`, com alterações locais em `src/App.tsx` e `src/storage/useDraftAutosave.ts` (144 inserções, 17 remoções). Ambiente: PowerShell/Windows, Vite, dados fictícios; navegador e versão não confirmados. Evidência: saída do terminal e relato do usuário.

Diagnóstico anterior à correção: teste C, passo 6, reprovado (texto livre desapareceu completamente da interface após selecionar sábado); teste D, sete passos aprovados, inclusive recarga. Não foi comprovada exclusão física no IndexedDB.

| Verificação | Resultado |
| --- | --- |
| `npm run build` | Aprovado; Vite 8.3.4, 924 ms |
| `npm test` | 100 aprovados, zero falhas, ignorados ou cancelados; 11127,1729 ms |
| `npm run lint` | Sem erros reportados |
| `git diff --check` | Sem erros reportados; aviso LF/CRLF |

| ID | Cenário executado após a correção | Resultado relatado |
| --- | --- | --- |
| MAN-12-C | Selecionar sábado a partir de texto livre sem modelo; retornar e conferir texto com símbolos e linhas em branco. | Aprovado |
| MAN-12-D | Preencher modelo visual, alternar para texto livre, retornar aos dois modos e recarregar. | Aprovado |
| MAN-12-E | Selecionar domingo antes da confirmação do autosave e recuperar texto livre. | Aprovado |
| MAN-12-F | Salvar sábado e domingo na mesma data; recuperar campos e históricos separados. | Aprovado |
| MAN-12-G | Abrir versão histórica em texto livre, selecionar modelo, preservar texto e salvar nova versão visual no mesmo cronograma sem mudar data. | Aprovado |

Cinco cenários aprovados; nenhuma observação adicional relatada. Permanecem pendentes testes de mudança de data após seleção inicial, conflitos entre sessões, falhas de armazenamento e limites integrados, além de cobertura automatizada direta da integração React. A aprovação não implica conversão automática nem validação integral das etapas T-07, T-10 e T-11.

## Validação automatizada — contrato compartilhado de modelos (2026-11-13)

**Solicitação 006 / 03.04-A / DEC-009 e DEC-010.** Base `1c2f0d6`; quatro arquivos rastreados modificados (89 inserções, 50 remoções) e `src/templates/templateDefinition.ts` criado. Ambiente relatado: PowerShell/Windows. Evidências: saída de terminal e revisão do diff/conteúdo do novo arquivo.

| Verificação | Resultado |
| --- | --- |
| `npm run build` | Aprovado; Vite 8.3.4, 853 ms |
| `npm test` | 104 aprovados, 0 falhas, ignorados ou cancelados; 8781,9424 ms |
| `npm run lint` | Sem erros reportados |
| `git diff --check` | Sem erros reportados nos arquivos rastreados; avisos LF/CRLF |

| Novo teste | Resultado |
| --- | --- |
| Compatibilidade de sábado/domingo com contrato comum e isolamento de cópia com `structuredClone` | Aprovado |
| Formatação de definição compartilhada fictícia com blocos preenchidos | Aprovado |
| Saída padrão integral de sábado | Aprovado |
| Saída padrão integral de domingo | Aprovado |

O bundle JS manteve nome e tamanho relatados na solicitação 004, consistente com a alteração estrutural. Não foram realizados novos testes manuais integrados. A aprovação não valida persistência histórica de definições, CRUD de personalizados, regras declarativas completas ou integração ao editor. T-06 permanece parcial e T-09 não testado como fluxo integrado; preservar as evidências MAN-08 e MAN-12 para regressão.

## Validação automatizada e manual — regras declarativas (13–14/11/2026)

**Solicitação 008 / 03.04-B / DEC-009 e DEC-010.** Base `bbc7f0c`; cinco arquivos rastreados modificados (320 inserções, 173 remoções). Ambiente relatado: PowerShell/Windows, navegador no ambiente de teste local. Evidências: saídas de terminal, diff revisado e relato do usuário em 14/11/2026. Navegador/versão não informados.

| Verificação | Resultado |
| --- | --- |
| `npm run build` | Aprovado; Vite 8.3.4, 945 ms |
| `npm test` | 114 aprovados, 0 falhas, ignorados ou cancelados; 8074,1582 ms |
| `npm run lint` | Sem erros reportados |
| `git diff --check` | Sem erros reportados; avisos LF/CRLF |

Dez testes novos: dois de estrutura declarativa oficial (cabeçalho/regras especiais e três dependências), oito de formatação (saídas integrais preenchidas dos dois modelos, regras configuráveis, isolamento de IDs, dependências/limites, mensagem musical, obrigatoriedade/limites inválidos e ausência de mutação).

### MAN-13 — regressões manuais (2026-11-14)

| Cenário | Verificação | Resultado relatado |
| --- | --- | --- |
| MAN-13-H | Sábado: cabeçalho, hinos, momentos prévios, anúncio, mensagem musical com link e valores fixos | Aprovado |
| MAN-13-I | Domingo: hinos, mensagem musical, prefixo literal `• Link:`, Regência e Cantor(a) do Dia sem marcador `●` | Aprovado |
| MAN-13-J | Grupos vazios ocultos, Momentos Prévios 2 exibido com hinos do culto; remoção opcional mantém grupo de hinos na saída (comportamento atual) | Aprovado |
| MAN-13-K | Alternância visual/texto livre, recarga, persistência e preservação de versão histórica | Aprovado |

Total: quatro cenários aprovados. Observação do usuário: deseja que remover Momentos Prévios 2 também remova Hinos Congregacionais (Culto). Registrar como melhoria futura na 03.06; não confundir com uma reprovação do comportamento atual de MAN-13-J. Testar futuramente remoção conjunta, reinserção sem perda de conteúdo (estratégia proposta) e versões anteriores intactas.

Divergências anteriores preservadas: limite de dez anúncios e prefixo `Link:` em mensagens musicais. Ainda não há validação integrada de CRUD, persistência histórica de modelos personalizados ou importação de suas definições; T-06 permanece parcial e T-09 não testado como fluxo integrado. A execução não substitui MAN-08, MAN-12 e demais regressões pendentes.

## Validação automatizada e manual — snapshots históricos (2026-11-14)

**Solicitação 010 / 03.04-C/D.** Base `c745a2a`; 11 arquivos rastreados modificados (298 inserções, 44 remoções), mais `src/templates/templateSnapshot.ts`. Preflight de 64 operações aprovado; backups `.backup-solicitacao010-20261114-153504-421`. Ambiente PowerShell/Windows. Evidência: saídas do terminal e relato do usuário.

| Verificação | Resultado |
| --- | --- |
| `npm run build` | Aprovado; Vite 8.3.4, 1,13 s, 25 módulos |
| `npm test` | 123 aprovados, 0 falhas, cancelados ou ignorados; 9715,231 ms |
| `npm run lint` | Sem erros reportados |
| `git diff --check` | Sem erros reportados; avisos LF/CRLF |

Nove testes novos: dois de captura/validação de definições, um de preservação da saída após edição do modelo, três de backup (round-trip schema 3, rejeição de snapshots inválidos/ausentes e referência personalizada legada não resolvida) e três de banco (isolamento dos snapshots, migração v4→v5 com personalizado legado e rejeição de gravação sem snapshot). O teste preexistente de migração v2 foi atualizado para v5.

### MAN-14 — migração isolada e edição histórica

Procedimento: base `c745a2a` em cópia temporária, seguida da versão 010, na mesma origem de teste `127.0.0.1:5189` e perfil de navegador separado. Dados fictícios; navegador/versão não informados. Resultado relatado em 14/11/2026:

| Cenário | Verificações (cinco por cenário) | Resultado |
| --- | --- | --- |
| MAN-14-L | Ambiente sem dados reais; sábado fictício; duas versões distintas; domingo na lixeira; rascunho visual + texto livre | Aprovado |
| MAN-14-M | Abertura sem erros; duas versões de sábado; domingo na lixeira; valores históricos intactos; ambos os conteúdos do rascunho preservados | Aprovado |
| MAN-14-N | Edição da primeira versão; prévia original; terceira versão; duas originais intactas; recarga e persistência da terceira | Aprovado |

Total: 3/3 cenários, 15/15 verificações previstas aprovadas pelo usuário, sem observações. Não foi executada a migração dos dados reais do navegador; backups do código não protegem esses dados. A integração de CRUD e seleção de personalizados, importação/exportação atômica, conflitos e segurança integral de backup seguem pendentes. Não altera o estado de MAN-13-J nem implementa a remoção conjunta solicitada.

## Validação automatizada e manual — modelos personalizados (2026-11-14)

**Solicitação 012/012-rev2 / 03.05 e 03.06.** Base `5436783`; 13 arquivos autorizados (11 existentes e dois novos). Ambiente PowerShell/Windows. A primeira execução passou 128 testes e lint, mas o build falhou em quatro TS2345: parâmetros `id` inferidos como tipo de UUID. A rev2 acrescentou `id: string` em `createBlock` e `duplicateBlock` de `customTemplates.ts`, com backup `.backup-solicitacao012-rev2-20261114-165944-583`.

| Verificação após rev2 | Resultado |
| --- | --- |
| `npm run build` | Aprovado; Vite 8.3.4, 1,38 s, 28 módulos |
| `npm test` | 128 aprovados, 0 falhas, cancelados ou ignorados; 12953,6453 ms |
| `npm run lint` | Sem erros reportados |
| `git diff --check` | Sem erros reportados; avisos LF/CRLF |

Cinco novos testes: três de modelos (criação/duplicação/reordenação/remoção, validação gerenciada e proteção de IDs, referências de omissão conjunta), um de formatador (omissão/restauração e preservação histórica) e um de banco (gestão de modelos, conflitos e preservação de cronogramas).

### MAN-15 — gestão de modelos e integração

Ambiente de teste indicado: `127.0.0.1:5189`, perfil separado; navegador/versão não informados. Resultado relatado pelo usuário em 14/11/2026:

| Cenário | Verificações previstas | Resultado |
| --- | --- | --- |
| MAN-15-O | 6: criar modelo, configurar tipos e formatação, duplicar/reordenar/remover bloco, salvar e recarregar | Aprovado |
| MAN-15-P | 4: duplicar oficial, renomear, editar a cópia, preservar original | Aprovado |
| MAN-15-Q | 7: utilizar, preencher e salvar personalizado, recarregar, alterar título do modelo, preservar versão histórica, excluir modelo e editar histórico | Aprovado |
| MAN-15-R | 5: criar pela Home, digitar texto livre, selecionar personalizado, alternar modo, preservar após recarga | Aprovado |
| MAN-15-S | 6: novo sábado, dois hinos do culto, remover Momentos Prévios 2, omitir ambos na prévia, restaurar e recuperar valores | Aprovado |

Total: 5/5 cenários e 28 verificações previstas aprovadas, sem observações. MAN-13-J continua sendo a referência histórica do comportamento legado; a nova definição oficial de sábado aplica a omissão conjunta, sem alterar snapshots antigos. T-09 aprovado nos cenários executados; conversão, revisão de salvamento, importação/exportação, conflitos integrados adicionais e regressões gerais seguem pendentes. Nenhuma migração nova nem teste dos dados reais do navegador.

## Registro de 2026-11-14 — conversão revisável e revisão de versões

**Solicitação 014/014-rev2 — 03.07/03.08.** Base `3084283`; 18 arquivos autorizados (13 existentes e cinco novos), preflight de 70 operações aprovado. Backups `.backup-solicitacao014-20261114-175427-439`. A primeira execução aprovou build e 145 testes, mas o lint falhou em `no-useless-assignment` (linha 106, `textConversion.ts`). Rev2 removeu a inicialização redundante de `parsed`, com backup `.backup-solicitacao014-rev2-20261114-175758-645`. Evidência: saídas locais do PowerShell e relato do usuário.

| Verificação após rev2 | Resultado |
| --- | --- |
| `npm run build` | Aprovado; Vite 8.3.4, 31 módulos, 797 ms; JS 346,11 kB (gzip 98,98 kB); CSS 29,65 kB (gzip 6,96 kB) |
| `npm test` | 145 aprovados, 0 falhas, cancelados ou ignorados; 11032,0959 ms |
| `npm run lint` | Aprovado |
| `git diff --check` | Sem erros reportados; avisos LF/CRLF |

17 testes adicionais: nove de conversão, três de revisão, dois de backup, dois de banco e um de formatação. Testes de migração existentes ajustados a v6; migração v5→v6 e fragmentos em rascunhos/versões cobertos; schemas 1/2/3 aceitos e schema 4 validado. Criptografia inalterada.

### MAN-16 — migração isolada, conversão e revisão

Ambiente: origem `http://127.0.0.1:5190`, perfil separado do Edge, dados fictícios; base v5 exportada do commit `3084283`, depois versão local v6 na mesma origem/perfil. Resultados relatados pelo usuário.

| Cenário | Verificações previstas | Resultado |
| --- | --- | --- |
| MAN-16-T | 6: criar modelo personalizado e bloco de texto, criar cronograma, salvar duas versões distintas, domingo na lixeira, sábado com ambos os modos | Aprovado |
| MAN-16-U | 6: abrir sem erro, modelo disponível, versões preservadas, lixeira preservada, rascunho preservado, seção de blocos literais | Aprovado |
| MAN-16-V | 6: novo personalizado, texto reconhecível, revisar, confirmar original/conversão, preencher visual e salvar versão independente | Aprovado |
| MAN-16-W | 7: valor visual existente, texto parcial, conflito, confirmação indisponível sem resolução, manter valor, fragmentos, recarga | Aprovado |
| MAN-16-X | 5: texto sem reconhecimento, conversão indisponível, voltar intacto, cancelar reconhecimento válido, nenhuma versão criada | Aprovado |
| MAN-16-Y | 7: campos obrigatórios vazios, abrir revisão, conferir prévia/avisos, cancelar sem versão, editar e adicionar fragmento, confirmar, conferir histórico | Aprovado |

Total: 6/6 cenários e 37 verificações previstas aprovadas sem observações. Não representa inspeção independente da interface nem validação dos dados reais. T-08 aprovado nos cenários executados; T-07/T-10/T-11 permanecem parciais no conjunto, com evidência adicional MAN-16. Regressões gerais, falhas/concorrência adicionais, importação/exportação integrada, compatibilidade e PWA permanecem pendentes. A consolidação 015 não altera a especificação v1.20.

## Registro de 2026-11-14 — regressões finais do editor (016-B / 017)

Base `83be28d`; 8 arquivos existentes (2 módulos, 6 testes), 26 operações, 224 inserções e 18 remoções. Backups `.backup-solicitacao016B-20261114-183803-820`. Evidência: terminal PowerShell e relato do usuário.

| Verificação | Resultado |
| --- | --- |
| `npm run build` | Aprovado; Vite 8.3.4, 31 módulos, 1,47 s; JS 346,24 kB (gzip 99,03 kB); CSS 29,65 kB (gzip 6,96 kB) |
| `npm test` | 154 aprovados, 0 falhas, cancelados ou ignorados; 12726,7498 ms |
| `npm run lint` | Aprovado |
| `git diff --check` | Sem erros reportados; avisos LF/CRLF |

Nove testes adicionais: um de modelos, dois de formatação, três de conversão, um de revisão, um de banco e um de backup. Limite de dez anúncios mantido por decisão de produto; listas excedentes preservadas literalmente na conversão. Oficiais atuais com hinos e links corrigidos; snapshots históricos independentes. IndexedDB v6/schema 4 inalterados; não houve migração nova.

### MAN-17 — regressões integradas da etapa 03

Ambiente planejado e aprovado por relato: Edge com perfis isolados, origem `http://127.0.0.1:5191`, dados fictícios, base `83be28d` e versão local 016-B na mesma origem. Perfil separado para limites; falha de escrita simulada e restaurada sem apagar registros.

| Cenário | Verificações previstas | Resultado |
| --- | --- | --- |
| MAN-17-A | Formatação oficial de sábado/domingo, dez anúncios, hinos e links, remoção/restauração conjunta, cópia e valores protegidos | Aprovado |
| MAN-17-B | Texto livre, seleção/troca de modelos, autosave, retorno ao sábado, mudança de data e identidade | Aprovado |
| MAN-17-C | Duplicação, regras atuais, CRUD/reordenação de blocos, histórico após edição/exclusão de modelo | Aprovado |
| MAN-17-D | Hinos, links novos/antigos, conflitos, fragmentos e original; onze anúncios sem descarte silencioso | Aprovado |
| MAN-17-E | Campos vazios e URL inválida, revisão, cancelamento, confirmação e ausência de duplicação idêntica | Aprovado |
| MAN-17-F | Nove versões, bloqueio de conversão sem espaço, recuperação de vaga pela lixeira, original/visual e limite de dez cronogramas | Aprovado |
| MAN-17-G | Falha simulada de escrita, aviso, ausência de falso sucesso, conteúdo em memória, recuperação e nova tentativa | Aprovado |
| MAN-17-H | Coexistência de snapshots anteriores e atuais, personalizado e rascunho antigos, recarga/reabertura e persistência | Aprovado |

Total: 8/8 cenários aprovados pelo usuário, sem observações. Não é inspeção independente nem benchmark de desempenho. Etapa 03 concluída no escopo validado; T-07/T-10/T-11/T-12/T-18 ainda requerem cobertura adicional nas etapas seguintes. Backup integrado, segurança, PWA, acessibilidade, compatibilidade e dados reais não foram validados. Consolidação 017 autoriza especificação v1.21 e exatamente 14 arquivos.

## Registro de 2026-11-17 — integridade e concorrência (018-A/B / 019)

Base `6c51ed4`; quatro arquivos existentes, 50 operações, +360/-134; backups `.backup-solicitacao018B-20261117-143548-523`. Preflight e aplicação aprovados. Auditoria 018-A em leitura (E05–E12), sem novos testes naquela fase. Evidência: terminal PowerShell e relato do usuário.

| Verificação | Resultado |
| --- | --- |
| `npm run build` | Aprovado; Vite 8.3.4, 31 módulos, 1,56 s; JS 350,73 kB (gzip 100,53 kB); CSS 29,65 kB (gzip 6,96 kB) |
| `npm test` | 165 aprovados, 0 falhas, cancelados ou ignorados; 11659,6044 ms |
| `npm run lint` | Aprovado |
| `git diff --check` | Sem erros reportados; avisos LF/CRLF |

48 testes de armazenamento (11 novos); três expectativas antigas de sobrescrita substituídas por rejeição. Novos testes: versão excluída imutável, criação estrita, preservação de nome/data de criação, revalidação transacional de origem, origem excluída/purgada, origem ativa e mudança de data, revisão obrigatória/obsoleta, duas gravações concorrentes, rascunho removido, relógio regressivo e ausência de incremento sem mudanças. IndexedDB v6/schema 4 e dependências inalterados. Suíte automatizada usa fake-indexeddb, não os dados reais. Compilação isolada do núcleo aprovada; a tentativa de execução no Chromium do ambiente do assistente foi bloqueada, sem resultado de teste a contabilizar.

### MAN-18 — integridade, concorrência e recuperação

Ambiente planejado: perfil Edge isolado, `http://127.0.0.1:5192`, dados fictícios. Resultados informados pelo usuário: todos aprovados, sem observações.

| Cenário | Verificações previstas | Resultado |
| --- | --- | --- |
| MAN-18-A | Três versões independentes, edição a partir da primeira, origem preservada | Aprovado |
| MAN-18-B | Duas abas do mesmo rascunho, gravação vencedora, conflito na segunda, bloqueio de versão e conteúdo em memória | Aprovado |
| MAN-18-C | Exportação de emergência da edição conflitante, conferência JSON, recarga recupera valor persistido pela primeira aba | Aprovado |
| MAN-18-D | Exclusão concorrente da versão de origem, bloqueio de salvamento, restauração e nova versão independente | Aprovado |
| MAN-18-E | Exclusão definitiva concorrente, alteração de data, bloqueio de recriação e conteúdo exportável | Aprovado |
| MAN-18-F | Falha simulada de escrita, aviso sem falso sucesso, exportação dos dois modos e nova tentativa após restabelecimento | Aprovado |
| MAN-18-G | Autosave ao trocar de aba, recarga, ausência de versão histórica automática | Aprovado |
| MAN-18-H | Alternância de modelos/modos, conversão, original, versão visual, mudança de data, salvamento idêntico e snapshots/fragmentos | Aprovado |

Total: 8/8 cenários aprovados por relato do usuário, sem observações. 04.02 validada no escopo previsto. Não implica recuperação absoluta, cobertura de todas as corridas, dados reais, importação/exportação de backup, PWA, desempenho ou segurança. A exportação de emergência é JSON local não criptografado e não importável automaticamente. Recuperação de sessões anteriores, histórico, filtros, duplicação, lixeira, diálogos e Home ainda exigem trabalho. 019 autorizada para quatro documentos e oito arquivos, sem alterar v1.21.

## Registro de 2026-11-17 — histórico, duplicação e criação independente (020/rev2 / 021)

Base `ed89a29`; 020: 26 operações, quatro arquivos existentes e um novo, backups `.backup-solicitacao020-20261117-154900-662`. Rev2: sete operações, três arquivos existentes, backups `.backup-solicitacao020-rev2-20261117-220934-800`. Preflight e aplicação aprovados; evidência: terminal e relato do usuário. Nenhuma mudança de schema, migração, dependências ou criptografia.

| Verificação | 020 | 020-rev2 |
| --- | --- | --- |
| `npm run build` | 1,28 s; 32 módulos; JS 357,72 kB (gzip 102,24); CSS 30,30 kB (gzip 7,08) | 970 ms; 32 módulos; JS 358,85 kB (gzip 102,54); CSS 31,49 kB (gzip 7,28) |
| `npm test` | 175/175; 12057,2289 ms | 175/175; 10383,0495 ms |
| `npm run lint` | Aprovado | Aprovado |
| `git diff --check` | Sem erros reportados; avisos LF/CRLF | Sem erros reportados; avisos LF/CRLF |

Dez testes novos em `database.test.ts` (58 no arquivo): versão selecionada, histórico ativo sem lixeira/rascunhos, origem inválida/excluída, mudança concorrente do histórico, última vaga concorrente, dez versões independentes, aborto atômico por falha de escrita, ordenação sem mutação, pesquisa sem acentos/ISO/brasileira e filtros por ID/tipo/sem versão. Rev2 não altera testes ou banco. Suíte usa fake-indexeddb; três testes isolados de lista e compilação de trechos haviam sido aprovados; renderização isolada da rev2 inconclusiva, não contabilizada.

### MAN-19 — histórico e duplicação

Ambiente planejado: Edge isolado, `127.0.0.1:5193`, dados fictícios. Resultado por relato do usuário.

| Cenário | Verificação | Resultado inicial | Resultado final |
| --- | --- | --- | --- |
| A | Ordenação cronológica | Aprovado | Aprovado |
| B | Pesquisa por nome/modelo/data e responsividade | Pendente (E13) | Aprovado rev2 |
| C | Filtros e registros independentes na mesma data | Parcial (E14) | Aprovado rev2 |
| D | Duplicação da versão selecionada | Aprovado | Aprovado |
| E | Duplicação do histórico ativo sem versões excluídas | Aprovado | Aprovado |
| F | Independência da cópia, snapshots e fragmentos | Aprovado | Aprovado |
| G | Limites, concorrência e alteração do conjunto ativo | Aprovado | Aprovado |
| H | Editar/restaurar versão como novo rascunho | Aprovado | Aprovado |
| I | Novo cronograma independente, alternância e preservação | Não previsto inicialmente | Aprovado rev2 |

E13: `.button-outline` de largura integral comprimia a pesquisa; rev2 organiza controles e limita largura local. E14: usuário confirmou que alternou para texto livre no mesmo editor, não que iniciou outra sessão; a identidade compartilhada é intencional. Rev2 esclarece a diferença, oferece nova criação após autosave e mantém conversão. Revalidação B/C/I aprovada sem observações. Total 9/9 cenários aprovados, sem inspeção independente da interface. 04.03–04.05 validadas no escopo; T-11/T-12/T-18 ainda parciais no conjunto. Lixeira, Home, diálogos restantes, recuperação de sessões, backup integrado, PWA, segurança, desempenho e compatibilidade ampla pendentes. 021 autorizada para dez arquivos; v1.21 mantida.

## Validação manual e automatizada — lixeira, diálogos e Home (2026-11-17)

**Solicitações 022/rev2/rev3 — 04.06–04.08 / DEC-046.** Base `bc1f068`; sete arquivos autorizados, seis existentes e um novo (`OperationDialog.tsx`). Evidências: saídas PowerShell/Windows e relato do usuário. 022 preflight 46 operações, backups `.backup-solicitacao022-20261117-224755-758`. Primeira execução: todos os arquivos gravados, `git diff --check` bloqueado por linha vazia no EOF; build TS2552 e dois testes ReferenceError por importação ausente de `saveEditableDraft`. 185/187 testes, lint aprovado. Rev2 corrigiu somente importação/EOF, backup `.backup-solicitacao022-rev2-20261117-225351-901`. Rev3 ampliou opção A após observação do usuário, quatro arquivos, 14 operações, backups `.backup-solicitacao022-rev3-20261117-231629-157`; nenhum ajuste do diálogo reutilizado. Sem mudança do banco v6/schema 4 ou dependências.

| Verificação | 022 inicial | 022-rev2 | 022-rev3 |
| --- | --- | --- | --- |
| Build | 2 TS2552 | Vite 8.3.4, 33 módulos, 1,06 s | Vite 8.3.4, 33 módulos, 1,10 s |
| `npm test` | 185/187; 11709,7477 ms | 187/187; 11713,6796 ms | 197/197; 16768,2042 ms |
| `npm run lint` | Aprovado | Aprovado | Aprovado |
| `git diff --check` | Linha vazia no EOF | Sem erros reportados, LF/CRLF | Sem erros reportados, LF/CRLF |
| JS / gzip | Não gerado | 365,16 / 104,17 kB | 368,59 / 105,02 kB |
| CSS / gzip | Não gerado | 32,15 / 7,39 kB | 32,57 / 7,48 kB |

22 testes novos: 12 na 022 e dez na rev3. Cobrem opção A, preservação de rascunhos, mudança de alvos, restauração concorrente, rollback, limites, atividade monotônica, Home, exclusão definitiva individual, modos versões/tudo/manual, seleção mista e de versões do mesmo pai, duplicatas e sobreposição, última versão purgada e origem histórica indisponível. Suíte usa fake-indexeddb; não substitui teste real integrado do navegador. Rev3: zero falhas, cancelados ou ignorados. Diff rastreado acumulado seis arquivos +669/-213, além do novo componente.

### MAN-20 — lixeira, diálogos e Home

Ambiente planejado: Vite `127.0.0.1:5194`, Edge com perfis isolados e dados fictícios. Aprovação por relato do usuário; A–I na rev2, J–M na rev3. Sem inspeção independente da interface.

| Cenário | Verificação planejada | Resultado |
| --- | --- | --- |
| MAN-20-A | Exclusão recuperável de cronograma, cancelamento e restauração | Aprovado |
| MAN-20-B | Exclusão/restauração individual, preservação das demais versões | Aprovado |
| MAN-20-C | Exclusão definitiva de um cronograma, outro preservado | Aprovado |
| MAN-20-D | Opção A, esvaziamento de cronogramas completos e preservação de versões individuais | Aprovado |
| MAN-20-E | Concorrência entre confirmação coletiva e restauração | Aprovado |
| MAN-20-F | Limites 10/10, bloqueio e liberação de vaga | Aprovado |
| MAN-20-G | Foco, teclado, Escape, cancelamento e controles estreitos | Aprovado |
| MAN-20-H | Home, contador, três distintos, ordem e foco da janela | Aprovado |
| MAN-20-I | Rascunho preservado, origem purgada bloqueada, exportação de emergência | Aprovado |
| MAN-20-J | Exclusão definitiva individual e última versão sem apagar pai | Aprovado |
| MAN-20-K | Quatro modalidades, contagem sem duplicidade | Aprovado |
| MAN-20-L | Seleção mista, duas versões do mesmo pai, limpeza da seleção | Aprovado |
| MAN-20-M | Confirmação obsoleta, operação inteira bloqueada, Escape e responsividade | Aprovado |

Total: 13/13 cenários aprovados. Observação A–I: usuário solicitou ampliação para exclusão definitiva individual e quatro modos; não era falha da opção A inicialmente aprovada. Rev3 J–M sem observações. E09/E10/E11 corrigidas nos fluxos previstos; E12 parcial (recuperação de sessões anteriores). T-10/T-11/T-18 permanecem parciais no conjunto; acessibilidade/compatibilidade abrangentes e diálogos externos ao histórico/lixeira pendentes. 04.06–04.08 validadas no escopo. Consolidação 023 autorizada para 13 arquivos, v1.22. Sem validação de dados reais, segurança do backup, PWA, benchmark ou deploy.

## Validação final de armazenamento e histórico — 024-B / MAN-21

Base `6a8fc3e` (023 confirmada). 024-A: diagnóstico em leitura de E12, E15 e E16; opção A de recuperação independente autorizada. 024-B: cinco arquivos existentes e um novo, 26 operações; backups `.backup-solicitacao024B-20261117-235415-018`. Evidência: logs PowerShell de 17/11/2026 e relato do usuário; ambiente manual isolado planejado em `127.0.0.1:5195`, perfil Edge separado e dados fictícios.

| Verificação | Resultado relatado |
| --- | --- |
| Preflight | Cinco originais e novo componente conferidos |
| `npm run build` | Aprovado; 34 módulos, 965 ms |
| `npm test` | 206/206; 12752,6109 ms; 0 falhas/cancelados/ignorados |
| `npm run lint` | Aprovado |
| `git diff --check` | Sem erros reportados; avisos LF/CRLF |
| Artefatos Vite | JS 375,18 kB/gzip 106,49 kB; CSS 33,10 kB/gzip 7,56 kB |

Nove novos testes de banco: listagem de todos os rascunhos; cópia dos dois modos com snapshot, fragmentos e omissões; texto livre literal; modelo personalizado alterado/excluído; revisão obsoleta e origem removida; recuperações concorrentes independentes; rollback em falha de inclusão; legado não resolvido preservado; recuperação após purga sem recriação da origem nem vaga antes do salvamento explícito.

| Cenário | Verificação | Resultado |
| --- | --- | --- |
| MAN-21-A | Recuperação após fechar e reabrir navegador | Aprovado |
| MAN-21-B | Dois modos, data, omissões e fragmentos | Aprovado |
| MAN-21-C | Snapshot de modelo alterado e excluído | Aprovado |
| MAN-21-D | Origem purgada, cópia e nova versão independente | Aprovado |
| MAN-21-E | Revisão obsoleta, atualização e independência das cópias | Aprovado |
| MAN-21-F | Confirmação de remoção de trecho, foco, Escape e preservação histórica | Aprovado |
| MAN-21-G | Acentuação, símbolos e quebras de linha | Aprovado |
| MAN-21-H | Histórico, pesquisa, filtros, duplicação, restauração e lixeira seletiva | Aprovado |
| MAN-21-I | Limites 10/10, Home, autosave, recuperação sem consumir vaga | Aprovado |

Total 9/9, sem observações. Etapa 04: 39/39 cenários MAN-18 (8), MAN-19 (9), MAN-20 (13 em duas revisões) e MAN-21 (9); 154 → 206 testes (+52). E12/E15/E16 corrigidas no escopo. Recuperação depende da persistência efetiva; legados não resolvidos ficam preservados, sem recuperação visual; não garante recuperação após encerramento abrupto. A revisão dos textos não comprova renderização em todos os navegadores. Testes não são certificação de segurança, desempenho, dados reais, backup integrado ou PWA. 025 autorizada para 12 arquivos, DEC-047 e v1.22 mantida. T-18 permanece parcial no conjunto do produto; etapa 05 exige planejamento e autorização próprios.

## Schema 5 — 026-B e rev2 (18/11/2026)

Base `7ca425e`; opção B aprovada na 026-A. Cinco arquivos existentes, 34 operações, backups `.backup-solicitacao026B-20261118-152511-077`; rev2 somente `backupValidator.ts`, backup `.backup-solicitacao026B-rev2-20261118-153938-409`. Evidências por logs locais do usuário.

| Verificação | 026-B | 026-B-rev2 |
| --- | --- | --- |
| Preflight | Aprovado | Cinco arquivos conferidos |
| `npm run build` | Reprovado; seis erros TS2339/TS2322 (três repetidos em dois projetos) | Aprovado; 846 ms, 34 módulos |
| `npm test` | 222/222; 12842,7962 ms | 222/222; 11127,0831 ms |
| `npm run lint` | Aprovado | Aprovado |
| `git diff --check` | Sem erros reportados (LF/CRLF) | Sem erros reportados (LF/CRLF) |

Rev2: seleção explícita dos discriminantes de `ScheduleContent` resolve a tipagem também sem `strictNullChecks`; a verificação isolada estrita anterior não reproduzia a configuração do projeto. Build rev2 CSS 33,10 kB/gzip 7,56 kB, JS 375,18 kB/gzip 106,49 kB, mesmos nomes de artefatos da 024-B. Diff final +256/-26 em cinco arquivos. Zero falhas/cancelados/ignorados/todo em ambas as suítes.

14 testes novos do validador: quatro coleções, schemas 1–4, coleção obrigatória e tipos, rejeição de rascunhos não vazios em formato legado, IDs duplicados, datas/revisões, rascunhos incompletos, modos/slots, modelo/snapshot incompatível, snapshot independente e legado não resolvido, IDs reservados, definições modernas, legados incompletos, rejeição integral e exclusão de identidade de sessão. Dois testes de persistência: compatibilidade dos dois modos com schema 5 e validação de backup legado sem modificar rascunhos locais. Total 206→222 (50 backup, 91 banco). Não houve nova bateria manual, porque a interface não mudou. Não equivale a teste de importação real, exportação, portabilidade ou segurança integrada; não houve acesso ao banco real. 027-A autorizada para 11 arquivos, v1.23/DEC-048.

## Planejamento transversal — testes E2E e visuais (027-B a F)

Aprovado em 18/11/2026 para reduzir repetição manual. Playwright com dados fictícios, origem/porta dedicada e contextos descartáveis; preservar testes Node/fake-indexeddb. Planejar `npm run validate` com falha interrompendo a sequência; build com tsconfig real, unitários, lint, E2E. Mapear MAN-18–21 e fluxos anteriores a testes rastreáveis; ampliar cobertura de backup e PWA conforme implementação. Capturas das seis páginas em 1440×900, 768×1024 e 390×844 (18 estados-base), diálogos, formulários e mensagens; verificações de overflow, foco e dimensões, diferenças de pixels apenas com referências e ambiente controlados. axe-core para parte da acessibilidade, Chromium/Firefox/WebKit conforme validação; não substitui avaliação humana de design, acessibilidade e dispositivos reais. CI GitHub Actions sem deploy, relatórios e artefatos fictícios, permissões mínimas e revisão de custos/acesso antes da configuração. Na data do planejamento, ainda não instalado nem executado; ver registro de execução 027-B abaixo. Aprovação do planejamento não autoriza automaticamente cada alteração de dependência/workflow. Aprovação humana das referências visuais finais na etapa estética.

## Execução local — 027-B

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

| Cenário | Resultado desta execução |
| --- | --- |
| E2E-001 | Aprovado |
| E2E-002 | Aprovado |
| E2E-003 | Aprovado |

E2E ainda não substitui MAN-18–21; ampliação 027-C, visual 027-D, CI 027-E, consolidação 027-F.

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

## 027-D3A - inventario automatizado de acessibilidade (preparacao)

- Implementacao autorizada em 2026-11-20, posterior ao commit D2D 80dd4bc. Escopo limitado a dependencias dev, tests/e2e/accessibility.spec.ts e este documento, sem alteracao em src/, testes anteriores ou baselines.
- Dependencia local: @axe-core/playwright 4.14.0 (devDependency, instalada com --ignore-scripts). Testes com fixtures Playwright existentes, rede restrita a http://127.0.0.1:5196; nao usar CDN externa.
- D3A inventaria 18 combinacoes de seis telas principais com tres viewports (1440x900, 768x1024 e 390x844), mais tres verificacoes de navegacao por teclado, tres dialogos de purga e tres dialogos de recuperacao (27 casos D3A no total).
- Os 24 scans axe usam tags wcag2a, wcag2aa, wcag21a, wcag21aa e wcag22aa; geram JSON com ID/impacto/seletores/falhas, e registram inconclusivos. Violacoes axe sao inventariadas sem reprovar automaticamente a D3A ate triagem de baseline D3B. Falhas de infraestrutura, integridade de dados e teclado continuam reprovando os testes.
- Dados dos fluxos sao ficticios e isolados nos contextos Playwright; os dialogos sao apenas abertos e cancelados. Arquivos resultantes em test-results/ e playwright-report/ sao ignorados pelo Git.
- D3A nao equivale a certificacao WCAG nem auditoria manual completa. Relacionar achados com DYN-010 (foco), DYN-004 (locale), VIS-008 (fontes) e outros IDs existentes sem fechamentos prematuros. D3B devera triar regras, priorizar bloqueios e decidir politica de gate.
- A data e os numeros de aprovacoes da D3A so devem ser registrados depois de receber a saida real do PowerShell. D4 Firefox/WebKit/locale, D5 regressao visual, 027-E CI, 027-F auditoria transversal e etapas 05.03+ continuam pendentes.


## 027-D3B - fechamento das correcoes de acessibilidade

- Data: 20/11/2026. Branch: feature/backup-criptografado. Base: 80dd4bc6780d37b74ed8dda881d03d498248f3de.
- Implementada a dependencia de desenvolvimento @axe-core/playwright 4.14.0 e criada a suite tests/e2e/accessibility.spec.ts com 27 testes.
- D3A: 26/27 na execucao original; o unico timeout inicial passou em reteste isolado. Os 27 cenarios foram cobertos em execucoes separadas.
- Diagnostico inicial: 18 ocorrencias por regra nas telas principais para color-contrast e label-content-name-mismatch; 285 nos de contraste registrados. Foco movel inicialmente observado em BODY.
- D3B: ajustes pontuais de nomes acessiveis da marca, cores de textos secundarios e transferencia de foco apos desmontagem do menu movel. Foco do celular confirmado em H1.
- Validacao D3B: 21/21 casos direcionados aprovados no conjunto de execucoes v2, v3 e v4b, nao em uma unica execucao integral. Nos 18 casos de telas principais, os resultados finais registraram zero violacoes axe; os tres testes de teclado passaram.
- Ultimo reteste: Criar cronograma nos viewports 1440x900, 768x1024 e 390x844, 3/3 aprovados em 20/11/2026; tres JSON axe com zero violacoes. Evidencias em backups/solicitacao027D3B-v4b-reteste-20261120-214638-395-62d1c432.
- Build TypeScript/Vite, lint ESLint e git diff --check aprovados durante as correcoes. Permanecem resultados inconclusivos do axe e auditorias complementares; isto nao constitui certificacao WCAG.
- Preservados: backups, artefatos anteriores, achados VIS/DYN historicos e branch main. Sem staging, commit, push ou deploy nesta etapa.
- Pendentes: consolidacao Git autorizada separadamente; D4 Firefox/WebKit e locale; D5 regressoes visuais; E CI; F auditoria transversal.

## 027-D4A - Firefox, WebKit, pt-BR e America/Belem

- Data da execucao: 20/11/2026; branch `feature/backup-criptografado`; base `e2cb72609de16f1646db1abe38a517ff78e8a373`.
- Instalados Firefox e WebKit do Playwright 1.65.1, sem remover deliberadamente os executaveis antigos de Playwright 1.62.0 usados por Python.
- Dois testes isolados por motor nos arquivos `tests/e2e/compatibility-d4.spec.ts` (Firefox) e `tests/e2e/compatibility-webkit-d4.spec.ts` (WebKit): 8/8 casos dirigidos aprovados, usando 1440x900 e 390x844 para cada motor.
- Locale verificado nos navegadores: `navigator.language`, locale `Intl`, fuso IANA `America/Belem`, instante UTC `2026-11-21T03:00:00Z` como meia-noite local, e data formatada `21/11/2026`.
- Editor verificado com dados ficticios: navegacao desktop/celular, modo Texto livre, data ISO, entrada de texto, autosave e persistencia local.
- Evidencias: oito arquivos JSON em pasta exclusiva `backups/solicitacao027D4A-correcao-worker-*/reteste-d4a`; caminho completo exibido no console. Build TypeScript/Vite, lint e `git diff --check` verificados na implementacao.
- Limites: nao constitui homologacao geral de navegadores nem validacao integral WCAG; dois motores, dois viewports e dois tipos de teste por combinacao.
- Sem stage, commit, push, merge, deploy ou exclusao de backups; branch main preservada.

## 027-D5 - baseline e regressao visual Chromium Windows

- Execucao local em 21/11/2026, branch `feature/backup-criptografado`, base commit `5e214579f4359e3a51b49fe740c59de31e33a5b7`.
- Criado `tests/e2e/visual-regression-d5.spec.ts`: seis telas (`home`, `create`, `templates`, `schedules`, `trash`, `settings`) x 1440x900, 768x1024 e 390x844 = 18 cenarios.
- Referencias PNG de pagina inteira no diretorio `tests/e2e/visual-regression-d5.spec.ts-snapshots/`; Windows, Chromium Playwright 1.65.1, locale pt-BR, fuso America/Belem, data fixa e requisicoes externas bloqueadas pelos fixtures existentes.
- Geracao inicial de 18 snapshots com `--update-snapshots=missing` seguida por **outra execucao independente** sem atualizar baselines; 18/18 comparacoes aprovadas, 18 JSON de evidencias, build e lint aprovados.
- Comparacao `toHaveScreenshot`: scale css, fullPage, animacoes desabilitadas, caret oculto, threshold 0.18 e maxDiffPixelRatio 0.002. Resultado depende do sistema operacional, fontes disponiveis e versao dos navegadores; baselines de Windows/Chromium nao devem ser reaproveitadas em outros ambientes sem validacao.
- Evidencias, manifestos SHA-256 e resultados em pasta unica `backups/solicitacao027D5-*`; prefixo exato mostrado no console. Referencias capturadas nao equivalem a aprovacao estetica humana. Os achados VIS/DYN anteriores continuam em acompanhamento; revisao visual humana posterior recomendada.
- Esta etapa nao executa stage, commit, push, merge nem deploy; preservar main, todos os backups e arquivos nao rastreados alheios. Consolidacao Git e eventual aprovacao visual humana requerem decisao separada.

## 027-D5D - fontes locais e novas baselines

- Executado localmente em 21/11/2026 na branch feature/backup-criptografado, base D4A 5e214579f4359e3a51b49fe740c59de31e33a5b7; sem commit, push, merge ou deploy.
- Fonte remota Google Fonts de index.html substituida por pacotes locais versionados @fontsource-variable/inter 5.3.0 (familia CSS Inter Variable, pesos 100-900) e @fontsource/anton 5.3.0 (Anton 400); importacao em src/main.tsx. CSS altera somente familia tipografica em src/index.css e src/App.css; demais regras visuais preservadas.
- Teste tests/e2e/d5-local-fonts.spec.ts: Chromium via CDP confirmou Inter e Anton efetivamente usadas em glifos customizados na pagina inicial em 1440x900, 768x1024 e 390x844; 3/3 aprovados, sem requisicoes externas.
- 18 capturas D5 antigas copiadas antes da alteracao para backups/solicitacao027D5D-*/baselines-anteriores com hashes SHA256; 18 PNG atualizadas intencionalmente com fontes locais e depois comparadas sem update, 18/18 aprovadas. Seis testes mobile de rolagem D5C reexecutados apos trocar fontes, 6/6 aprovados; build e lint aprovados.
- Evidencias, execucoes, antigo/novo manifesto SHA-256 e backup dos arquivos editados em backups/solicitacao027D5D-*/ (caminho exato na saida). Imagens ainda sao de Chromium Windows, estados iniciais/vazios, nao homologam toda a interface, WebKit/Firefox, WCAG ou estetica definitivamente. Textos como cronograma(s) permanecem pendentes de revisao separada.
- Nenhuma atualizacao em logica de produto, configuracao Playwright, fixtures, dados reais, stage, commit, push, merge, deploy, limpeza de historicos ou main.

## 027-E - CI GitHub Actions (validacao local inicial)

- Preparado localmente em 21/11/2026 na branch `feature/backup-criptografado`, base `802a38aa4736e1ee92f6a4e9af4628fe4c67d4cb`, sem stage, commit, push, merge ou deploy.
- Novo arquivo `.github/workflows/cronossom-ci.yml`: gatilhos push na feature, pull request para feature/main e execucao manual; permissao minima `contents: read`, concorrencia cancelavel, Ubuntu 24.04, Node 24, `npm ci --ignore-scripts`, build, `npm test`, lint, Chromium Playwright 1.65.1 e 9 cenarios E2E direcionados (6 verificacoes de rolagem mobile e 3 de fontes locais).
- Diagnosticos Playwright (traces e screenshots em `test-results/`) configurados como artefato de falha com retencao de 7 dias. Nao ha secret, deploy ou acesso a dados de producao. Testes usam fixture de rede restrita a localhost, contextos descartaveis e dados ficticios.
- Validacao **local**: `npm run build`, `npm test`, `npm run lint` e os 9 casos E2E selecionados passaram; evidencias e backup do documento em `backups/solicitacao027E-*` (caminho exato no console). Dezoito PNG D5 mantidos byte a byte por SHA-256.
- **Ainda nao executado no GitHub Actions**: o workflow so passara a rodar remotamente quando houver nova autorizacao para commit e push da feature. A execucao local nao prova compatibilidade do runner Linux.
- Limites: baselines pixel-perfect D5 foram capturadas em Windows/Chromium e nao sao comparadas em Linux; os testes Firefox/WebKit da D4A e a suite E2E completa nao integram este gate inicial. Auditar ampliacao de cobertura em 027-F e apos a primeira execucao real da CI.

## 027-F — reconciliação de evidências e achados (21/11/2026)

**Base:** `feature/backup-criptografado`, commit `f117e9b534f3198beed84775d1fdb832c02e232f`, `main` inalterada. **027-E publicada e remota aprovada**: [run #44959621355](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/44959621355), trigger `push`, Ubuntu 24.04, 222/222 testes Node, build, ESLint, **9/9 E2E Chromium** (seis D5C scroll mobile + três D5D fontes locais). A informação anterior da seção 027-E de que a CI ainda não rodara registra a situação **antes** da publicação; foi superada por esta confirmação posterior, sem apagar o histórico.

Cobertura E2E: 16 arquivos `.spec.ts`; 96 casos acumulados até D2D, 27 D3, 8 D4, 18 D5, 9 D5C e 3 D5D = **161 casos estimados**. Não houve nova execução integral de 161 casos nesta 027-F, nem medição percentual de cobertura. D3B reportou 18 telas-base finais sem violações axe e teclado dirigido aprovado em execuções distintas; não equivale à conformidade WCAG. D4A 8/8 cenários Firefox/WebKit dirigidos; D5 18 referências PNG Chromium/Windows após fontes locais, 18/18 comparações; nova revisão estética humana das PNG D5D não foi realizada. Baselines Windows não compõem o gate Linux.

### Matriz de triagem VIS/DYN — sem baixas automáticas

Categorias: **RT** = resolução técnica demonstrada no escopo, **candidata a baixa**; **MP** = mitigação parcial com limitações; **AP** = acompanhamento pendente ou evidência insuficiente. Esta é uma **triagem de evidências**; registros de origem permanecem históricos e a matriz **não é autorização** para corrigir interface ou declarar homologação estética/WCAG.

| ID | Triagem | Evidência recente / limite | Encaminhamento |
| --- | --- | --- | --- |
| VIS-001 | MP | D3B ajustou contraste; 18 telas-base sem violações axe; textos pequenos ainda existem | Revisão de legibilidade/tamanho em estados adicionais |
| VIS-002 | AP | `.stats-grid` com 3 colunas enquanto Home tem 2 indicadores | Revisão UX sem inventar novos indicadores |
| VIS-003 | AP | Editor extenso reforçado por DYN-001 | Revisar hierarquia/densidade |
| VIS-004 | AP | Espaçamento dos cartões de modelos sem reestilização dirigida posterior | Revisão de consistência |
| VIS-005 | AP | D5C provou alguns controles alcançáveis; alvo mínimo real não auditado integralmente | Medir alvo/label/teclado |
| VIS-006 | AP | Aviso de perda de dados em Settings ainda discreto no CSS | Prioridade UX/risco de perda de dados |
| VIS-007 | MP | Barra móvel ainda fixa; D5C 6/6 sem controles bloqueados | Registrar alcance testado e limitação fullPage |
| VIS-008 | RT | Inter/Anton self-hosted, CDP 3/3, CI 3/3, sem requisições externas | **Baixa técnica candidata**, não aprovação estética final |
| DYN-001 | AP | Editor preenchido muito longo | Revisar navegação por seções |
| DYN-002 | MP | Cores secundárias alteradas em D3B; sem medida específica da mensagem omitida | Reler em estado preenchido |
| DYN-003 | AP | Textarea visual diferente de inputs | Refinamento futuro autorizado |
| DYN-004 | AP | D4A mediu locale/Intl, não apresentação nativa do `type=date` Chromium | Reproduzir UI real e separar valor de exibição |
| DYN-005 | AP | `role=status` ajuda anúncio, não proximidade visual da confirmação | Revisar feedback em mobile |
| DYN-006 | AP | Capturas históricas duplicadas; D5 só cobre estados-base | Melhorar diversidade de checkpoints |
| DYN-007 | AP | Conflitos mostram JSON bruto | Melhorar apresentação sem alterar semântica |
| DYN-008 | AP | Avisos extensos no diálogo de revisão | Revisar agrupamento mobile |
| DYN-009 | AP | Setas de ordenação e formulário longo | Revisar alvos, nomes, densidade |
| DYN-010 | MP | D3B corrigiu foco do menu móvel; transições de purga/recuperação não retestadas integralmente | Retestar foco nativo após diálogos |
| DYN-011 | AP | Botões de restaurar e excluir no cartão usam classe semelhante; diálogo destrutivo já é vermelho | Distinguir ação irreversível no cartão |
| DYN-012 | AP | Duas duplicações podem compartilhar título `(Cópia)` | Rever identificação sem alterar identidade/DEC-014 |
| DYN-013 | AP | Painel de purga antecede cartões em mobile | Revisar hierarquia sem reduzir segurança |

**Total auditado: 21 IDs (1 RT, 4 MP, 16 AP).** Achado linguístico adicional sem ID independente: `cronograma(s)`, `versão(ões)`, `individual(is)` persistem em mensagens da lixeira; corrigir apenas em escopo de produto autorizado. Não houve novos testes nesta conciliação. Próxima sequência: revisar o diff documental, validar escopo e evidências, consolidar somente mediante consentimento expresso de commit/push; em seguida planejar a 05.03. Nenhuma mudança na especificação v1.23, decisões DEC, src/, CI ou backups decorre desta atualização.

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
## 05.08 — Matriz de validação local da importação criptografada (22/11/2026)

- Gate de partida: CI remota 05.07, execução #45036051124, SHA `5bf742d`, job `completed/success`, build, Node, ESLint e 9 E2E seletivos aprovados.
- Testes Node adicionados ao arquivo `tests/storage/database.test.ts`: envelope recupera as quatro coleções sem gravação na prévia e exige confirmação; senha errada/adulteração sem escrita; conflitos/concorrência continuam barrados; envelope inválido/excedente/payload incompatível rejeitados. Contagem-alvo após integração: 258 testes.
- Testes E2E dirigidos: `tests/e2e/backup-encrypted-import-0508.spec.ts`, Chromium desktop 1440×900 e mobile 390×844, senha errada, limpeza do campo, prévia sem escrita, confirmação, aplicação de novo registro e preservação das coleções restantes; dados sintéticos e contextos descartáveis. Alvo: 2/2.
- Executar `npm run build`, `npm test`, `npm run lint`, `npx playwright test tests/e2e/backup-encrypted-import-0508.spec.ts --timeout=180000`, `git diff --check`. Aprovação depende dos logs reais. Permanecem pendentes suíte E2E integral, testes amplos de segurança/benchmark e D5 visual/cross-browser; testes locais não autorizam produção.

## 05.08 — RESULTADO LOCAL COMPROVADO (22/11/2026)

EVIDENCIA 05.08, 22/11/2026, ambiente Windows local: npm run build APROVADO (46 modulos); npm test 258/258 (0 falhas, 0 cancelados, 0 skipped); npm run lint APROVADO; Playwright Chromium dirigido 2/2 (1440x900 e 390x844, total 1,2 min); git diff --check sem falhas. Testes incluiram quatro novos casos Node de 05.08. A CI remota sera verificada somente apos commit/push; suite E2E integral, cross-browser, D5 visual e seguranca/benchmark de 05.09 nao foram cobertos por esta bateria.

## 05.10 - Checkpoint documental apos CI 05.09 (22/11/2026)

### Evidencias recentes, sem extrapolacao

- **05.08:** 258/258 Node e 2/2 E2E Chromium dirigidos com dados ficticios, build/ESLint aprovados; importacao criptografada usa revisao e transacao atomica 05.06.
- **05.09 diagnostico:** 155 E2E executados inicialmente: 150 PASS / 5 FAIL; houve correcao de seletores de testes, reparo visual e retestes dirigidos. O resultado inicial nao deve ser reescrito como aprovacao integral da suite.
- **05.09 D5:** apos auditoria de capturas desktop/tablet/mobile, foram atualizadas exclusivamente 3 referencias `d5-settings-*-win32.png`; 18/18 D5 aprovados localmente na reexecucao com `--update-snapshots=none`; 15 imagens antigas intocadas.
- **05.09 CI:** GitHub Actions [run 45093674143](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/45093674143) no SHA `2a811a7`, `completed/success`; build TypeScript/Vite, Node, ESLint, 9 E2E Chromium seletivos aprovados.
- **Limites:** esses resultados nao equivalem a auditoria criptografica formal, teste integral em todos os navegadores, certificacao WCAG, teste de dados reais, prova de resiliencia offline ou autorizacao para deploy.

## Etapa 06 — DEC-049: site convencional na primeira versão (22/11/2026)

**Decisão 06:** opção A aprovada em 22/11/2026; T-15 permanece identificável, mas não compõe o gate obrigatório do primeiro lançamento. Não declarar PWA ou funcionamento offline aprovado. CA-11 foi classificado como critério histórico suspenso na especificação v1.24. IndexedDB e backups continuam sujeitos a testes próprios.

### Preparação da homologação — etapa 07 (proposta, não executada)

- **07.01 — Inventário e ambiente:** verificar SHA/branch, dependências travadas, builds, dados de teste fictícios, perfis isolados, políticas de segurança, evidências e critérios do escopo v1.24.
- **07.02 — Regressão automatizada:** `npm run build`, `npm test`, `npm run lint`, suíte E2E integral com Playwright; investigar/retestar falhas da rodada 05.09 (155 casos, 150 PASS/5 FAIL inicial). Não presumir 155/155 até nova execução completa.
- **07.03 — Interface, acessibilidade e compatibilidade:** revalidar D5 em ambiente Windows controlado **sem `--update-snapshots`**, layouts 390/768/1440, teclado/foco, axe/contraste e testes dirigidos em Chromium, Firefox e WebKit, com ressalvas de dispositivos reais.
- **07.04 — Fluxos e integridade dos dados:** MAN-18–21 e editor/modelos/WhatsApp; backup comum/criptografado, importação com confirmação, senha inválida, adulteração, erros de limite/concorrência, restauração de dados fictícios; preservar dados reais.
- **07.05 — Segurança, privacidade e desempenho:** rever limites e tratamento de erros, AES-GCM/PBKDF2 nos navegadores definidos, medir desempenho com critérios documentados, privacidade local, exportações e controles de perda de dados. Não chamar de auditoria independente ou certificação formal sem evidência.
- **07.06 — Parecer técnico preliminar:** matriz de resultados PASS/FAIL/BLOQUEADO/PARCIAL, riscos e exceções explícitas e plano de correção, antes da rodada final de design. Não declarar go/no-go definitivo nem autorizar Git, merge ou deploy.
- **07.07 — Refinamento estético obrigatório:** revisar a interface com critérios definidos com o usuário, buscando identidade visual própria, coerência tipográfica, hierarquia, composição, detalhes e acabamento; evitar estética genérica ou "AI slop". Mudanças de código, CSS, imagens e baselines exigem autorização de escopo específica.
- **07.08 — Revalidação após as melhorias:** executar regressões afetadas, verificações de teclado/foco/contraste, responsividade em desktop/tablet/mobile e D5 sem rebaseline automático. Atualizar referências visuais só após auditoria e autorização específicas. Registrar resultados reais e regressões remanescentes.
- **07.09 — Aprovação final e parecer go/no-go:** obter aceite visual explícito do usuário, consolidar a matriz funcional/técnica atualizada, riscos e exceções aceitas; somente depois avaliar autorização separada para Cloudflare Pages, deploy ou publicação.

**Gate:** etapa 07 só poderá ser declarada concluída após evidências de 07.01–07.09, aprovação explícita do refinamento estético e revalidação pós-mudanças, com riscos resolvidos ou exceções aceitas. Esta atualização é somente documental; nenhuma bateria, rebaseline, alteração de código ou publicação foi executada.


## Atualização de homologação — 29/11/2026 (PRE-01 a PRE-04)

Evidências locais posteriores à QA-G.07 (482/482 histórica, D5 18/18; não se trata de regressão do candidato atual): cold produção local 2/2, DEV FAIL com causa raiz não comprovada. PRE-01D: 258/258 unitários, build/lint PASS, duas auditorias npm zeradas. PRE-03A: 258/258, build/lint, dist e 159 hashes PASS. PRE-03B: 67/67 sondagens, 36 auditorias axe com 16 violações/570 inconclusivos. PRE-03C: 16/16 retestes sem violações; 92 inconclusivos nos cenários retestados, matriz mista 570 em 108 grupos. PRE-03D: 24/24 capturas, 4/4 foco nativo, 560/570 alvos localizados e 10 ausentes na Lixeira clara desktop; dist e inventário preservados. Triagem estimativa a partir de capturas e estilos mostrou opacidade temporária de painéis/status, inclusive reduced-motion, sem certificação WCAG. PRE-04 proposta corrige keyframes e seletores de redução, adiciona imagem OG e documentação; ainda requer build/lint, testes e regressão global após alterações finais, sem rebaseline.
