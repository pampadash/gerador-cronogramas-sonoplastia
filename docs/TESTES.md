# Plano e Registro de Testes — Gerador de Cronogramas para Sonoplastia

## Estado atual

- **Fase:** planejamento/documentação.
- **Implementação:** não iniciada.
- **Testes executados:** nenhum.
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
| T-14 | Backup criptografado | Senha incorreta; ciphertext alterado/truncado; integridade AES-GCM; metadados e versão inválidos; recuperação em outro dispositivo/navegador; ausência de senha/chave em arquivo, logs e armazenamento; falha sem alteração de dados existentes; desempenho e compatibilidade. Executar somente após aprovação e implementação. | Não testado |
| T-15 | PWA/offline | Preparação online, desligar internet, recarregar, fechar e reabrir; verificar recursos essenciais e atualizações. | Não testado |
| T-16 | Responsividade e acessibilidade | Celular, tablet e desktop; teclado, foco, rótulos, contraste, mensagens de erro e alternativa manual de cópia. | Não testado |
| T-17 | Compatibilidade | Verificações nos navegadores e versões selecionados para suporte. | Não testado |
| T-18 | Regressão | Reexecutar testes afetados após mudanças e confirmar que os critérios anteriormente aprovados continuam válidos. | Não testado |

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
