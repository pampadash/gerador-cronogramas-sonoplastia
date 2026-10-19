# Arquitetura Técnica Inicial — Gerador de Cronogramas para Sonoplastia

- **Estado:** implementação inicial em andamento; o núcleo criptográfico do backup foi criado em branch isolada.
- **Stack base escolhida:** React + Vite + TypeScript.
- **Branch de referência:** `main`.
- **Data:** 2026-10-19
- **Direção visual aprovada:** A — Clean e funcional; azul; densidade equilibrada.
- **Implementação:** núcleo de criptografia do backup implementado de forma isolada; interface, importador, armazenamento e scaffold completo ainda não implementados.

## 1.1 Direção visual

A interface seguirá a direção **Clean e funcional**, com azul como cor principal e densidade equilibrada. Usar hierarquia visual clara, cartões discretos, controles consistentes e layout responsivo. Priorizar a experiência móvel para revisar/copiar o resultado do WhatsApp; em desktop, editor e prévia podem ficar lado a lado; em telas menores, empilhados. Esta orientação não define ainda valores exatos de design tokens nem escolhe Tailwind.

## 1. Objetivo técnico

Preparar um frontend estático, responsivo e local-first para editar e gerar cronogramas, mantendo os dados no navegador. A arquitetura deve suportar a evolução para PWA e uso offline sem exigir backend na primeira versão.

## 2. Stack

| Camada | Escolha inicial | Observações |
| --- | --- | --- |
| UI | React | Componentes para formulários, blocos de cronograma, editores e prévia. |
| Build/dev server | Vite | Servidor local de desenvolvimento e build estático. |
| Tipagem | TypeScript | Tipos explícitos para cronogramas, modelos, versões e backups. |
| Estilo | CSS modular ou CSS global organizado | Tailwind ainda não decidido; evitar dependência desnecessária antes do design. |
| Persistência | IndexedDB | Dados estruturados e históricos locais. |
| Preferências | localStorage | Apenas configurações pequenas, não o conteúdo principal. |
| Testes | Escolher após scaffold | Priorizar testes unitários das regras de formatação e armazenamento; não registrar resultados antes de executar. |
| PWA/offline | Service worker e cache | Implementar depois de a funcionalidade central estar estável. |

## 3. Comparação preliminar de hospedagem (2026-10-19)

**Estado: Cloudflare Pages aprovado como hospedagem pretendida em 2026-10-19. Nenhuma conta foi conectada e nenhuma publicação foi realizada.**

| Plataforma | Adequação | Limites e observações relevantes |
| --- | --- | --- |
| Cloudflare Pages | Recomendação preliminar para o site estático e o repositório privado. | Plano Free: até 500 builds/mês, 1 build simultâneo, 20.000 arquivos por site e 25 MiB por arquivo. Requisições a assets estáticos são gratuitas e ilimitadas; funções dinâmicas seguem limites próprios. |
| Netlify | Alternativa viável com deploy e prévias integrados. | Plano Free baseado em 300 créditos mensais com limite rígido; consumo depende das funcionalidades utilizadas. |
| Vercel Hobby | Boa experiência para frameworks frontend. | Plano Hobby é restrito a uso pessoal/não comercial; revisar a adequação se a finalidade do projeto mudar. |
| GitHub Pages | Simples para sites estáticos de repositórios públicos. | No GitHub Free, requer repositório público; limite flexível de 100 GB/mês de largura de banda. Não tornar o repositório público apenas para obter hospedagem. |

Fontes consultadas:
- Cloudflare Pages: https://developers.cloudflare.com/pages/platform/limits/
- Cloudflare static assets: https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/
- Netlify: https://docs.netlify.com/manage/accounts-and-billing/billing/billing-for-credit-based-plans/credit-based-pricing-plans/
- Vercel Hobby: https://vercel.com/docs/plans/hobby
- GitHub Pages: https://docs.github.com/pt/pages/getting-started-with-github-pages/github-pages-limits

**Decisão aprovada:** Cloudflare Pages é a hospedagem pretendida, por compatibilidade com repositório privado e hospedagem estática sem cobrança por requisição de asset estático. Isso não equivale a operação ilimitada: builds, arquivos, tamanho de arquivo e funções mantêm limites. A hospedagem não fornece backup dos dados locais do usuário.

