# Arquitetura Técnica — Gerador de Cronogramas para Sonoplastia

- **Estado:** implementação inicial em andamento.
- **Especificação funcional de referência:** v1.20, aprovada.
- **Stack implementada:** React, Vite e TypeScript.
- **Branch de trabalho:** `feature/backup-criptografado`.
- **Data desta revisão documental:** 2026-11-02.
- **Direção visual:** clean e funcional, com azul como cor principal e densidade equilibrada.
- **Hospedagem pretendida:** Cloudflare Pages; não configurada nem publicada.

Este documento distingue a implementação existente das decisões arquiteturais e funcionalidades ainda planejadas. A especificação funcional aprovada e o histórico em `docs/DECISOES.md` continuam sendo as referências para requisitos e decisões.

## 1. Estado real da implementação

### 1.1 Implementado na base local

- Aplicação React + Vite + TypeScript com navegação para início, criação, modelos, cronogramas e configurações.
- Modelos oficiais de sábado e domingo e formatação de texto para WhatsApp, com testes automatizados.
- Validação local de URLs HTTP(S) nos campos previstos.
- Camada IndexedDB com operações para cronogramas, versões, rascunhos editáveis, modelos personalizados e lixeira; as funções de armazenamento possuem testes automatizados.
- Salvamento de rascunho separado do histórico de versões.
- Esquema/validador de backup e módulo criptográfico isolado com testes unitários.
- A suíte atual contém 99 testes definidos. Em 2026-11-02, a execução local relatada aprovou os 99 testes, além de build e lint.

### 1.2 Corrigido e validado manualmente em 2026-10-28

- Sábado e domingo permanecem como cronogramas independentes, mesmo na mesma data.
- Alterar a data e salvar uma nova versão cria outro cronograma independente.
- Sair da criação e iniciar outro cronograma com o mesmo modelo e a mesma data cria um registro independente.
- O autosave não cria versões históricas.

Esses testes confirmam somente os cenários descritos, não toda a experiência de histórico, edição, limites ou lixeira.

### 1.3 Pendências de implementação ou validação

- Confirmar na interface os limites de 10 cronogramas ativos e 10 versões ativas por cronograma, com avisos personalizados e comportamento seguro na restauração.
- Editar uma versão histórica específica por meio de novo rascunho, sem alterar a versão de origem.
- Completar exclusão e restauração de qualquer versão, sem distinção de estado ou proteção por finalização.
- Criar diálogos personalizados acessíveis para limites, conflitos, exclusão e restauração.
- Investigar e corrigir os caracteres corrompidos na interface e adicionar verificação de regressão.
- Concluir integração de exportação/importação, prévia, resolução de conflitos e aplicação atômica de backups.
- Validar PWA/offline, acessibilidade, responsividade e compatibilidade.
- Não considerar a criptografia isolada como validação de segurança do fluxo completo de backup.

## 2. Stack e ferramentas

| Camada                  | Implementação ou decisão                                                 |
| ----------------------- | ------------------------------------------------------------------------ |
| Interface               | React                                                                    |
| Linguagem               | TypeScript                                                               |
| Desenvolvimento e build | Vite                                                                     |
| Estilização             | CSS em `src/App.css` e `src/index.css`                                   |
| Modelos oficiais        | `src/templates/officialTemplates.ts`                                     |
| Formatação              | `src/formatter/whatsappFormatter.ts`                                     |
| Validação de links      | `src/validation/videoUrl.ts`                                             |
| Criptografia            | `src/backup/crypto.ts`, com Web Crypto API                               |
| Testes                  | Test runner nativo do Node.js, via `node:test`                           |
| Persistência            | IndexedDB em `src/storage/database.ts`, versão 3; autosave em `src/storage/useDraftAutosave.ts` |
| Backup                  | Schema 2 em `src/backup/backupSchema.ts`; schema 1 legado aceito pelo validador |
| PWA/offline             | Planejado; ainda não validado                                            |

O projeto contém `package.json`, `package-lock.json`, configurações TypeScript, `vite.config.ts` e `eslint.config.js`. A instalação efetiva das dependências e os resultados de validação devem ser confirmados por execução local.

Não introduzir bibliotecas ou camadas arquiteturais antecipadamente sem necessidade demonstrada.

## 3. Estrutura atual do código

```text
src/
├── App.tsx
├── App.css
├── SchedulesPage.tsx
├── TrashPage.tsx
├── index.css
├── main.tsx
├── backup/
│   ├── crypto.ts
│   ├── backupSchema.ts
│   └── backupValidator.ts
├── formatter/
│   └── whatsappFormatter.ts
├── templates/
│   └── officialTemplates.ts
├── storage/
│   ├── database.ts
│   └── useDraftAutosave.ts
└── validation/
    └── videoUrl.ts

tests/
├── backup/
│   ├── crypto.test.ts
│   └── backupValidator.test.ts
├── formatter/
│   └── whatsappFormatter.test.ts
├── storage/
│   └── database.test.ts
├── templates/
│   └── officialTemplates.test.ts
└── validation/
    └── videoUrl.test.ts
```

