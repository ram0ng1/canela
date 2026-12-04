# Casos de uso do Canela

Segue o modelo do TCC do Ramon (cap. 5): diagrama de casos de uso e quadro de detalhamento por caso de uso (número, nome, atores, descrição, objetivo, requisitos e regras, pré e pós-condições, fluxo principal, alternativos e exceções). Requisitos em [requisitos.md](requisitos.md); processos BPMN (Bizagi) em [bpmn/](bpmn/).

## Diagrama geral

```mermaid
flowchart LR
    V([Visitante]):::a
    M([Membro]):::a
    MD([Moderador]):::a
    AD([Administrador]):::a
    S([Sistema]):::a
    subgraph Canela
        UC01((UC01 Navegar no tema))
        UC02((UC02 Ler tópico))
        UC03((UC03 Ver perfil))
        UC04((UC04 Escrever com rascunho))
        UC05((UC05 Favoritar post))
        UC06((UC06 Receber distintivo))
        UC07((UC07 Conversar no chat))
        UC08((UC08 Assinar push))
        UC09((UC09 Apoiar tópico))
        UC10((UC10 Convidar membro))
        UC11((UC11 Participar de evento))
        UC12((UC12 Usar modelo de tópico))
        UC13((UC13 Relatar problema))
        UC14((UC14 Enviar mensagem de sistema))
        UC15((UC15 Conversar com a IA))
        UC16((UC16 Resumir tópico))
        UC17((UC17 Traduzir conteúdo))
        UC18((UC18 Ver tópicos relacionados))
        UC19((UC19 Configurar IA))
        UC20((UC20 Reconciliar contadores))
    end
    V --- UC01
    V --- UC02
    M --- UC03
    M --- UC04
    M --- UC05
    M --- UC07
    M --- UC08
    M --- UC09
    M --- UC10
    M --- UC11
    M --- UC12
    M --- UC13
    M --- UC15
    M --- UC16
    M --- UC17
    M --- UC18
    MD --- UC14
    MD --- UC13
    AD --- UC19
    AD --- UC14
    S --- UC06
    S --- UC20
    UC04 -. extend .-> UC12
    UC15 -. include .-> UC19
    classDef a fill:#fff,stroke:#333
```

## Quadros de detalhamento

Pré-condição comum: o Canela está habilitado e o usuário tem a permissão do Flarum correspondente. "Membro" é o usuário autenticado.

### UC01 – Navegar no tema
| Campo | Conteúdo |
|---|---|
| Número | UC01 |
| Atores | Visitante, Membro |
| Descrição | Usar barra lateral, busca centralizada e modo claro/escuro/automático. |
| Objetivo | Encontrar conteúdo com a interface do Canela. |
| Requisitos e regras | RF01, RF02, RF03, RF26, RNF07, RNF08 |
| Pré-condições | Tema habilitado. |
| Pós-condições | Preferência de modo gravada no navegador/perfil. |
| Fluxo principal | 1. Usuário abre o fórum. 2. Sistema mostra barra lateral e lista em colunas. 3. Usuário alterna Novos, Não lidos ou Top. 4. Sistema recarrega a lista. |
| Alternativos | A1. Alterna o modo claro/escuro; o sistema reaplica a paleta. |
| Exceções | E1. Seção desligada no painel: não aparece. |

### UC02 – Ler tópico
| Campo | Conteúdo |
|---|---|
| Número | UC02 |
| Atores | Visitante, Membro |
| Descrição | Abrir um tópico com linha do tempo, mapa e sugeridos. |
| Objetivo | Ler e se orientar no tópico. |
| Requisitos e regras | RF04, RF05, RG5 |
| Pré-condições | Tópico visível ao usuário. |
| Pós-condições | Visualização registrada uma vez por usuário/IP e somada no dia. |
| Fluxo principal | 1. Usuário abre o tópico. 2. Sistema exibe posts, linha do tempo e sugeridos. 3. Sistema registra a visualização. |
| Alternativos | A1. Usuário volta ao tópico: nenhuma nova visualização é contada. |
| Exceções | E1. Sem permissão: 404/403. |

