# Plano e Registro de Testes — Gerador de Cronogramas para Sonoplastia

## Estado atual

- **Fase:** implementação inicial do núcleo criptográfico.
- **Implementação:** parcial; ainda não há UI, integração de importação ou persistência.
- **Testes executados:** sete testes automatizados locais do módulo criptográfico, registrados abaixo.
- **Regra de evidência:** nenhum teste pode ser marcado como aprovado sem execução real e registro do resultado.

## Estados permitidos

- **Não testado:** ainda não executado.
- **Aprovado:** executado e todos os resultados esperados foram observados.
- **Reprovado:** executado e pelo menos um resultado esperado falhou.
- **Bloqueado:** não foi possível executar por dependência ou ambiente indisponível; registrar o motivo.

## Plano por etapa

| Etapa | Área | Verificações planejadas | Estado |
| --- | --- | --- | --- |
| T-01 | Fundação e compilação | Instalação de dependências, inicialização local, compilação e verificações configuradas. | Não testado |
| T-02 | Formatação | Cabeçalho com três crases literais, asteriscos, símbolos, links, pontuação, linhas em branco e ausência de espaços extras no começo/fim. | Não testado |
| T-03 | Hinos | Todas as quatro combinações de nome/identificador; de zero a três hinos congregacionais; ocultação da seção vazia. | Não testado |
| T-04 | Mensagem musical | Música e responsável juntos, cada um isolado, link isolado, todos vazios, Regência e Cantor(a) do Dia vazios. | Não testado |
| T-05 | Anúncios | Cada tipo de apresentação, nome vazio, lista sem itens e lista com muitos itens. | Não testado |
| T-06 | Modelos oficiais | Ordem de blocos, valores protegidos, campos permitidos e impossibilidade de alterar a estrutura oficial. | Não testado |
| T-07 | Editor de texto livre | Preservação literal de espaços, links, símbolos, ordem e quebras de linha. | Não testado |
| T-08 | Conversão | Reconhecimento completo, parcial e nulo; revisão; preservação de trechos não reconhecidos e do original. | Não testado |
| T-09 | Modelos personalizados | Criar, duplicar, reordenar e editar blocos; verificar que modelos alterados não mudam cronogramas já existentes. | Não testado |
| T-10 | Salvamento | Persistência de rascunhos, confirmação somente após gravação e tratamento de falhas. | Não testado |
| T-11 | Finalização e versões | Confirmação explícita, novo rascunho após edição, IDs estáveis, preservação de versões e recuperação não destrutiva. | Não testado |
| T-12 | Histórico e lixeira | Pesquisa, filtros, duplicação, exclusão, restauração, exclusão definitiva e bloqueio da exclusão individual de versão final. | Não testado |
| T-13 | Backup JSON | Exportar, importar, validar arquivo inválido, detectar duplicados/conflitos e confirmar que análise não altera os dados. | Não testado |
| T-14 | Backup criptografado | Senha correta/incorreta; ciphertext/IV/salt alterados ou truncados; envelope malformado, versão desconhecida, campos/tipos inválidos, arquivo excessivo e parâmetros KDF fora dos limites; payload inválido/IDs duplicados; portabilidade; ausência de senha/chave e dados privados fora do ciphertext; atomicidade em falhas; desempenho, acessibilidade e compatibilidade. Executar após implementação. | Não testado |
| T-15 | PWA/offline | Preparação online, desligar internet, recarregar, fechar e reabrir; verificar recursos essenciais e atualizações. | Não testado |
| T-16 | Responsividade e acessibilidade | Celular, tablet e desktop; teclado, foco, rótulos, contraste, mensagens de erro e alternativa manual de cópia. | Não testado |
| T-17 | Compatibilidade | Verificações nos navegadores e versões selecionados para suporte. | Não testado |
| T-18 | Regressão | Reexecutar testes afetados após mudanças e confirmar que os critérios anteriormente aprovados continuam válidos. | Não testado |

## Execução registrada — núcleo criptográfico inicial

- **Data:** 2026-10-19.
- **Ambiente:** Node.js v22.16.0; script `npm run test:crypto`; sistema de arquivos temporário de trabalho.
- **Código testado:** `src/backup/crypto.ts` e `tests/backup/crypto.test.ts` na branch `feature/backup-criptografado`.
- **Comando:** `npm run test:crypto`.
- **Resultado observado:** 7 testes passaram; 0 falharam; duração aproximada de 2,11 s. Node emitiu aviso de que type stripping é experimental.
- **Cobertura aprovada nesta execução:** criptografar e restaurar payload fictício com Unicode/links/quebras de linha; ausência de conteúdo privado legível no envelope; senha incorreta; alteração de ciphertext, salt e IV; ciphertext truncado; base64 inválido; tamanhos de salt/IV incorretos; JSON malformado; tipo incorreto; campos extras fora da allowlist; versão desconhecida; iterações KDF fora do valor aceito; senha curta; payload acima de 16 MiB.
- **Limitação:** estes resultados não cobrem toda a matriz BT-01–BT-15, não validam schema de aplicação e não constituem auditoria de segurança.

### Estado individual desta execução