**Limite de autorização:** o usuário aprovou somente registrar Cloudflare Pages como opção pretendida. Não conectar contas, conceder permissões, criar projeto, configurar deploy ou publicar sem autorização específica posterior.

## 4. Avaliação técnica do backup criptografado

**Conclusão documental:** viável em princípio no navegador, sem enviar o conteúdo a um servidor, usando Web Crypto API em contexto seguro (HTTPS). Isso não é uma auditoria de segurança e não demonstra que o recurso já está seguro.

Proposta para revisão antes da implementação:
- Criptografar o payload JSON inteiro com AES-GCM de 256 bits.
- Gerar um IV/nonce aleatório de 96 bits por operação de criptografia; nunca reutilizar um IV com a mesma chave.
- Usar tag de autenticação de 128 bits para detectar senha incorreta e alterações no ciphertext.
- Derivar a chave da senha por PBKDF2-HMAC-SHA-256, com salt aleatório de pelo menos 16 bytes. Usar 600.000 iterações como ponto inicial de avaliação, sujeito a benchmark de tempo e compatibilidade nos navegadores suportados.
- Incluir no envelope versão do formato/esquema, identificadores dos algoritmos e parâmetros, salt, IV e ciphertext. Não incluir senha, chave derivada nem dados do cronograma fora do ciphertext.
- Validar limites de tamanho, estrutura do envelope, versão e esquema após descriptografia, antes de importar qualquer registro.
- Não guardar senha ou chave derivada em armazenamento local, logs, URL ou telemetria.
- Exibir aviso claro: senha perdida não pode ser recuperada; manter uma cópia segura da senha é responsabilidade do usuário.
- Manter JSON sem criptografia como opção independente, identificando-o claramente como não protegido por senha.
- Testar senha incorreta, arquivo adulterado/truncado, payload inválido, restauração em outro dispositivo/navegador, desempenho, compatibilidade e garantia de que uma falha não altera dados existentes.

Fontes técnicas de referência:
- MDN Web Crypto API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API
- MDN SubtleCrypto.encrypt (AES-GCM autenticado): https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/encrypt
- MDN SubtleCrypto.deriveKey: https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/deriveKey
- OWASP Password Storage Cheat Sheet (parâmetros PBKDF2; orientação originalmente voltada à proteção de senhas): https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html

**Estado:** proposta técnica aprovada como base de planejamento (DEC-033) em 2026-10-19. Nenhuma rotina criptográfica foi codificada ou testada. O recurso não deve ser liberado até a conclusão dos testes definidos.

### Plano de implementação do backup (ainda não iniciado)

1. **Contrato e envelope:** definir um formato versionado com campos explícitos para tipo, versão do formato, versão do esquema de dados, KDF, hash, contagem de iterações, tamanho do salt, algoritmo de cifra, IV e ciphertext codificados. Rejeitar campos ausentes, tipos inesperados, parâmetros fora dos limites e versões não suportadas.
2. **Criptografia isolada:** criar módulo sem dependência de UI, por exemplo `backup/crypto.ts`, com funções separadas para derivar chave, criptografar, descriptografar e validar envelope. Usar Web Crypto API; não implementar primitivas criptográficas próprias.
3. **Serialização:** serializar somente o payload de backup necessário; cifrar o payload inteiro. Garantir que nomes, links, cronogramas e histórico não apareçam em metadados externos ao ciphertext.
4. **Senha e experiência:** solicitar senha e confirmação na exportação; na importação solicitar senha sem persistir. Mostrar explicitamente que senha perdida não pode ser recuperada. Evitar incluir senha em logs, mensagens de erro, URL ou telemetria.
5. **Descriptografia e validação:** primeiro validar envelope, limites de tamanho e parâmetros permitidos; depois descriptografar e validar o esquema, registros, IDs e invariantes; por último mostrar resumo de importação/conflitos e pedir confirmação. Nenhuma alteração deve ser aplicada antes da confirmação.
6. **Integração com importador existente:** reutilizar o pipeline de importação/preview/resolução manual de conflitos do JSON comum; erros de autenticação, formato ou validação devem terminar sem alterar o banco local.
7. **Compatibilidade e desempenho:** medir o tempo de derivação em navegadores-alvo e ajustar a configuração antes de fechar a implementação. Não reduzir parâmetros silenciosamente; versionar mudanças e validar limites ao importar.
8. **Revisão e liberação:** revisar o diff, executar toda a suíte de testes, conferir que não há segredos nem dados de exemplo reais, e liberar o recurso apenas se todos os critérios obrigatórios passarem. Se a implementação não puder ser validada, manter somente o backup JSON comum.