### UC03 – Ver perfil
| Campo | Conteúdo |
|---|---|
| Número | UC03 |
| Atores | Visitante, Membro |
| Descrição | Abrir perfil com capa, biografia, status e abas de atividade. |
| Objetivo | Conhecer a atividade de um membro. |
| Requisitos e regras | RF06 |
| Pré-condições | Perfil visível. |
| Pós-condições | Visita do dia registrada em `canela_user_visits`. |
| Fluxo principal | 1. Usuário abre o perfil. 2. Sistema carrega resumo e abas. 3. Usuário troca de aba. |
| Alternativos | A1. Dono do perfil edita capa e biografia. |
| Exceções | E1. Perfil inexistente: 404. |

### UC04 – Escrever com rascunho e histórico
| Campo | Conteúdo |
|---|---|
| Número | UC04 |
| Atores | Membro |
| Descrição | Escrever post com rascunho automático; editar guardando revisão. |
| Objetivo | Não perder texto e manter o histórico de edição. |
| Requisitos e regras | RF07, RF08 |
| Pré-condições | Membro autenticado com permissão de postar. |
| Pós-condições | Rascunho removido ao publicar; revisão gravada a cada edição. |
| Fluxo principal | 1. Membro abre o editor. 2. Sistema salva o rascunho periodicamente. 3. Membro publica. 4. Sistema apaga o rascunho. |
| Alternativos | A1. Edição de post: sistema grava a revisão anterior (extensão: UC12 para novo tópico). |
| Exceções | E1. Falha de rede: o rascunho local é reenviado depois. |

### UC05 – Favoritar post
| Campo | Conteúdo |
|---|---|
| Número | UC05 |
| Atores | Membro, Sistema |
| Descrição | Marcar post com nome e lembrete opcional. |
| Objetivo | Voltar depois a um post importante. |
| Requisitos e regras | RF09 |
| Pré-condições | Membro autenticado. |
| Pós-condições | Favorito gravado; lembrete enviado no horário. |
| Fluxo principal | 1. Membro marca o post. 2. Sistema grava o favorito. 3. No horário, o agendador envia o lembrete e grava `reminded_at`. |
| Alternativos | A1. Remover favorito. |
| Exceções | E1. Favorito repetido: o sistema atualiza o existente (única por usuário e post). |

### UC06 – Receber distintivo
| Campo | Conteúdo |
|---|---|
| Número | UC06 |
| Atores | Sistema, Membro |
| Descrição | Concessão automática diária por regra, por tipo e agrupamento. |
| Objetivo | Reconhecer participação. |
| Requisitos e regras | RF10 |
| Pré-condições | Distintivo ativo. |
| Pós-condições | Linha em `canela_user_badges`; membro notificado. |
| Fluxo principal | 1. Agendador roda diariamente. 2. Sistema avalia as regras. 3. Concede os distintivos novos. |
| Alternativos | A1. Concessão manual pelo administrador. |
| Exceções | E1. Distintivo já concedido: ignora. |

### UC07 – Conversar no chat
| Campo | Conteúdo |
|---|---|
| Número | UC07 |
| Atores | Membro |
| Descrição | Enviar mensagens em canais e threads, com menções, reações, fixados e anexos. |
| Objetivo | Comunicação em tempo real. |
| Requisitos e regras | RF11, RNF06 |
| Pré-condições | Membro no canal. |
| Pós-condições | Mensagem gravada e contadores do canal atualizados (cache). |
| Fluxo principal | 1. Membro escolhe o canal. 2. Escreve e envia. 3. Sistema grava e transmite em tempo real. |
| Alternativos | A1. Responder em thread. A2. Reagir ou fixar. |
| Exceções | E1. Sem permissão no canal: recusa. |

