# CONTEXTO-IA — Gerador de Cronogramas para Sonoplastia

> Documento operacional para continuidade do desenvolvimento com ChatGPT.
> Atualizar ao concluir cada etapa. Consultar antes de modificar o projeto.

## 1. Identificação

- Repositório: `pampadash/gerador-cronogramas-sonoplastia`
- Diretório local: `C:\Projetos\gerador-cronogramas-sonoplastia`
- Branch atual: `feature/backup-criptografado`
- Último commit conhecido: `3d0d04f`
- Especificação funcional aprovada: v1.15.

## 2. Objetivo do projeto

Aplicação web local-first/offline para criar, editar, reutilizar e organizar cronogramas de sonoplastia da IASD, com formatação pronta para WhatsApp.

## 3. Regras obrigatórias de trabalho

1. Responder em português, com instruções diretas e organizadas.
2. Planejar antes de implementar quando houver decisões pendentes.
3. Fazer uma alteração por vez.
4. Inspecionar o conteúdo real antes de modificar arquivos.
5. Criar backup antes de alterações em arquivos existentes.
6. Usar comandos exatos para Windows PowerShell.
7. Preferir substituições pontuais a sobrescritas completas.
8. Preservar todas as alterações locais, inclusive as que não pertencem à tarefa atual.
9. Nunca usar `git reset`, `git clean`, `git checkout` ou `git restore` para descartar alterações.
10. Nunca usar `git add .` ou incluir arquivos sem revisar seu escopo.
11. Não afirmar que testes, build ou lint passaram sem saída comprovando.
12. Não publicar, fazer deploy ou alterar infraestrutura sem autorização.
13. Atualizar este documento ao concluir cada etapa.
14. Fazer commit e push das etapas concluídas, somente com arquivos revisados e intencionalmente selecionados.

## 4. Decisões vigentes importantes

- Não existe conceito de versão finalizada.
- Não existem status, indicadores ou proteções especiais associados à finalização.
- Todas as versões devem ter o mesmo comportamento.
- A regra antiga de versões finalizadas imutáveis/protegidas está revogada.
- O projeto deve preservar funcionamento local-first/offline.
- Backups e alterações locais não relacionados à etapa atual devem ser preservados.

Consultar `docs/DECISOES.md`, `docs/ARQUITETURA-TECNICA.md` e `docs/ESPECIFICACAO-FUNCIONAL.md` para decisões e especificações completas.

## 5. Estado atual — 04/11/2026

### Etapa em andamento

Desacoplamento de `src/formatter/whatsappFormatter.ts` dos modelos oficiais.

Objetivo: permitir que o formatador receba diretamente um objeto genérico com `id`, `name` e `blocks`, sem importar tipos ou instâncias de `officialTemplates`.

### Alterações realizadas

**`src/formatter/whatsappFormatter.ts`**
- Removidos imports de `TemplateId` e `officialTemplates`.
- Criados os tipos `FormatterBlock` e `FormatterTemplate`.
- `FormatScheduleOptions` recebe `template: FormatterTemplate`.
- Identificação de sábado/domingo baseada em `template.id`.
- Outros modelos usam `template.name` no cabeçalho.
- Regra musical específica de domingo usa `isSunday`.

**`src/App.tsx`**
- Chamada do formatador alterada para passar `template` diretamente.
- O arquivo possui outras alterações locais na mesma região, incluindo mudanças relacionadas a `free-text` e autosave. Não atribuir todas ao desacoplamento sem revisão.

**`tests/formatter/whatsappFormatter.test.ts`**
- Adicionado import de `officialTemplates`.
- 15 ocorrências de `templateId` substituídas pelos objetos oficiais correspondentes.

### Backups criados nesta etapa

- `src/formatter/whatsappFormatter.ts.backup-formatador-20261104-141754`
- `src/App.tsx.backup-formatador-20261104-141939`
- `tests/formatter/whatsappFormatter.test.ts.backup-formatador-20261104-142049`

Existem também backups anteriores com outros nomes. Não apagar.

### Validação comprovada

Última execução apresentada pelo usuário:

- `npm test`: 99 testes passaram, 0 falharam.
- `npm run build`: concluído com sucesso.
- `npm run lint`: concluído sem erros reportados.

`git diff --check`: sem erros de whitespace reportados. Git exibiu avisos de conversão LF/CRLF.

## 6. Estado do Git na última inspeção

Branch: `feature/backup-criptografado`

Último commit:
`3d0d04f feat: remover finalização de versões e atualizar documentação`

Arquivos versionados modificados:
- `src/App.tsx`
- `src/formatter/whatsappFormatter.ts`
- `src/storage/database.ts`
- `src/storage/useDraftAutosave.ts`
- `tests/formatter/whatsappFormatter.test.ts`
- `tests/storage/database.test.ts`

Há numerosos arquivos de backup não rastreados, além de `LEIA-ME.txt` e assets. Preservar todos.

Não presumir que as alterações de `database.ts`, `useDraftAutosave.ts` e `tests/storage/database.test.ts` pertencem à etapa atual.

## 7. Próximas ações

1. Revisar o diff completo de `src/App.tsx` para separar as mudanças do formatador das demais alterações.
2. Verificar se o desacoplamento está completo e se há necessidade de teste específico para um modelo genérico/customizado.
3. Revisar os três arquivos envolvidos e confirmar o escopo.
4. Atualizar a documentação permanente, quando necessário.
5. Atualizar este arquivo com os resultados reais.
6. Fazer commit e push somente dos arquivos aprovados para a etapa.
7. Só então iniciar outro desacoplamento.

## 8. Limites de escopo

Não generalizar ainda outros módulos, como:
- `src/storage/database.ts`
- `src/storage/useDraftAutosave.ts`
- `src/SchedulesPage.tsx`
- módulos de histórico e armazenamento.

Não modificar esses arquivos sem uma etapa específica aprovada.

## 9. Protocolo para novos chats

Ao iniciar uma conversa nova:

1. Abrir um chat diretamente pela barra lateral.
2. Informar o repositório e solicitar a leitura de `CONTEXTO-IA.md`.
3. Consultar os arquivos de documentação indicados quando necessário.
4. Conferir `git status` antes de qualquer alteração.
5. Continuar da seção "Próximas ações".
6. Não reconstruir o histórico inteiro se o estado atual estiver documentado.