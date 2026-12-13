# Contrato da API EcoMapa

A revisão `v1.0.0` está em [`openapi.yaml`](openapi.yaml). Este diretório
contém somente o contrato e a verificação estática nesta etapa. Os exemplos
sintéticos para testes ficam no repositório privado `ecomapa-validation`.
Ainda não há API, banco de dados, revisão operacional ou ambiente implantado.

## Escopo da revisão

A origem pública planejada é `https://api.ecomapa.app`, sem `/v1` no caminho.
O domínio ainda não indica uma API ativa.

## Versão nas requisições

Todas as rotas `GET`, `POST` e `PATCH` deste contrato usam o cabeçalho de requisição
`API-Version`. Envie `API-Version: 1` sempre que possível; não coloque a
versão na URL nem no corpo JSON.

| Requisição | Cabeçalhos da requisição |
| --- | --- |
| `GET /categorias`, `GET /pontos`, `GET /pontos/{id}`, `GET /pontos/{id}/avaliacoes` | `API-Version: 1` recomendado; não exige autenticação. |
| `POST /pontos` | `API-Version: 1` recomendado; `multipart/form-data` com parte JSON `dados`, documentos legais obrigatórios apenas para o responsável pelo negócio, e foto opcional. |
| `POST /pontos/{id}/avaliacoes` | `API-Version: 1` recomendado; `Content-Type: application/json` e `Authorization: Bearer <token-de-acesso>` obrigatórios. |
| `GET` e `PATCH /pontos/{id}/minha-avaliacao` | `API-Version: 1` recomendado; token de acesso obrigatório; `PATCH` exige JSON. |

Em qualquer uma dessas requisições, omitir `API-Version` seleciona v1 e
mantém as mesmas regras de corpo, autenticação e moderação. Um valor
explícito diferente de `1` retorna `400` com `versao_nao_aceita` antes
do processamento, inclusive nos envios. As respostas da API incluem
`Vary: API-Version` mesmo quando a requisição omite o cabeçalho.
Verificações de saúde e preflight CORS não selecionam versão.

Para uma página Web em outra origem, o backend e o proxy devem permitir o
preflight `OPTIONS` da origem aprovada com `API-Version` e, nos envios JSON,
`Content-Type`; o envio de avaliação também usa `Authorization`. Se o
preflight falhar, a requisição não chega à API. Não repita automaticamente
um `POST` sem o cabeçalho após uma falha de rede ambígua: a primeira
tentativa pode ter sido recebida.

O padrão v1 serve como contingência para clientes que não consigam enviar o
cabeçalho. A API não consegue distinguir uma omissão intencional de um
cabeçalho perdido por erro do cliente ou do proxy. Clientes que também
suportem v1 podem usar esse fallback com as regras de v1; operações que
exigirem uma versão futura não devem depender desse padrão.
`GET /categorias` retorna categorias estáveis.
`GET /pontos` retorna um objeto com `itens`, `pagina`, `tamanho` e `total`.
`GET /pontos/{id}` retorna apenas um ponto aprovado. Os filtros `categoria`,
`tipo` e `servico` são opcionais e podem ser combinados. Serviços repetidos
incluem pontos que oferecem qualquer um dos serviços escolhidos.
A lista é ordenada por `id` crescente por padrão. O parâmetro `ordenar_por`
permite nome, distância, avaliação, número de avaliações e tempo de atuação;
distância exige as duas coordenadas de origem. A ordenação ocorre antes da
paginação. A paginação começa em 1, sem limite fixo de página, usa 20 itens
por padrão e aceita até 50 itens por página. `total` conta todos os aprovados que atendem
ao filtro antes da paginação. IDs públicos são inteiros positivos limitados
ao intervalo seguro do JavaScript. Um ID pendente ou rejeitado é
indistinguível de um ID inexistente pela API pública.