Esta é a estrutura observada durante a revisão, não uma estrutura definitiva. Os módulos de persistência, domínio, importação e componentes reutilizáveis devem ser criados conforme as etapas aprovadas da implementação.

`src/App.tsx` ainda concentra grande parte da interface. A extração gradual de componentes e funcionalidades pode reduzir o acoplamento, desde que preserve o comportamento validado.

## 4. Interface e fluxo atual

### 4.1 Navegação

A interface contém cinco áreas: início, criação de cronograma, modelos, cronogramas e configurações/backup.

A navegação é controlada pelo estado React. O histórico e as configurações ainda são áreas de apresentação, não um sistema persistente de gerenciamento de dados.

### 4.2 Editor e prévia

O fluxo implementado permite:

1. Selecionar o modelo oficial de sábado ou domingo.
2. Informar a data.
3. Editar os campos disponíveis.
4. Adicionar ou remover itens repetíveis dentro dos limites definidos pela interface.
5. Omitir determinados blocos da cópia, quando permitido.
6. Visualizar o texto formatado.
7. Copiar a prévia para a área de transferência.

O conteúdo editável possui autosave persistente de rascunho por meio de `src/storage/useDraftAutosave.ts`, separado do histórico de versões. O autosave não cria versões históricas. A criação de uma nova versão é uma ação explícita do usuário. O estado de salvamento deve refletir a confirmação efetiva da gravação no IndexedDB.

### 4.3 Validação de links

`src/validation/videoUrl.ts` verifica localmente se o valor corresponde a uma URL absoluta com protocolo HTTP ou HTTPS e hostname.

A validação não consulta o destino, não comprova que o vídeo existe e não verifica sua disponibilidade. Ela não faz requisições externas.

Os avisos dos campos de vídeo não bloqueiam a edição nem a geração da prévia. Portanto, a interface ainda não garante que todos os links estejam preenchidos e válidos antes do compartilhamento.

## 5. Arquitetura pretendida

A evolução deve seguir a sequência funcional aprovada, sem antecipar toda a arquitetura:

1. Consolidar modelos oficiais, regras de campos e formatação.
2. Evoluir editores, modelos personalizados e conversão revisável.
3. Implementar persistência, histórico, versões e lixeira.
4. Integrar exportação, importação, validação e criptografia de backups.
5. Implementar e validar PWA, offline, acessibilidade, responsividade e regressões.

### 5.1 Persistência local

O IndexedDB está implementado em `src/storage/database.ts`, atualmente na versão 3 do banco. A camada oferece operações para cronogramas, versões, rascunhos editáveis e lixeira.

O autosave é implementado separadamente em `src/storage/useDraftAutosave.ts`. Ele persiste o rascunho editável sem criar uma versão histórica. A criação de versões históricas permanece uma ação explícita.

A migração da versão 2 para a versão 3 remove o índice e os campos legados de finalização (`status` e `finalizedAt`), preservando os demais dados. Não existe estado de finalização no modelo atual.

A implementação deve continuar sendo avaliada quanto a falhas de gravação, integridade referencial, recuperação, migrações e limites de armazenamento do navegador.

### 5.2 Separação de responsabilidades

A separação pode evoluir gradualmente para módulos de domínio, persistência, funcionalidades e componentes compartilhados. Os diretórios e contratos definitivos devem ser estabelecidos conforme as necessidades reais do código.

Regras de negócio, validações e formatação devem permanecer testáveis sem depender da interface quando isso for viável.

## 6. Backup criptografado

### 6.1 Implementação existente

O módulo `src/backup/crypto.ts` contém uma implementação criptográfica isolada que utiliza a Web Crypto API:

- AES-GCM com chave de 256 bits.
- IV aleatório de 12 bytes.
- Tag de autenticação de 128 bits.
- PBKDF2 com HMAC-SHA-256 e 600.000 iterações.
- Salt aleatório de 16 bytes.
- Senha entre 12 e 1.024 caracteres.
- Limite de 16 MiB para o payload em claro.
- Limite de 24 MiB para o envelope.
- Envelope versionado, com validação estrita dos campos, parâmetros e tamanhos suportados.

Os parâmetros implementados não devem ser tratados como garantia de segurança ou compatibilidade universal. O benchmark em dispositivos modestos e a revisão de segurança permanecem pendentes.

### 6.2 Limites da implementação

O módulo não está conectado à interface de configurações, a um fluxo de exportação/importação ou a um banco local.

A descriptografia produz dados que ainda precisam passar pela validação do esquema da aplicação. A validação do envelope criptográfico, por si só, não torna o payload válido para importação.

Antes de liberar o recurso, será necessário implementar e testar:

- Validação integral do esquema e das invariantes dos registros.
- Prévia dos dados a importar e resolução explícita de conflitos.
- Garantia de que falhas não alterem dados existentes.
- Tratamento seguro de senha incorreta, arquivos adulterados e dados inválidos.
- Privacidade de senha, chave derivada e conteúdo dos cronogramas.
- Compatibilidade entre navegadores e dispositivos suportados.
- Desempenho, acessibilidade e regressões.

