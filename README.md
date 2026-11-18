# Gerador de Cronogramas para Sonoplastia

Aplicação web para criar, editar, revisar e gerar cronogramas de sonoplastia em texto pronto para copiar ao WhatsApp.

## Estado do projeto

- **Especificação funcional:** versão 1.22.
- **Repositório:** privado — `pampadash/gerador-cronogramas-sonoplastia`.
- **Branch de trabalho:** `feature/backup-criptografado`.
- **Stack:** React, Vite e TypeScript.
- **Editor e modelos (etapa 03):** modelos oficiais e personalizados, formatação, texto livre, conversão revisável, snapshots históricos e revisão de versões implementados e validados nos cenários registrados.
- **Persistência local:** IndexedDB v6 para cronogramas, versões, rascunhos, modelos e lixeira; schema de backup 4, legados 1/2/3 aceitos no validador.
- **Cobertura automatizada atual:** 206 testes em oito suítes. **Última execução relatada:** 2026-11-17 (024-B), 206 aprovados, build e lint aprovados.
- **Teste manual recente:** MAN-21-A a I, nove cenários aprovados sem observações; etapa 04 com 39 cenários MAN-18 a MAN-21 aprovados; ver `docs/TESTES.md`.
- **Armazenamento e histórico (etapa 04):** validada no escopo, consolidação final 025 autorizada; inclui lixeira seletiva, recuperação independente, limites, Home e regressões. **Próxima etapa:** 05 — planejar e integrar backup, importação e criptografia. PWA, compatibilidade, segurança e desempenho continuam pendentes.
- **Backup criptografado:** módulo criptográfico inicial implementado; integração completa e validação de segurança continuam pendentes.
- **Hospedagem pretendida:** Cloudflare Pages, ainda sem integração ou publicação autorizada.

Build, lint e testes aprovados não significam que todas as funcionalidades da especificação estejam concluídas nem que o backup criptografado esteja validado para uso em produção.

## Documentação

- [Especificação funcional v1.22](docs/ESPECIFICACAO-FUNCIONAL.md)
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

Os comandos devem ser executados após mudanças relevantes. Corrija falhas antes de avançar e registre os resultados efetivamente observados.

## Situação atual e próximos passos

A etapa 03 foi validada no escopo de editores e modelos; novos oficiais utilizam dez anúncios no sábado, separador de hinos com um espaço de cada lado e links musicais sem `Link:`. Snapshots existentes mantêm suas regras. A etapa 04 foi validada no escopo, incluindo exclusão definitiva individual e quatro modalidades de esvaziamento (DEC-046), recuperação independente de rascunhos (DEC-047) e regressões MAN-21; consolidação 025 autorizada. A recuperação depende do armazenamento local e não substitui backup. Os testes existentes não substituem a validação integral de persistência, backup, acessibilidade, desempenho e compatibilidade.

A implementação deve continuar em etapas pequenas, seguindo a ordem definida na especificação e preservando o trabalho local. Antes de preparar um commit, revisar os arquivos alterados, o diff e os resultados de validação.

Backups locais e arquivos temporários de revisão não devem ser incluídos nos commits.