As categorias são `pilhas`, `lampadas`, `eletronicos` e
`eletrodomesticos`. Os nomes exibidos vêm de `GET /categorias`.
Cada ponto apresenta objetos `categorias` com `id` e `remunerado`.
O servidor impede IDs repetidos e revisa a indicação de pagamento antes
da publicação. O cliente deriva a indicação geral de compra quando pelo
menos uma categoria tem `remunerado: true`; ela não garante pagamento.
Latitude e longitude são nulas juntas ou números válidos juntas.
`icone` identifica um símbolo do catálogo e `tipo` distingue público de
privado internamente; a interface pública não precisa mostrar esse tipo.
`imagem` é nula ou uma URL HTTPS aprovada pelo operador. A data
`data_abertura` é obrigatória para responsáveis e opcional para visitantes,
em formato ISO (`AAAA-MM-DD`). Quando informada, aparece nos pontos aprovados
para que os clientes calculem o tempo de atuação; sem ela, omitem esse dado.
O servidor deve rejeitar datas futuras. O cadastro usa
`multipart/form-data`: a parte `dados` contém o JSON de `PointSubmission`,
`perfil_cadastrante` distingue responsável pelo negócio de visitante. Visitantes
enviam os dados públicos, inclusive telefone, horário e informações
adicionais, sem documentos legais; o negócio permanece não verificado até
análise da documentação do responsável. A URL do Google Maps é opcional.
Nome, endereço, tipo, serviços, telefone ou celular e horário descrevem o
EcoPonto, não a pessoa que o indica. E-mail e site são opcionais. O endereço legal e os demais
dados privados identificam o negócio apenas quando o responsável envia o cadastro.
`comprovante_cnpj` contém, quando exigido do responsável, um arquivo privado PDF, JPG ou PNG de até 1 MB,
`identidade_responsavel` contém um PDF privado de CPF, RG ou CNH com até
1 MB, e `foto` é um arquivo JPG, PNG ou WebP opcional, até 1 MB e
com pelo menos 1200 × 675 pixels. O backend futuro deve conferir o conteúdo
real, reprocessar imagens e retirar metadados antes de publicar. A URL HTTPS
`imagem_url` é a alternativa preferida ao arquivo; o backend futuro deve
bloquear destinos internos, redirecionamentos inseguros e conteúdo excessivo
antes de buscar uma imagem e hospedá-la em origem aprovada.
O campo público `imagem` continua exclusivo do servidor.
O CNPJ, seu comprovante, o responsável, o endereço legal e a identidade nunca entram nas
respostas públicas e exigem controle de acesso e retenção limitada na
implementação futura.
`premium` é um atributo comercial, `verificado` indica dados cadastrais
conferidos e `negocio_verificado` indica documentação do responsável aprovada;
nenhum deles altera nota, contagem ou ordenação por distância.
Um EcoPonto com `premium: true` sempre tem `negocio_verificado: true`.
Os filtros públicos `melhor_parceiro` e `negocio_verificado` aceitam `true`;
quando combinados, ambos se aplicam.
Esta revisão ainda não define como o responsável reivindica um EcoPonto
sugerido por visitante: `POST /pontos` devolve `409` para duplicata já
aprovada. O fluxo autenticado para documentação e verificação precisa ser
definido antes da implementação do backend.
Esses atributos são controlados pelo servidor e não entram no cadastro
anônimo. Campos de contato são publicados somente após aprovação explícita.

## Origem dos dados do EcoPonto

O backend atribui `origem` ao conteúdo vigente: `proprietario` para
envio do responsável, `visitante` para indicação de visitante e `admin`
para criação ou alteração feita pela equipe. `perfil_cadastrante` no formulário
público identifica a relação declarada pela pessoa com o EcoPonto; ele não
autoriza a origem `admin`. O cliente não envia `origem` nem
`funcionario_conta_id`. A identidade do funcionário vem da sessão individual
autenticada e autorizada; contas compartilhadas não servem para atribuição.

O cadastro administrativo usa as exigências de dados públicos de uma indicação
de visitante, sem CNPJ nem documentos legais. Ele começa `pendente` e com
`negocio_verificado: false`; ser incluído pela equipe não concede aprovação,
verificação ou assinatura. Cada criação ou alteração da equipe registra o ID
da conta do funcionário, o instante UTC e a origem em histórico imutável.
Uma alteração da equipe torna a origem vigente `admin`, preservando a origem
inicial. Depois disso, somente um administrador autenticado pode alterar os
dados do EcoPonto; a reivindicação por responsável exigirá um fluxo próprio
de comprovação e transferência. O comando administrativo restrito será
definido com a moderação; esta revisão não adiciona uma rota HTTP para ele.

Origem, histórico e ID de funcionário permanecem fora das respostas da API
`GET /pontos` e `GET /pontos/{id}`. A base offline demonstrativa
`ecopoints.json` é uma exceção: contém `origem: "admin"` e sua cópia estática
na web pode ser lida diretamente. Os frontends retiram `origem` dos objetos
exibidos. Histórico e ID de funcionário nunca entram nesses arquivos públicos.

`PublicPoint.avaliacao` é um resumo opcional e somente de leitura. Quando
presente, `media` é uma média calculada pelo servidor entre 1 e 5, e `total`
é a quantidade de avaliações de contas autenticadas aprovadas para
publicação. Um ponto sem avaliações aprovadas, com o fluxo ativo, retorna
`{"media": null, "total": 0}`. Enquanto o fluxo de avaliação não estiver
ativo, o servidor omite `avaliacao`. O cliente deriva as estrelas de `media`
e apresenta uma descrição textual acessível; o contrato não envia símbolos
de estrelas. Os exemplos são fictícios e não comprovam avaliações reais.

