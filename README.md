<div align="center">
  <img src="public/cronossom-logo.svg" alt="Símbolo oficial do Cronossom" width="100" />
  <h1>CRONOSSOM</h1>
  <p><strong>SONOPLASTIA</strong></p>
  <p><em>O tempo encontra o som.</em></p>
  <p>Crie, organize e revise os cronogramas de sonoplastia da sua igreja em um único espaço de trabalho.</p>
  <p><strong>React · TypeScript · Vite · IndexedDB</strong></p>
</div>

---

## Sobre

O Cronossom é uma aplicação web para preparar programações de sonoplastia, acompanhar alterações e transformar cronogramas em texto formatado para copiar ao WhatsApp. A experiência combina uma interface responsiva com armazenamento local e recursos de recuperação.

> **Estado (30/11/2026):** candidato 1.0.0 homologado no escopo anterior, com CI #14/#15 aprovada na base `0a5fcc8`. PRE-12D encerrada com ressalvas aceitas. Hospedagem prioritária: Deploybase Free; endereço pretendido `https://cronossom.on.deploybase.dev/`, disponível no formulário, não reservado nem publicado. Adaptação PRE-12E em revisão; validação dirigida, fechamento jurídico e de privacidade, integração, tag `v1.0.0`, release, deploy e homologação pública pendentes.

## O que você pode fazer

| Área | Recursos |
| --- | --- |
| **Criar** | Editor visual ou texto livre, modelos oficiais e conversão revisável. |
| **Modelos** | Estruturas de sábado e domingo protegidas; criação, edição e duplicação de modelos personalizados. |
| **Cronogramas** | Consulta, filtros, duplicação e histórico de versões. |
| **Lixeira** | Restauração de cronogramas e versões, exclusão definitiva com confirmação. |
| **Configurações** | Exportação e importação de backups JSON, análise de conflitos e backups criptografados por senha. |
| **Experiência** | Temas claro, escuro e automático; layout adaptável e preferência de movimento reduzido. |

## Interface

<div align="center">
  <img src="tests/e2e/visual-regression-d5.spec.ts-snapshots/d5-v11-reduced-home-1440x900-win32.png" alt="Página inicial do Cronossom em desktop, no modo de movimento reduzido" width="76%" />
  <img src="tests/e2e/visual-regression-d5.spec.ts-snapshots/d5-v11-reduced-home-390x844-win32.png" alt="Página inicial do Cronossom em celular" width="21%" />
</div>

*Capturas da V11 em contexto de teste, com tema claro e movimento reduzido. Aceite visual e rebaseline PRE-05E concluídos; comparação final D5 18/18 aprovada na PRE-07A, sem atualizar snapshots.*

## Dados, privacidade e backups

Os cronogramas, modelos, versões e rascunhos são armazenados no IndexedDB do navegador (banco v6). A versão inicial não depende de login ou sincronização automática com um servidor. O envio ao WhatsApp é manual, por meio da cópia do texto.

- Dados locais podem ser perdidos ao limpar o armazenamento do site, trocar de navegador ou perder o dispositivo. Exporte backups regularmente.
- A importação valida a estrutura, identifica conflitos e exige confirmação antes de aplicar alterações. O schema de backup atual é 5; os formatos anteriores aceitos são tratados conforme o validador.
- A exportação criptografada protege o conteúdo com senha; guarde a senha em local seguro. Não existe promessa de recuperação de senha perdida.
- O produto é um site convencional nesta versão. Não há garantia de funcionamento offline nem instalação como PWA.

## Desenvolvimento

Requisitos: Node.js 24, npm e Git. Use as versões travadas no lockfile. Na raiz do repositório:

```bash
npm ci
npm run dev
```

Abra o endereço mostrado pelo Vite. Para um build de produção local:

```bash
npm run build
npm run preview
```

## Qualidade e testes

Checkpoint de 29/11/2026: 258/258 Node; 219/224 E2E na PRE-07A e 5/5 retestes PRE-07B sem alterações; 18/18 D5; build, lint e auditorias npm aprovados. A CI seletiva da feature e da main passou. Acessibilidade não certificada e cold-start DEV com ressalva. Consulte o registro de pré-lançamento para os gates jurídicos e de produção.

```bash
npm run lint
npm test
npx playwright install chromium firefox webkit
npm run test:e2e
```

Os testes Playwright usam contextos descartáveis, dados fictícios e o servidor local configurado em `127.0.0.1:5196`. O comando `npm run validate` reúne build, unitários, lint e E2E. As referências visuais D5 são específicas do ambiente de captura; não atualize snapshots automaticamente para contornar uma falha. A suíte de CI atual executa build, testes Node, lint e casos Chromium selecionados. Consulte o registro de testes para a cobertura e resultados efetivamente comprovados.

## Estrutura do repositório

```text
public/              Assets da identidade e ícones
src/                 Aplicação React e estilos
  backup/            Validação, exportação, importação e criptografia
  conversion/        Conversão de cronogramas
  experience/        Experiência visual e navegação
  formatter/         Formatação para WhatsApp
  storage/           Persistência e autosave
  templates/         Modelos e snapshots
  theme/             Temas e preferências
  validation/        Validações de domínio
tests/               Testes Node e Playwright
docs/                Especificação, decisões, arquitetura e qualidade
```

## Documentação

- [Especificação funcional](docs/ESPECIFICACAO-FUNCIONAL.md)
- [Arquitetura técnica](docs/ARQUITETURA-TECNICA.md)
- [Registro de decisões](docs/DECISOES.md)
- [Plano e registro de testes](docs/TESTES.md)

- [Registro de pré-lançamento](docs/PRE-LANCAMENTO.md)
- [Histórico do README anterior](docs/historico/README-ATE-2026-11-28.md)

## Créditos

**Idealização, autoria, desenvolvimento e design:** Yan William Veloso da Costa (Amarath Pampadash).

## Versões e manutenção

As versões oficiais seguirão `MAJOR.MINOR.PATCH`, com tags anotadas `vMAJOR.MINOR.PATCH` na `main` e registro de release no GitHub. Mudanças futuras devem partir de uma versão oficial identificável, manter a compatibilidade dos dados quando aplicável e passar pelas validações pertinentes.

---

<div align="center"><strong>CRONOSSOM · SONOPLASTIA</strong><br />Do planejamento à execução.</div>