### Plano detalhado de testes

- **Criptografia correta:** exportar dados fictícios, verificar que o envelope não contém campos privados em texto claro e restaurar o conteúdo integral após fornecer a senha correta.
- **Senha errada:** a descriptografia deve falhar com mensagem genérica e sem alterar qualquer dado.
- **Integridade:** alterar, truncar ou corromper bytes do ciphertext/IV/salt e confirmar rejeição segura.
- **Envelope hostil:** testar JSON malformado, versão desconhecida, campos ausentes, tipos errados, tamanho excessivo e parâmetros de KDF absurdos; rejeitar antes de consumir recursos excessivos.
- **Validação do payload:** payload descriptografado com esquema inválido, IDs duplicados, versão de esquema não suportada ou templates oficiais adulterados deve ser rejeitado ou encaminhado ao fluxo de migração explicitamente definido; nunca sobrescrever automaticamente modelos oficiais.
- **Atomicidade:** erros em qualquer fase não devem alterar rascunhos, versões, lixeira, preferências ou modelos existentes.
- **Portabilidade:** exportar num navegador e importar noutro dispositivo/navegador suportado, verificando conteúdo, caracteres Unicode, links e quebras de linha.
- **Privacidade:** verificar ausência de senha/chave em localStorage, IndexedDB, logs, URL e mensagens de erro; conteúdo de cronogramas não pode aparecer fora do ciphertext.
- **Desempenho:** medir a derivação de chave em dispositivos modestos e confirmar que a interface permanece compreensível durante a operação; usar limite de tamanho para evitar travamentos.
- **Regressão:** executar os testes de JSON comum, detecção de duplicados/conflitos, restauração e cópias de segurança para confirmar que o modo criptografado não altera os fluxos existentes.
- **UX/acessibilidade:** validar rótulos, aviso de perda da senha, erros legíveis, teclado, leitor de tela e alternativa manual para salvar o arquivo.

Critério de saída: nenhum bug crítico de integridade/privacidade; todos os casos de rejeição não alteram dados; exportação/importação corretas em navegadores suportados; e revisão técnica concluída. Todos os testes permanecem **Não testado** até execução real.

## 5. Limites de arquitetura

- Nenhum servidor de aplicação ou banco de dados remoto na primeira versão.
- Nenhuma API de IA, sincronização automática ou envio automático ao WhatsApp.
- Não armazenar segredos no código, no repositório ou em arquivos de exemplo.
- Não carregar dependências críticas exclusivamente por CDN.
- O armazenamento local não equivale a criptografia.
- A criptografia de backup é um recurso opcional condicionado à revisão e validação técnica.
- A publicação e a escolha de hospedagem ficam fora desta etapa e exigem aprovação separada.

## 6. Domínio e modelos de dados previstos

As estruturas serão definidas e testadas antes da implementação das telas:
- **Schedule:** identidade estável, nome, data, tipo e referências a versões.
- **ScheduleVersion:** identidade única, conteúdo/estrutura, estado de rascunho ou finalizado, data de criação e origem.
- **ScheduleTemplate:** identidade, tipo oficial ou personalizado, estrutura e regras dos campos.
- **TrashEntry:** cronograma removido e metadados necessários para restauração.
- **BackupEnvelope:** versão do esquema, metadados e registros exportados; conteúdo criptografado apenas se o modo protegido for usado.

Estes são conceitos iniciais, não interfaces TypeScript finais. Os campos concretos dependerão do fechamento da especificação.

## 7. Separação recomendada de módulos

