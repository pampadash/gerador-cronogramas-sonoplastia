# Gerador de Cronogramas para Sonoplastia

Aplicação web para criar, editar, revisar e gerar cronogramas de sonoplastia em texto pronto para copiar ao WhatsApp.

## Estado do projeto

- **Especificação funcional:** versão 1.20.
- **Repositório:** privado — `pampadash/gerador-cronogramas-sonoplastia`.
- **Branch de trabalho:** `feature/backup-criptografado`.
- **Stack:** React, Vite e TypeScript.
- **Modelos oficiais e formatação para WhatsApp:** implementados e cobertos por testes automatizados.
- **Persistência local:** camada IndexedDB para cronogramas, versões, rascunhos, modelos e lixeira com testes automatizados.
- **Cobertura automatizada atual:** 99 testes definidos em seis arquivos de teste. **Última execução:** em 2026-11-02, 99 testes aprovados, build aprovado e lint aprovado.
- **Teste manual recente:** separação de cronogramas por modelo, data e nova sessão, além de autosave sem criação de versões históricas, aprovada nos cenários descritos em `docs/TESTES.md`.
- **Pendências importantes:** concluir a integração e a validação dos fluxos da especificação, incluindo limites, diálogos, edição de versões, restauração e conflitos.
- **Backup criptografado:** módulo criptográfico inicial implementado; integração completa e validação de segurança continuam pendentes.
- **Hospedagem pretendida:** Cloudflare Pages, ainda sem integração ou publicação autorizada.

Build, lint e testes aprovados não significam que todas as funcionalidades da especificação estejam concluídas nem que o backup criptografado esteja validado para uso em produção.

## Documentação

- [Especificação funcional v1.20](docs/ESPECIFICACAO-FUNCIONAL.md)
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

A aplicação já possui uma base React/Vite/TypeScript, modelos oficiais, formatação de texto, uma interface inicial e validação local de links de vídeo. Os testes automatizados existentes cobrem módulos específicos, mas não substituem testes completos de integração, acessibilidade, persistência e compatibilidade.

A implementação deve continuar em etapas pequenas, seguindo a ordem definida na especificação e preservando o trabalho local. Antes de preparar um commit, revisar os arquivos alterados, o diff e os resultados de validação.

Backups locais e arquivos temporários de revisão não devem ser incluídos nos commits.