## Avaliações de usuários

`GET /pontos/{id}/avaliacoes` lista apenas avaliações aprovadas de um ponto
publicado, sem identidade de conta. O filtro opcional `nota=1..5` seleciona
a nota exata antes da paginação; `total` conta apenas os resultados filtrados.
`POST /pontos/{id}/avaliacoes` recebe
`nota` inteira de 1 a 5 e `comentario` opcional de até 1.000 caracteres de
uma conta autenticada. A resposta `202` confirma somente o estado
`pendente`; a nota e o texto ficam ocultos até moderação. Uma conta pode ter
uma avaliação pendente ou publicada por ponto; outra tentativa recebe `409`.
Avaliações rejeitadas podem ser reenviadas, sujeitas a limite de abuso.
O servidor associa a submissão ao sujeito da conta autenticada, sem aceitar
autor, status, média ou contagem informados pelo cliente.

`GET /pontos/{id}/minha-avaliacao` permite consultar a versão mais recente
da própria avaliação após autenticação. `PATCH` na mesma rota envia mudanças
de nota ou comentário para moderação; `comentario: null` remove o texto.
Uma edição pendente substitui a anterior. Se há uma versão aprovada,
ela continua pública até a aprovação da edição; uma edição pendente não
altera a média pública. As duas operações exigem token de acesso.

O envio usa `Authorization: Bearer <token-de-acesso>` sobre HTTPS. O backend
deve validar emissor, público, prazo e sujeito de um token de acesso emitido
pelo provedor de identidade aprovado; token de ID não serve como autorização
para a API. O provedor, as regras de criação e recuperação de contas, o fluxo
mobile de login e a política de bloqueio precisam ser definidos antes da
implementação. O aplicativo EcoMapa não oferece cadastro ou login de contas
em seu contrato HTTP atual. Quando usar OAuth/OIDC no cliente mobile, seguir
o fluxo de código com PKCE e navegador externo; não embutir credenciais no
app. O backend nunca registra tokens em logs.

A moderação de avaliações usará um comando operacional restrito e auditável,
separado da moderação dos pontos. Somente notas e textos aprovados entram na
listagem pública e no cálculo da média; retirada ou rejeição posterior deve
recalcular `media` e `total`. Antes da ativação, definir regras de elegibilidade,
detecção de abuso, exclusão/retirada de avaliações e retenção de dados da
conta. Texto de usuário é não confiável: validar, moderar e renderizar como
texto, sem inserir HTML. As rotas de avaliação não estão implementadas nem
implantadas nesta revisão estática.

`POST /pontos` recebe nome e endereço do EcoPonto, CNPJ normalizado de 14 caracteres (numérico ou alfanumérico, sem pontuação),
razão social, nome do responsável legal, endereço legal, comprovante do CNPJ,
documentos, pelo menos uma
categoria com sua indicação de remuneração e
`confirmacao_publicacao: true`. A interface deve explicar que os dados
informados poderão ser publicados após análise e exigir a confirmação
explícita de quem tem autorização para enviá-los. Somente os dados públicos
do EcoPonto poderão aparecer após revisão. Os demais campos do
esquema são opcionais. Não recebe ID, status, coordenadas, revisão nem
`avaliacao`. A resposta `202` contém apenas `pendente`, sem identificar ou
repetir a submissão. O servidor rejeita campos desconhecidos, texto
vazio após remoção de espaços laterais, caracteres de controle, URLs que
não usam HTTPS ou contêm credenciais e pares de nome/endereço já aprovados,
comparados sem diferença de maiúsculas ou espaços repetidos. Duplicatas
pendentes recebem a mesma confirmação `202` e são
identificadas para revisão interna, sem revelar a existência da submissão
anterior. Um registro rejeitado pode ser enviado novamente. A implementação
fará a normalização e a proteção contra corrida no PostgreSQL. Deve analisar
URLs com um parser e rejeitar usuário/senha na autoridade; `format: uri` no
OpenAPI não valida a sintaxe por si só. O servidor nunca buscará o `site`
enviado; a interface deve tratar o endereço como link externo não confiável
e escapar todo texto exibido.