Proposta inicial, sujeita à estrutura do projeto após o scaffold:
- `domain/`: tipos, regras e validações sem dependência de UI.
- `templates/`: modelos oficiais e modelos personalizados.
- `formatting/`: geração de texto literal para WhatsApp.
- `storage/`: IndexedDB, migrações e tratamento de falhas.
- `backup/`: exportação, importação, validação e eventual criptografia.
- `components/`: elementos reutilizáveis da interface.
- `features/`: editor, histórico, modelos e configurações.
- `tests/`: testes automatizados das regras e casos de regressão.

Não criar todos os módulos antecipadamente se ainda não houver necessidade; a estrutura deve crescer por etapa e manter responsabilidade clara.

## 8. Falhas e integridade de dados

- Toda gravação deve tratar erros de armazenamento.
- A interface só confirma salvamento após sucesso real.
- A importação deve validar e preparar alterações antes de aplicar.
- Conflitos devem ser apresentados para resolução manual.
- Operações destrutivas exigem confirmação e devem ser cobertas por testes.
- Rascunho, versão final, restauração e lixeira devem ser operações distintas.
- Migrações de dados locais devem preservar compatibilidade quando o esquema mudar.

## 9. Estratégia de testes

Primeiro testar regras puras e previsíveis:
1. Formatação literal e regras de campos vazios.
2. Modelos oficiais e campos protegidos.
3. Criação de rascunhos, finalização e versões.
4. Serialização, validação e importação de backups.
5. Persistência local e comportamento diante de falhas.
6. Interface, responsividade, acessibilidade e modo offline.

Todos os testes estão **Não testados** até execução real. O arquivo `docs/TESTES.md` é a fonte do plano e do registro de resultados.

## 10. Critérios para começar a implementação funcional

Antes de implementar as regras de cronograma:
- Validar a classificação de cada bloco oficial como fixo, obrigatório, editável ou opcional.
- Fechar as regras de campos vazios e de finalização.
- Definir a direção visual mínima para a primeira interface.
- Preparar o ambiente local e confirmar que instalação, servidor e build funcionam.
- Registrar as evidências no plano de testes.

## 11. Implementação em andamento — 2026-10-19

O usuário autorizou iniciar a implementação após a revisão do plano detalhado. O trabalho está isolado na branch `feature/backup-criptografado`; não foi integrado à `main` nem publicado.

### Entregue nesta primeira fatia
- `src/backup/crypto.ts`: módulo isolado com Web Crypto API, AES-GCM-256, IV aleatório de 96 bits, tag de 128 bits, PBKDF2-HMAC-SHA-256 com 600.000 iterações e salt aleatório de 16 bytes.
- Envelope versionado com validação de algoritmo, versão, tipos, lista estrita de campos, parâmetros e limites antes da derivação da chave.
- Limite de 16 MiB para payload em claro, 24 MiB para envelope e senha de 12 a 1.024 caracteres.
- Erros genéricos de descriptografia para senha incorreta ou arquivo adulterado.
- Suíte inicial escrita em `tests/backup/crypto.test.ts`; execução local ainda não verificada.
- Nenhum `package.json` foi mantido: o scaffold e a configuração do projeto devem ser preparados no ambiente local do usuário, no VS Code.

### Limites conhecidos desta fatia
- Ainda não existe UI de exportação/importação nem integração com IndexedDB ou com o pipeline de conflitos.
- O payload descriptografado ainda precisa passar por validação de esquema de aplicação antes de qualquer importação.
- 600.000 iterações é parâmetro inicial, não valor validado em dispositivos modestos; o benchmark continua pendente.
- O projeto ainda não tem o scaffold completo React + Vite + TypeScript, build de aplicação ou PWA.
- Os testes executados cobrem apenas um subconjunto dos casos descritos em `docs/TESTES.md`; não equivalem a auditoria de segurança.

### Próximas etapas
1. Ampliar testes de limites, adulteração de salt/IV e payload inválido.
2. Implementar validação de esquema de backup e integração com o fluxo de prévia/conflitos, garantindo atomicidade.
3. Preparar o scaffold de aplicação e ligar a funcionalidade à UI sem alterar o backup JSON comum.
4. Executar benchmark e testes de compatibilidade, acessibilidade e regressão.

Nenhuma hospedagem será configurada nesta etapa.
