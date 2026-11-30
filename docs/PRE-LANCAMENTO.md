# CRONOSSOM — Registro de pré-lançamento

## Checkpoint vigente — PRE-12E (30/11/2026)

**Responsável e autor do projeto:** Yan William Veloso da Costa (Amarath Pampadash).

- Base anterior homologada: `0a5fcc8f95b8e21d64d4fa3d0ad1c682b88c76c1`, main e feature sincronizadas, CI [#14](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/46337528709) e [#15](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/46338180950) aprovadas. A CI é seletiva; resultados anteriores não homologam automaticamente a adaptação de hospedagem.
- PRE-12D: revisão humana relatada 16/16 favorável, teclado favorável com confirmação complementar da visibilidade responsiva e semântica de Rolagem suave. Contraste não integralmente medido e cold-start DEV aceitos como ressalvas; manter verificações em produção e corrigir violações efetivamente identificadas. Não há certificação WCAG. Sete diretrizes de suporte e privacidade aprovadas.
- PRE-11C / PRE-12E: Deploybase Free priorizada em substituição à preferência anterior por Cloudflare Pages (DEC-031), condicionada às verificações jurídicas, financeiras e técnicas. Formulário mostrou Free (0/1), repo privado, main, raiz, Vite 8, npm, `npm run build`, `dist` e slug disponível `https://cronossom.on.deploybase.dev/`. Disponibilidade não equivale a reserva ou deploy. Cadastro via GitHub; acesso efetivo da instalação deve se restringir ao repositório selecionado. Não clicar Deploy nesta fase: o primeiro build publica e pushes posteriores na main podem publicar automaticamente.
- PRE-12E adapta apenas sete arquivos públicos/entrada e sete documentos de referência; preserva versão 1.0.0, especificação funcional v1.24, implementação, dependências, dados, identidade visual e `_headers`. PRE-12F deve validar alterações; PRE-12G exige autorização de Git, seguida de CI e integração protegida. PRE-13/14 (tag, release, deploy) permanecem separados e não autorizados. PRE-15 inclui verificações reais de HTTPS, 404, cabeçalhos, cookies/rede, acessibilidade, armazenamento e backup. Parecer técnico anterior favorável com ressalvas; publicação condicionada ao fechamento jurídico e operacional. Não confundir adaptação com aceite de publicação.

O checkpoint de 29/11 e as referências históricas abaixo são preservados como evidências de fases anteriores; este checkpoint prevalece para a hospedagem pretendida e o estado vigente. Nenhuma migração de dados é executada: o armazenamento do navegador é segregado por origem.

**Gate jurídico e de configuração:** DPA da Deploybase (17/10/2026) inclui Free e é aceito com a criação da conta/equipe; preços consultados em 30/11 indicam €0, 100 GB e 200 min de build por mês, sem excedentes cobrados. A entrega HTTP padrão no EEE em condições normais, logs CDN por três dias na Alemanha, logs de servidor por sete dias, DNS global e cópias de arquivos públicos na Alemanha, Nova York, Singapura e São Paulo devem ser distinguidos. Adequação UE/EEE (Res. ANPD 32/2026, art. 33 I LGPD) só para fluxos abrangidos; analisar demais fluxos e divulgação de créditos/contatos, papéis, finalidade, minimização, direitos e deveres de guarda aplicáveis. Não presumir conformidade integral. Verificar ausência de método de pagamento e escopo do GitHub App, desativação de analytics antes do primeiro acesso público, ausência de recursos adicionais, política de privacidade coerente e endereço real. Caso o wizard não permita desativar analytics antes de publicar, avaliar configuração pré-publicação ou fluxo de projeto vazio, sem ultrapassar o limite de um site. A decisão pública continua pendente.

Fontes consultadas em 30/11/2026: https://deploybase.eu/pricing ; https://deploybase.eu/dpa ; https://deploybase.eu/privacy ; https://docs.deploybase.eu/concepts/edge-delivery/ ; https://docs.deploybase.eu/guides/site-analytics/ ; https://bibliotecadigital.mj.gov.br/bitstream/1/16638/1/RES_ANPD_2026_32.html .

## Checkpoint histórico — PRE-12 (29/11/2026)

**Responsável e autor do projeto:** Yan William Veloso da Costa (Amarath Pampadash).

- Candidato 1.0.0, base homologada `a39bb0335cfeb963726528c807fe9f41c9cd71c7`; integração fast-forward concluída, preservando 68 commits e a branch de trabalho. CI [feature #12](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/46326243975) e [main #13](https://github.com/pampadash/gerador-cronogramas-sonoplastia/actions/runs/46328020334) aprovadas (build, Node, ESLint e 9 E2E Chromium seletivos em cada execução).
- PRE-07A: 258/258 Node, 219/224 E2E, cinco timeouts; PRE-07B: os cinco retestes passaram sem alteração do candidato. Cobertura consolidada de 482 casos aprovados (258 Node + 224 E2E em duas execuções), não uma única rodada sem falhas. D5 18/18, sem atualização de snapshots na regressão final. Build, lint e auditorias npm completa e de produção aprovados nas execuções registradas.
- PRE-08 REV2: duas correções de whitespace antes dos commits; build preservou os 41 hashes do dist homologado. Aceite visual V11 Royal e rebaseline protegido PRE-05E já concluídos.
- Acessibilidade: inconclusivos axe permanecem para revisão/decisão explícita; nenhuma certificação WCAG. Cold-start DEV: ressalva registrada, causa não comprovada; não equivale a falha em produção.
- PRE-11: DPA geral aplicável ao self-service, mecanismo brasileiro de transferência internacional e retenção interna do Pages Free ainda não esclarecidos; consulta à equipe de privacidade enviada conforme relato do responsável. Práticas operacionais de suporte/conservação e aceite de riscos residuais aguardam confirmação. Nenhuma declaração de conformidade LGPD.
- PRE-12: consolidação documental autorizada; tag, release, deploy e homologação em produção continuam pendentes. Cloudflare Pages Free, `cronossom.pages.dev` pretendido, ainda sem comprovação de reserva ou disponibilidade. Não clicar Save and Deploy antes dos gates e autorização específica.

### Roteiro restante

1. PRE-11: esclarecer tratamento internacional e retenção, confirmar práticas de suporte e conservação; obter avaliação jurídica competente se necessário.
2. PRE-12: revisar atualização documental, autorizar separadamente commit/push e confirmar CI; decisão expressa quanto a riscos residuais e parecer final.
3. PRE-13: verificar refs/tags/releases e criar tag anotada `v1.0.0` somente no SHA final aprovado; release privada conforme visibilidade do repositório.
4. PRE-14: deploy autorizado do SHA oficial na Cloudflare Pages Free, main, Node 24, `npm run build`, `dist`, sem Analytics/Zaraz/Functions ou serviços pagos.
5. PRE-15: verificar hostname, HTTPS, status 200/404, canonical/sitemap/robots/OG/X/favicon, cabeçalhos/CSP reais, cookies/rede, console, páginas legais, edição, persistência e backups com dados fictícios; responsividade, temas, teclado e smoke em navegadores previstos.
6. PRE-16: registrar URL, SHA, tag, deployment, resultados e aceite de produção; em caso de falha crítica suspender divulgação e avaliar retirada/correção. Não presumir rollback para uma versão anterior no primeiro deploy.

Créditos das notas de release: idealização, autoria, desenvolvimento e design — Yan William Veloso da Costa (Amarath Pampadash). Canal Stable proposto, condicionado ao parecer final.

Os registros abaixo permanecem como histórico dos respectivos checkpoints; em caso de divergência temporal, consultar este resumo vigente e o registro de pré-lançamento. Nenhum resultado histórico foi reclassificado como nova execução.

---

**Checkpoint de 28/11/2026.** Este documento complementa os registros históricos existentes. Não substitui a especificação funcional v1.24, DEC-049, arquitetura, decisões nem o plano de testes. O README histórico foi preservado integralmente em [historico/README-ATE-2026-11-28.md](historico/README-ATE-2026-11-28.md).

## Escopo e decisões

- Site convencional, sem promessa de instalação PWA ou operação offline; IndexedDB v6, schema de backup 5.
- Direção artística V11 e homologação visual complementar aceitas pelo responsável. Experiências anteriores preservadas enquanto referenciadas pela aplicação ou por testes.
- Aprovação explícita de 18 referências D5 (Chromium Windows, tema claro, movimento reduzido), remoção dos 420 caminhos inventariados após backup externo verificado, favicon SVG oficial transparente, README e melhorias de organização/CI. A comparação D5 efetiva permanece pendente até a execução no candidato final.
- SemVer e tags anotadas `vMAJOR.MINOR.PATCH` no commit oficial da `main`; proposta `v1.0.0` depende do histórico remoto. GitHub Release e deploy somente após homologação. Cloudflare Pages é a hospedagem pretendida conforme documentação anterior; configuração/publicação ainda não efetuadas.

## Evidências acumuladas (não equivalem a regressão global)

| Frente | Última evidência disponível |
| --- | --- |
| Node | 258/258 em rodada anterior |
| Persistência | 39 casos com evidências acumuladas; E2E-034/036 intermitência não reproduzida na revalidação |
| Backup | 12/12 em rodada anterior |
| V11 | 35/35 após correção do foco dos cartões, antes da última intervenção semântica |
| D3A | 27/27, 12 contrastes de cartões resolvidos por reteste após revelação; 455 ocorrências inconclusivas |
| D4 | 8/8 em rodada anterior |
| D1 | 18/18 |
| D2 | 36 casos aprovados em execuções acumuladas |
| D5 fontes/scroll | 12/12 |
| D5 snapshots | 18 candidatas estáveis, aprovadas pelo responsável; comparação final pendente |

Os testes de movimento completo continuam independentes das referências estáticas de movimento reduzido. Nenhum snapshot deve ser atualizado automaticamente na regressão final.

## Acessibilidade: revisão humana pendente

A auditoria automatizada não certifica conformidade WCAG. As 455 ocorrências inconclusivas (449 contraste, 6 nome acessível) foram agrupadas por seletor e regra em `ACESSIBILIDADE-REVISAO.csv`, sem as classificar como aprovadas. Verificar texto, botões, status e diálogos sobre superfícies translúcidas nos temas claro/escuro, durante interação normal e foco de teclado; conferir nome e estado do toggle Rolagem suave no leitor de tela. Registrar contraste medido, contexto e decisão quando houver evidência. Revisão geral visual anterior não substitui medição. Violações reais bloqueiam o lançamento; inconclusivos exigem decisão explícita sobre risco residual.

## Gates de publicação

1. Aplicação protegida, backup externo íntegro, verificação de hashes e referências aprovadas.
2. Build, ESLint, Node, auditoria de dependências (sem `audit fix` automático), revisão de arquivos e segredos, E2E integral sem retries e sem atualização de snapshots. Comparação D5 no ambiente Windows correspondente.
3. Inicialização a frio com configuração original, revisão humana de acessibilidade, aceite 07.09 e consolidação dos quatro documentos técnicos e CONTEXTO-IA com resultados reais.
4. Conferir refs/tags remotas, revisar diff, versão e lockfile, staging explícito, commit/push/CI, merge sem conflitos ou resolução revisada; validar main antes da tag anotada e GitHub Release.
5. Deploy do commit oficial, smoke com dados fictícios, HTTPS e validação de favicon, responsividade, armazenamento e backup; registrar URL/tag/commit/CI e rollback. Encerrar somente após aceite de produção.

**Estado:** candidato em homologação; não declarar lançamento ou CI global aprovados. A CI Linux executa os casos Chromium selecionados de fontes/scroll, não os snapshots Windows.


## Atualização de homologação — 29/11/2026 (PRE-01 a PRE-04)

A situação descrita nesta seção é posterior às pendências históricas acima. PRE-01D: lockfile atualizado e aplicado, 258/258 unitários, build e lint aprovados, auditorias npm completa e produção sem vulnerabilidades reportadas; seis sondagens de rolagem Chromium/Firefox/WebKit aprovadas em candidato isolado. PRE-02A: robots permissivo, llms.txt, metadados textuais, JSON-LD, 404 e cabeçalhos iniciais aplicados. PRE-03: documentos legais e rodapé integrados, 67/67 sondagens funcionais; 16 ocorrências axe corrigidas e retestadas sem violações nos 16 cenários. PRE-03D: 24 capturas, quatro sondagens nativas de teclado aprovadas, 560/570 alvos localizados, dez não localizados na Lixeira clara desktop. Os 570 inconclusivos históricos da matriz mista não equivalem a aprovação. A entrada de painéis/mensagens sem redução de opacidade e a cobertura de movimento reduzido são a correção candidata PRE-04; imagem OG local candidata de 1200 × 630, não publicada.

Ainda pendentes: confirmar domínio, canonical, sitemap, URLs OG/X absolutas, vigência e condições reais de privacidade/hospedagem, necessidade de consentimento e cabeçalhos efetivos (CSP em particular); revisar o risco residual de contraste em fundos complexos, modais, foco e estados não coletados; executar regressão global sem atualizar snapshots e obter aceite visual simplificado. Nenhum dado real nos testes. Nenhuma versão, commit, push, tag, CI remota ou deploy autorizados por este registro.


## Configuração candidata de lançamento — 29/11/2026

O responsável aprovou versão 1.0.0, tag prevista v1.0.0 e Cloudflare Pages Free, com endereço pretendido https://cronossom.pages.dev. O endereço ainda não foi confirmado/reservado pelo provedor: as URLs de SEO desta configuração são candidatas e só podem ser publicadas após confirmação do hostname real. Build: Node 24, npm run build, diretório dist; branch de produção main. Não iniciar deploy automático antes da autorização. Sem Analytics/Zaraz, Pages Functions ou recursos pagos na configuração proposta.

Aceite visual integral PRE-05D: 24/24 sondagens de rodapé, 24 auditorias axe restritas sem ocorrências. PRE-05E: 18/18 referências geradas e 18/18 comparadas com updateSnapshots none. Preservados OG, favicon, UI e referências aprovadas. PRE-05B e C são retestes dirigidos, não substituem regressão global no candidato final. A auditoria npm anterior zerada, a inicialização DEV a frio e os inconclusivos axe permanecem com escopos e ressalvas registrados.

CSP candidata em _headers: scripts, conexões e fontes locais; estilos inline necessários para animações; sem unsafe-eval, bloqueio de objetos e frames. Verificação local com cabeçalhos aplicados pelo servidor de teste não comprova cabeçalhos Cloudflare reais. Após configuração efetiva da hospedagem, confirmar HTTPS, URL, respostas 200/404, canonical/sitemap/OG, X-Robots-Tag nas páginas públicas, cookies/requisições, segurança HTTP e CSP. Fechar vigência e condições reais dos documentos legais (inclusive metadados, retenção e transferências internacionais) antes da publicação. Não há autorização de commit, push, merge, tag, release ou deploy neste registro.


## PRE-07A — fechamento candidato dos documentos e gate de lançamento (29/11/2026)

O responsável confirmou o formulário Pages com cronossom.pages.dev. Nome indicado, não reserva nem deploy. A versão 1.0.0 e os endereços de SEO permanecem. PRE-06D/E: mitigação WebKit e 404 aprovadas nos respectivos escopos, aceite visual integral; zero violações nas quatro auditorias finais 404, 12 inconclusivos de contraste decorativo.

Textos candidatos: vigência a partir da primeira disponibilização pública da versão, hospedagem escolhida Cloudflare Pages, distinção entre dados locais, metadados de acesso e contato; finalidades e fundamentos condicionados ao tratamento concreto, direitos dos titulares, conservação por necessidade e obrigações legais, cookies técnicos condicionais. Sem banner artificial. Nenhuma alteração estética, de código de aplicação, dependências ou snapshots.

Antes de publicar: responsável deve confirmar práticas de suporte e conservação descritas, verificar condições efetivas da conta e a base aplicável às transferências internacionais (LGPD art. 33, Resolução CD/ANPD 19/2024). A FAQ LGPD da Cloudflare descreve tratamento de metadados nos EUA/Europa por período limitado; DPA geral não comprova, por si só, adoção de mecanismo brasileiro aplicável à conta Free. Não há prazo exato de retenção Pages Free verificado. Referências consultadas 29/11/2026: https://www.cloudflare.com/trust-hub/brazil-lgpd/ ; https://www.cloudflare.com/cloudflare-customer-dpa/ ; https://www.cloudflare.com/privacypolicy/ ; https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/ ; https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados ; https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm . Não equivale a parecer jurídico nem certificação LGPD. Verificar no deploy autorizado HTTPS, hostname, cabeçalhos, status HTTP, recursos e cookies efetivos, sem habilitar Analytics/Zaraz/recursos pagos. Se dados, finalidades ou tecnologias divergirem, ajustar antes de disponibilização pública.

Validação final proposta: build, lint, 258 unitários, auditoria npm completa/produção, 224 E2E Chromium em preview de produção, sem atualizar referências, workers=1/retries=0; sondagem legal dirigida com CSP local. Riscos residuais axe e cold DEV permanecem; resultados antigos não somados como uma única regressão. Nenhuma autorização de commit, push, merge, tag, release ou deploy neste registro.