Não considerar o backup criptografado pronto para uso em produção até a conclusão das verificações e da revisão técnica. A existência de testes unitários não substitui testes integrados nem uma auditoria de segurança.

## 7. Estratégia de testes e validação

O script de testes configurado utiliza os seguintes arquivos:

| Suíte                                       | Testes definidos |
| ------------------------------------------- | ---------------: |
| `tests/backup/crypto.test.ts`               |               14 |
| `tests/backup/backupValidator.test.ts`      |               30 |
| `tests/formatter/whatsappFormatter.test.ts` |               12 |
| `tests/templates/officialTemplates.test.ts` |                9 |
| `tests/validation/videoUrl.test.ts`         |                4 |
| `tests/storage/database.test.ts`            |               30 |
| **Total definido**                          |          **99** |

Em 2026-10-21, foram registrados 38 testes aprovados, build aprovado, lint aprovado e verificação de whitespace aprovada. Em 2026-10-22, a execução relatada aprovou 63 testes, além de build e lint. Esses resultados não validam a matriz funcional completa nem substituem testes de integração ou revisão de segurança.

A tabela acima apresenta a quantidade de testes definidos por arquivo. Na execução local relatada em 2026-11-02, os 99 testes foram aprovados.

A cobertura existente não demonstra que todas as funcionalidades da especificação estejam implementadas. Em especial, permanecem pendentes os testes integrados de persistência, importação, atomicidade, PWA, acessibilidade e compatibilidade.

Comandos de validação local:

```powershell
npm test
npm run build
npm run lint
```

Registrar somente resultados realmente observados. O plano detalhado e o estado dos casos de teste estão em `docs/TESTES.md`.

## 8. Integridade e tratamento de falhas

As futuras operações de gravação devem confirmar sucesso somente depois da conclusão efetiva da persistência.

A importação deve validar e preparar as alterações antes de modificar os dados existentes. Conflitos precisam de resolução explícita; erros em qualquer fase não devem causar perda ou sobrescrita silenciosa.

Rascunhos editáveis, histórico de versões, restauração da lixeira e importação devem ter responsabilidades distintas. Não existe estado de finalização para versões. O banco atual está na versão 3 e a migração v2→v3 remove os campos legados de finalização, preservando os demais dados. O backup atual utiliza schema 2; o validador aceita schema 1 legado, valida seus campos antigos de finalização e os descarta na normalização.

Esses requisitos são critérios arquiteturais para implementação e testes, não garantias já fornecidas pelo código atual.

## 9. Privacidade e segurança

- Priorizar o armazenamento local, conforme a especificação aprovada.
- Não introduzir envio automático de cronogramas, sincronização remota ou APIs de IA no escopo inicial.
- Não incluir senhas, chaves ou segredos no código, nos logs ou em arquivos versionados.
- Não tratar armazenamento local como backup ou como proteção criptográfica.
- Não considerar criptografia isolada suficiente para validar a segurança de uma importação.
- Solicitar autorização antes de integrar serviços externos, transmitir dados, publicar ou alterar a visibilidade do repositório.

A hospedagem estática não fornece backup dos dados locais dos usuários.

## 10. Hospedagem e publicação

Cloudflare Pages permanece como opção pretendida para a futura hospedagem estática. Nenhuma conta foi conectada, nenhum projeto foi configurado e nenhuma publicação foi autorizada nesta etapa.

Antes de qualquer implantação, será necessário revisar os limites atuais do serviço, a compatibilidade do projeto, as configurações de build e as implicações de privacidade. A autorização para registrar uma preferência de hospedagem não autoriza a integração ou publicação.

## 11. Referências do projeto

- Especificação funcional aprovada: `docs/ESPECIFICACAO-FUNCIONAL.md`.
- Histórico de decisões: `docs/DECISOES.md`.
- Plano e resultados de testes: `docs/TESTES.md`.
- Estado geral e comandos de desenvolvimento: `README.md`.

As decisões históricas devem ser preservadas. Mudanças de arquitetura que afetem requisitos, segurança, dados ou infraestrutura devem ser registradas em `docs/DECISOES.md`, com os motivos e impactos correspondentes.

## 12. Critérios para avançar

Antes de considerar uma etapa concluída:

1. Conferir o comportamento contra a especificação funcional aprovada.
2. Implementar testes adequados ao escopo da etapa.
3. Executar os testes, o build e o lint aplicáveis.
4. Revisar o diff e preservar cópias de segurança necessárias.
5. Atualizar a documentação com o estado efetivamente verificado.
6. Obter aprovação antes de commits, mudanças de infraestrutura, transmissão de dados ou publicação, quando aplicável.

**Estado final desta revisão:** documentação alinhada à estrutura de código observada; funcionalidades ainda planejadas continuam explicitamente identificadas como pendentes.