| Caso | Estado | Evidência / limite |
| --- | --- | --- |
| Núcleo: round-trip e texto privado fora do ciphertext | Aprovado | Teste automatizado local; fixture fictícia. |
| Núcleo: senha incorreta | Aprovado | Rejeição genérica, sem retorno do payload. |
| Núcleo: ciphertext adulterado | Aprovado | AES-GCM rejeitou a alteração. |
| Núcleo: envelope malformado / versão / KDF | Aprovado | JSON malformado, tipo incorreto, versão não suportada e iterações inesperadas rejeitados. |
| Núcleo: senha curta / payload excessivo | Aprovado | Entradas rejeitadas conforme limites definidos. |\n| Núcleo: salt/IV adulterados, ciphertext truncado e codificação inválida | Aprovado | Erros de autenticação ou envelope inválido foram rejeitados. |
| BT-01–BT-15 como matriz completa | Não testado | Vários cenários e integração ainda não foram implementados ou executados. |

## Registro por execução

Para cada execução, registrar:
- ID do teste e versão/commit testado;
- data;
- ambiente (sistema, navegador e versão quando relevante);
- passos executados;
- resultado esperado;
- resultado observado;
- estado;
- evidência ou referência ao log;
- defeitos e próximos passos.

## Segurança dos testes

- Usar dados fictícios para testes de exclusão, restauração e conflitos.
- Não usar dados pessoais reais desnecessários.
- Não colocar senhas, tokens, chaves ou backups privados no repositório.
- Não executar ações destrutivas sobre dados reais para validar fluxos.
- Não marcar como aprovado com base apenas em leitura de código ou expectativa.
- Testar a importação inválida em cópia/ambiente de teste e confirmar que os dados anteriores permanecem intactos.

## Regra de saída de etapa

Uma etapa pode avançar quando os critérios aplicáveis forem aprovados ou quando qualquer exceção estiver documentada e explicitamente aceita. Testes bloqueados ou reprovados devem ter causa e plano de resolução registrados.

## Plano específico — backup criptografado

**Estado:** implementação parcial do núcleo criptográfico; testes iniciais executados conforme o registro acima. Os casos BT-01–BT-15 como matriz completa continuam Não testado até execução individual.

### Sequência de implementação proposta
1. Congelar o contrato do envelope versionado e os limites de tamanho/parâmetros aceitos.
2. Implementar funções criptográficas isoladas usando exclusivamente Web Crypto API: derivação de chave, AES-GCM, serialização do envelope e validação de formato.
3. Integrar exportação criptografada sem alterar o exportador JSON comum.
4. Integrar importação com descriptografia, validação integral, prévia, detecção de conflitos e confirmação antes de gravar.
5. Implementar mensagens de erro que não revelem detalhes sensíveis; não persistir senha/chave e não registrar conteúdo do backup.
6. Executar testes unitários dos módulos criptográficos e de validação; usar fixtures artificiais, sem dados pessoais.
7. Executar testes de integração e atomicidade, verificando que erros não alteram nenhum dado local.
8. Testar portabilidade e desempenho nos navegadores e dispositivos-alvo; ajustar o parâmetro inicial da KDF antes de fixá-lo.
9. Revisar segurança, acessibilidade e regressão; liberar apenas após aprovação dos critérios de saída.

### Casos de teste detalhados
- **BT-01** Exportar backup fictício com senha válida; verificar envelope versionado e conteúdo privado não legível fora do ciphertext.
- **BT-02** Importar com senha correta; confirmar restauração fiel de Unicode, links, ordem e quebras de linha.
- **BT-03** Importar com senha incorreta; rejeitar e manter banco intacto.
- **BT-04** Alterar um byte do ciphertext; rejeitar pela autenticação AES-GCM.
- **BT-05** Truncar arquivo, IV, salt ou tag; rejeitar sem travar a interface.
- **BT-06** Testar arquivo JSON inválido, versão desconhecida, campos obrigatórios ausentes, tipo incorreto e codificação inválida.
- **BT-07** Testar parâmetros KDF não permitidos, contagem extrema de iterações e tamanho excessivo; rejeitar antes de operação cara.
- **BT-08** Testar payload válido criptograficamente, mas inválido no esquema de dados; não importar.
- **BT-09** Testar IDs duplicados e conflitos; mostrar prévia e exigir resolução/confirmar, nunca sobrescrever automaticamente.
- **BT-10** Injetar falha antes/durante a aplicação da importação; confirmar atomicidade e preservação dos dados anteriores.
- **BT-11** Verificar ausência de senha/chave em storage local, logs, URL, mensagens e arquivo exportado.
- **BT-12** Exportar num navegador suportado e importar noutro dispositivo; confirmar interoperabilidade.
- **BT-13** Medir tempo de derivação e memória em dispositivos modestos; confirmar experiência aceitável e registrar resultados.
- **BT-14** Validar teclado, foco, rótulos, leitor de tela e aviso de senha irrecuperável.
- **BT-15** Reexecutar testes do backup JSON comum e de importação/conflitos como regressão.

Nenhum caso será marcado como aprovado por inspeção ou expectativa: cada resultado exige execução real, ambiente, versão/commit e evidência.