### UC08 – Assinar notificações push
| Campo | Conteúdo |
|---|---|
| Número | UC08 |
| Atores | Membro |
| Descrição | Registrar o navegador para receber push. |
| Objetivo | Ser avisado fora da página. |
| Requisitos e regras | RF12 |
| Pré-condições | Navegador compatível. |
| Pós-condições | Linha em `canela_push_subscriptions`. |
| Fluxo principal | 1. Membro aceita o aviso do navegador. 2. Sistema grava a assinatura. |
| Alternativos | A1. Cancelar assinatura. |
| Exceções | E1. Permissão negada: nada é gravado. |

### UC09 – Apoiar tópico e registrar clique
| Campo | Conteúdo |
|---|---|
| Número | UC09 |
| Atores | Membro |
| Descrição | Marcar "eu também"; cliques em links são contados. |
| Objetivo | Sinalizar interesse e medir uso de links. |
| Requisitos e regras | RF13 |
| Pré-condições | Membro autenticado. |
| Pós-condições | Linha em `canela_me_too` ou `canela_link_clicks`. |
| Fluxo principal | 1. Membro aciona "eu também". 2. Sistema grava uma vez por usuário e tópico. |
| Alternativos | A1. Desfazer. |
| Exceções | E1. Já apoiou: ignora. |

### UC10 – Convidar membro
| Campo | Conteúdo |
|---|---|
| Número | UC10 |
| Atores | Membro |
| Descrição | Criar convite e acompanhar resgates. |
| Objetivo | Trazer novos membros. |
| Requisitos e regras | RF14, RG1 |
| Pré-condições | Permissão de convidar. |
| Pós-condições | Convite criado; `redemption_count` atualizado a cada resgate. |
| Fluxo principal | 1. Membro cria o convite. 2. Convidado usa o link. 3. Sistema grava o resgate e atualiza o contador. |
| Alternativos | A1. Convite com limite de usos. |
| Exceções | E1. Convite expirado ou esgotado: recusa. |

### UC11 – Participar de evento
| Campo | Conteúdo |
|---|---|
| Número | UC11 |
| Atores | Membro |
| Descrição | Criar evento e responder presença (vai, interessado, não vai). |
| Objetivo | Organizar encontros da comunidade. |
| Requisitos e regras | RF15, RG6 |
| Pré-condições | Membro autenticado. |
| Pós-condições | Evento e convidados gravados; contadores de presença atualizados. |
| Fluxo principal | 1. Membro cria o evento. 2. Convida pessoas. 3. Cada convidado responde. |
| Alternativos | A1. Mudar a resposta. |
| Exceções | E1. Evento encerrado: não aceita resposta. |

### UC12 – Usar modelo de tópico
| Campo | Conteúdo |
|---|---|
| Número | UC12 |
| Atores | Membro, Administrador |
| Descrição | Preencher o editor com o modelo da tag escolhida. |
| Objetivo | Padronizar tópicos. |
| Requisitos e regras | RF16 |
| Pré-condições | Modelo ligado à tag. |
| Pós-condições | Editor preenchido. |
| Fluxo principal | 1. Membro escolhe a tag. 2. Sistema carrega o modelo. |
| Alternativos | A1. Administrador cadastra o modelo em `canela_templates`. |
| Exceções | E1. Tag sem modelo: editor vazio. |

### UC13 – Relatar problema
| Campo | Conteúdo |
|---|---|
| Número | UC13 |
| Atores | Membro, Moderador, Administrador |
| Descrição | Marcar uma área da tela e enviar com captura e contexto da página. |
| Objetivo | Reportar falhas com evidência. |
| Requisitos e regras | RF17 |
| Pré-condições | Recurso ligado no painel (desligado por padrão). |
| Pós-condições | Relato com tipo e status gravado. |
| Fluxo principal | 1. Membro abre "Relatar problema". 2. Marca a área. 3. Sistema captura a tela. 4. Membro descreve e envia. 5. Administrador acompanha e muda o status. |
| Alternativos | A1. Cancelar antes de enviar. |
| Exceções | E1. Captura falha: envia só o texto e o contexto. |