Cada arquivo tem limite rígido de 1.000.000 bytes. O corpo de `POST /pontos`
tem limite rígido de 4.000.000 bytes, com até 16 KiB para a parte
JSON `dados`; `POST /pontos/{id}/avaliacoes` tem limite de 16 KiB. Para o
ambiente de desenvolvimento,
usar como configuração inicial 120 leituras por minuto e 5 envios por hora
por origem, além de tetos agregados de 20 leituras e 1 envio por segundo.
Aplicar e verificar os limites no proxy e na aplicação para todas as rotas
públicas; distinguir o IP real somente por proxies confiáveis. Ajustes
exigem medição e registro no runbook. `429` inclui `Retry-After` em segundos.
O proxy e o servidor WSGI devem encerrar requisições após 15 e 10 segundos,
respectivamente; cada consulta SQL deve ter limite de 3 segundos. `422`
traz mensagens seguras em
português para campos conhecidos; nenhuma mensagem incorpora dados enviados,
erros de banco, detalhes de infraestrutura ou segredos. JSON malformado ou
parâmetros inválidos retornam `400`. Logs e saídas do comando de revisão
devem escapar ou omitir dados não confiáveis. CORS não substitui autenticação
ou controle de abuso.

## Revisão restrita

A interface de revisão será um comando local do backend, executado somente
por operadores individualmente autenticados e autorizados no ambiente de
desenvolvimento. Conta compartilhada sem trilha confiável da identidade
individual não permite revisão. Não há endpoint HTTP de moderação nem
cadastro ou login de contas gerenciado pela API EcoMapa. O comando deverá
listar submissões pendentes sem expor dados em logs públicos, aceitar uma
decisão explícita de aprovar ou rejeitar por ID e exigir motivo para rejeição.
Apenas `pendente` pode mudar para `aprovado` ou `rejeitado`. A aplicação
registrará em transação o ID, a identidade individual autenticada e sua
origem confiável, a decisão, o motivo e o instante UTC. Aprovar exige
verificação manual de endereço e contatos publicáveis. A infraestrutura
restringirá a execução
do comando; não haverá parâmetro para escolher livremente a identidade.
Uma sessão de serviço só pode executar a revisão por um invocador autenticado
que propague uma identidade verificável. Acesso não autorizado e decisões
sem identidade verificável devem falhar e gerar evento de segurança sem
expor os dados do ponto. A implementação e o comando concreto pertencem às
próximas etapas.

Exemplos sintéticos de transição: o ID `102` começa como `pendente` e,
depois de uma decisão autorizada de aprovação, passa a `aprovado` e pode
aparecer nas consultas públicas; o ID `105` começa como `pendente` e,
depois de rejeição com motivo, passa a `rejeitado` e permanece invisível.
Repetir qualquer decisão sobre esses IDs deve falhar sem alterar o registro
ou criar uma segunda auditoria de transição. ID inexistente também falha.

Submissões pendentes sem decisão serão revistas para remoção após 180 dias;
rejeitadas, após 90 dias. Aprovadas permanecem enquanto verificadas. A
rotina de retenção e o procedimento de retirada de um ponto devem ser
implementados antes de produção; esta revisão de contrato não os executa.
Não usar dados reais nos exemplos ou nos testes.

## Compatibilidade e acesso

`v1.0.0` fixa caminhos, nomes, formatos e semântica. Adições opcionais que
não alterem o significado podem usar revisão menor. Remoção, mudança de
tipo, obrigatoriedade ou comportamento exige nova versão principal e
coordenação com o cliente e a validação. `info.version` registra a revisão
do documento; `API-Version` seleciona a versão principal da API em execução.
Como ainda não houve implantação, esta alteração mantém `info.version` em
`1.0.0` e a seleção de API em v1.
Durante a coexistência com versões futuras, omitir o cabeçalho continua a
selecionar v1; o padrão não muda silenciosamente para v2.

O aplicativo nativo receberá a base HTTPS de desenvolvimento por configuração
não sensível; não deve usar `localhost` do dispositivo. O endereço de
desenvolvimento será escolhido separadamente no repositório de infraestrutura
antes da ativação; ele não representa a origem pública planejada
`https://api.ecomapa.app`. CORS não se aplica ao aplicativo nativo; origens
Web específicas poderão ser configuradas para desenvolvimento, sem curinga.
O preflight deve permitir `API-Version`, `Content-Type` para envios JSON e,
na rota de avaliação, `Authorization` para essas origens. A revisão
operacional é acessível somente por sessão autorizada no host. Timeouts,
limites e HTTPS serão registrados e verificados no plano de implantação antes
de expor o serviço.

Os exemplos embutidos no OpenAPI são inventados e não representam
estabelecimentos reais. Valide o contrato com
`python3 backend/check_contract.py` na raiz do aplicativo, após instalar
`backend/requirements-contract.txt`. Execute também `python3 -m pytest -q backend/tests`. A suíte pública
pequena confere os exemplos e algumas fronteiras de publicação. Os testes
detalhados por recurso, integração e regressão ficam em
`ecomapa-validation`. Estas verificações são estáticas; não comprovam
backend ou persistência.
