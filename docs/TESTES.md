# Plano e Registro de Testes — Gerador de Cronogramas para Sonoplastia

## Estado atual

- **Especificação funcional:** versão 1.20, aprovada.
- **Implementação:** base React, Vite e TypeScript; modelos oficiais, formatação para WhatsApp, interface inicial, validação local de links de vídeo, esquema de backup e validador estrutural implementados.
- **Suítes automatizadas configuradas:** criptografia, validação estrutural de backups, modelos oficiais, formatação para WhatsApp, validação de links de vídeo e persistência local.
- **Cobertura automatizada atual:** 99 testes definidos nas seis suítes configuradas. A execução mais recente aprovou os 99 testes definidos. Isso não valida, por si só, todos os fluxos integrados.
- **Última execução histórica registrada:** em 2026-10-28, `npm test` aprovou 86 testes; `npm run build` e `npm run lint` também foram aprovados.
- **Limitação geral:** os testes unitários existentes não comprovam a conclusão da especificação v1.20, a integração de todas as funcionalidades, a segurança integral do backup criptografado nem a compatibilidade em todos os navegadores.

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
| T-07  | Editor de texto livre           | Preservação literal de espaços, links, símbolos, ordem e quebras de linha.                                                                   | Não testado                                      |
| T-08  | Conversão                       | Reconhecimento completo, parcial e nulo; revisão e preservação do original e de trechos não reconhecidos.                                    | Não testado                                      |
| T-09  | Modelos personalizados          | Criar, duplicar, reordenar e editar blocos; preservar cronogramas existentes.                                                                | Não testado                                      |
| T-10  | Salvamento                      | Persistência de rascunhos, confirmação após gravação e tratamento de falhas.                                                                 | Não testado                                      |
| T-11  | Histórico e versões              | Criação explícita de versões, edição histórica independente, IDs estáveis, preservação e recuperação de versões.                              | Não testado                                      |
| T-12  | Histórico e lixeira             | Pesquisa, filtros, duplicação, exclusão, restauração e gerenciamento uniforme de todas as versões.                                          | Não testado                                      |
| T-13  | Backup JSON                     | Exportação, importação, arquivo inválido, duplicados, conflitos e ausência de alterações durante a análise.                                  | Não testado                                      |
| T-14  | Backup criptografado            | Envelope, senha, adulteração, limites, validação de esquema, importação, atomicidade, portabilidade, desempenho, acessibilidade e segurança. | Parcial                                          |
| T-15  | PWA/offline                     | Preparação online, recarga offline, reabertura e atualização dos recursos.                                                                   | Não testado                                      |
| T-16  | Responsividade e acessibilidade | Celular, tablet e desktop; teclado, foco, rótulos, contraste, erros e cópia manual.                                                          | Não testado                                      |
| T-17  | Compatibilidade                 | Navegadores e versões definidos para suporte.                                                                                                | Não testado                                      |
| T-18  | Regressão                       | Reexecutar os testes afetados e confirmar a manutenção dos critérios anteriormente aprovados.                                                | Parcial                                          |

Os estados acima descrevem a cobertura conhecida, não uma aprovação integral de cada área. Os resultados devem ser atualizados após novas execuções.

## Suítes automatizadas existentes

| Arquivo | Quantidade de testes | Escopo conhecido |
| --- | ---: | --- |
| `tests/backup/crypto.test.ts` | 14 | Criptografia/descriptografia, senha incorreta, adulteração, envelope inválido e limites. |
| `tests/backup/backupValidator.test.ts` | 30 | Estrutura, versões, IDs, referências, datas, timestamps e estados do backup. |
| `tests/formatter/whatsappFormatter.test.ts` | 12 | Datas, formatação, valores protegidos, hinos, mensagens musicais, anúncios e linhas externas vazias. |
| `tests/templates/officialTemplates.test.ts` | 9 | Modelos de sábado e domingo, ordem, unicidade, limites e valores protegidos. |
| `tests/validation/videoUrl.test.ts` | 4 | URLs HTTP(S), campos vazios, endereços incompletos e protocolos não permitidos. |
| `tests/storage/database.test.ts` | 30 | Persistência de cronogramas, versões, rascunhos, modelos, lixeira e migração do banco. |
| **Total definido** | **99** | Seis arquivos de teste incluídos no comando `npm test`. |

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

**Estado:** a validação estrutural já foi implementada, mas sua integração à importação/exportação continua pendente. A criptografia não deve ser descrita como validação completa de segurança.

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
| MAN-08 | Editar uma versão histórica específica sem alterar a original. | Não disponível na interface; pendente de implementação |
| MAN-09 | Conferir Home: contador de cronogramas e no máximo três cronogramas distintos recentes. | Aprovado em 2026-10-28 |
| MAN-10 | Verificar diálogos personalizados e resolução de conflitos sem sobrescrita silenciosa. | Não testado |
| MAN-11 | Investigar caracteres corrompidos no navegador e testar regressão de codificação. | Não testado |

### Observações da validação manual da interface — 2026-11-02

- A criação de cronogramas permite selecionar um modelo oficial e preencher as informações; não há campo para definir o nome manualmente.
- O nome do cronograma é gerado automaticamente com base na data.
- A consulta de uma versão salva apresenta informações como data, modelo e campos preenchidos, mas não oferece uma visualização integral e organizada de todo o conteúdo da versão.
- Uma versão individual pode ser enviada à lixeira e restaurada.
- A lixeira do cronograma oferece restauração do cronograma completo e exclusão permanente.
- Ao excluir permanentemente um cronograma da lixeira, suas versões associadas também são removidas, inclusive as que haviam sido enviadas individualmente à lixeira.
- Não existe exclusão permanente individual de versão; a exclusão definitiva ocorre pela remoção do cronograma completo.
- A edição de uma versão histórica não está disponível na interface e permanece pendente.

A aprovação de MAN-01 a MAN-04, MAN-07 e MAN-09 não implica aprovação dos cenários de limites, edição histórica, diálogos, conflitos ou codificação. Os cenários ainda não testados permanecem pendentes.