### UC14 – Enviar mensagem de sistema
| Campo | Conteúdo |
|---|---|
| Número | UC14 |
| Atores | Administrador, Moderador |
| Descrição | Enviar aviso do sistema a um membro. |
| Objetivo | Comunicar avisos oficiais. |
| Requisitos e regras | RF18 |
| Pré-condições | Permissão de moderação. |
| Pós-condições | Linha em `canela_system_messages`. |
| Fluxo principal | 1. Moderador escolhe o membro. 2. Escreve a mensagem. 3. Sistema entrega. |
| Alternativos | A1. Marcar como lida. |
| Exceções | E1. Membro inexistente: recusa. |

### UC15 – Conversar com a IA
| Campo | Conteúdo |
|---|---|
| Número | UC15 |
| Atores | Membro |
| Descrição | Fazer perguntas ao assistente, com busca no fórum e leitura de tópicos. |
| Objetivo | Obter ajuda contextual. |
| Requisitos e regras | RF19, RG3, RG4, RNF04, RNF05 |
| Pré-condições | IA configurada (UC19) e permissão. |
| Pós-condições | Conversa e mensagens gravadas; uso do dia somado. |
| Fluxo principal | 1. Membro abre a conversa. 2. Envia a pergunta. 3. Sistema checa o limite, chama o modelo e devolve em fluxo. 4. Sistema grava as mensagens. |
| Alternativos | A1. O modelo usa ferramenta (busca ou leitura de tópico) e continua. |
| Exceções | E1. Limite diário atingido: recusa. E2. Falha do provedor: mensagem de erro. |

### UC16 – Resumir tópico
| Campo | Conteúdo |
|---|---|
| Número | UC16 |
| Atores | Membro, Sistema |
| Descrição | Gerar resumo do tópico por IA. |
| Objetivo | Ler o essencial rápido. |
| Requisitos e regras | RF20 |
| Pré-condições | IA configurada. |
| Pós-condições | Resumo em `canela_ai_summaries` (retrato do momento). |
| Fluxo principal | 1. Membro pede o resumo. 2. Sistema monta o texto e chama a IA. 3. Grava e exibe. |
| Alternativos | A1. Geração em lote por comando (`GenerateGistsCommand`). |
| Exceções | E1. Tópico curto demais: não resume. |

### UC17 – Traduzir conteúdo
| Campo | Conteúdo |
|---|---|
| Número | UC17 |
| Atores | Membro |
| Descrição | Traduzir post, título ou página para o idioma do membro. |
| Objetivo | Ler em outro idioma. |
| Requisitos e regras | RF21, RG4 |
| Pré-condições | IA configurada. |
| Pós-condições | Tradução guardada por idioma. |
| Fluxo principal | 1. Membro pede a tradução. 2. Sistema detecta o idioma. 3. Traduz em blocos e grava. |
| Alternativos | A1. Tradução já existe: reutiliza. |
| Exceções | E1. Idioma igual ao original: não traduz. |

### UC18 – Ver tópicos relacionados
| Campo | Conteúdo |
|---|---|
| Número | UC18 |
| Atores | Membro, Sistema |
| Descrição | Sugerir tópicos por similaridade de embeddings. |
| Objetivo | Descobrir conteúdo parecido. |
| Requisitos e regras | RF22 |
| Pré-condições | Embeddings gerados (`EmbedTopicsCommand`). |
| Pós-condições | Lista exibida. |
| Fluxo principal | 1. Membro abre o tópico. 2. Sistema busca os vizinhos. 3. Exibe. |
| Alternativos | A1. Sem embeddings: usa os sugeridos padrão. |
| Exceções | E1. Provedor indisponível: oculta a seção. |

### UC19 – Configurar IA
| Campo | Conteúdo |
|---|---|
| Número | UC19 |
| Atores | Administrador |
| Descrição | Definir provedor, modelo, chave, personas e limite diário; testar a conexão. |
| Objetivo | Habilitar os recursos de IA com segurança. |
| Requisitos e regras | RF23, RNF04, RNF05 |
| Pré-condições | Permissão de administração. |
| Pós-condições | Configuração salva; chave nunca devolvida ao navegador. |
| Fluxo principal | 1. Administrador preenche. 2. Aciona "Testar conexão". 3. Salva. |
| Alternativos | A1. Trocar de provedor. |
| Exceções | E1. Teste falha: mostra o erro sem salvar. |

### UC20 – Reconciliar contadores
| Campo | Conteúdo |
|---|---|
| Número | UC20 |
| Atores | Sistema, Administrador |
| Descrição | Recalcular contadores-cache a partir da origem. |
| Objetivo | Eliminar divergência entre cache e dado de origem. |
| Requisitos e regras | RF24, RG1, RNF02 |
| Pré-condições | Tabelas existentes (as ausentes são puladas). |
| Pós-condições | Contadores corrigidos; relatório do que mudou. |
| Fluxo principal | 1. Agendador (domingo 04:00) ou administrador executa `php flarum canela:reconcile-counters`. 2. Sistema compara cada contador com a contagem real. 3. Corrige as diferenças. |
| Alternativos | A1. `--dry-run`: só informa. |
| Exceções | E1. Contador sem origem recalculável (visualizações, `summary_post_count`, `message_count` da IA): não é tocado. |

## Casos de teste dos casos de uso

| ID | Verifica | Cenário |
|----|----------|---------|
| CT01 | UC01 | Alternar claro/escuro reaplica a paleta. |
| CT02 | UC02 | Duas aberturas do mesmo tópico pelo mesmo usuário contam uma visualização. |
| CT03 | UC04 | Rascunho some após publicar. |
| CT04 | UC04 | Editar post grava revisão com o texto anterior. |
| CT05 | UC05 | Favorito repetido não duplica. |
| CT06 | UC10 | Resgate incrementa `redemption_count`. |
| CT07 | UC11 | Resposta de presença atualiza os contadores. |
| CT08 | UC15 | Acima do limite diário a IA recusa. |
| CT09 | UC15 | Membro não abre a conversa de IA de outro. |
| CT10 | UC17 | Tradução existente é reutilizada. |
| CT11 | UC19 | A resposta da API não traz a chave. |
| CT12 | UC20 | Contador adulterado volta ao valor real; `--dry-run` não altera. |


## Diagramas de caso de uso (um por UC, estilo Figura 20 do TCC)

![UC01](img/casos-de-uso/uc01.png)

![UC02](img/casos-de-uso/uc02.png)

![UC03](img/casos-de-uso/uc03.png)

![UC04](img/casos-de-uso/uc04.png)

![UC05](img/casos-de-uso/uc05.png)

![UC06](img/casos-de-uso/uc06.png)

![UC07](img/casos-de-uso/uc07.png)

![UC08](img/casos-de-uso/uc08.png)

![UC09](img/casos-de-uso/uc09.png)

![UC10](img/casos-de-uso/uc10.png)

![UC11](img/casos-de-uso/uc11.png)

![UC12](img/casos-de-uso/uc12.png)

![UC13](img/casos-de-uso/uc13.png)

![UC14](img/casos-de-uso/uc14.png)

![UC15](img/casos-de-uso/uc15.png)

![UC16](img/casos-de-uso/uc16.png)

![UC17](img/casos-de-uso/uc17.png)

![UC18](img/casos-de-uso/uc18.png)

![UC19](img/casos-de-uso/uc19.png)

![UC20](img/casos-de-uso/uc20.png)

