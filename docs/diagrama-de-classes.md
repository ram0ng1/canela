# Diagrama de classes do domínio

Visão conceitual (sem métodos de infraestrutura) das entidades do Canela e de como elas se ligam às do core do Flarum. O detalhe de colunas e chaves está em [modelo-logico.md](modelo-logico.md).

Classes em cinza claro (`<<core>>`) são do Flarum e só aparecem como âncora; o Canela não as redefine.

## Visão geral

```mermaid
classDiagram
    direction LR

    class User {
        <<core>>
    }
    class Discussion {
        <<core>>
    }
    class Post {
        <<core>>
    }
    class Tag {
        <<core>>
    }

    class PerfilCanela {
        biografia
        localizacao
        site
        titulo
        statusEmoji
        statusTexto
        statusAte
        capaUrl
        dataNascimento
        nivelConfianca
    }
    class Rascunho {
        chave
        dados
        atualizadoEm
    }
    class RevisaoDePost {
        numero
        conteudo
        criadoEm
    }
    class Favorito {
        nome
        lembreteEm
    }
    class Distintivo {
        slug
        nome
        tipo
        agrupamento
        concessaoMultipla
        habilitado
    }
    class DistintivoConcedido {
        motivo
        concedidoEm
    }
    class Evento {
        nome
        iniciaEm
        terminaEm
        fusoHorario
        tipo
        recorrencia
        maxParticipantes
        ~vouCount~
        ~interessadosCount~
    }
    class ConviteDeEvento {
        status
    }
    class Convite {
        codigo
        maxResgates
        expiraEm
        ~resgatesCount~
    }
    class RelatoDeProblema {
        tipo
        status
        descricao
        textoAtual
        textoSugerido
        notaAdmin
    }
    class ModeloDePost {
        nome
        tipo
        corpo
        campos
        obrigatorio
    }
    class Link {
        urlHash
        url
    }
    class CliqueEmLink {
        criadoEm
    }
    class AssinaturaPush {
        endpoint
        chavePublica
    }

    User "1" --> "1" PerfilCanela : estende
    User "1" --> "*" Rascunho
    Post "1" --> "*" RevisaoDePost
    User "1" --> "*" RevisaoDePost : autor
    User "1" --> "*" Favorito
    Post "1" --> "*" Favorito
    Distintivo "1" --> "*" DistintivoConcedido
    User "1" --> "*" DistintivoConcedido
    Post "0..1" --> "*" DistintivoConcedido : motivo
    Post "1" --> "0..1" Evento
    User "0..1" --> "*" Evento : organizador
    Evento "1" --> "*" ConviteDeEvento
    User "1" --> "*" ConviteDeEvento
    User "1" --> "*" Convite : gera
    Convite "1" --> "*" User : resgatado por
    User "0..1" --> "*" RelatoDeProblema
    ModeloDePost "*" --> "*" Tag
    Link "1" --> "*" CliqueEmLink
    Post "1" --> "*" CliqueEmLink
    User "1" --> "*" AssinaturaPush
```

## Chat

```mermaid
classDiagram
    direction LR

    class User {
        <<core>>
    }
    class Tag {
        <<core>>
    }

    class Canal {
        tipo
        nome
        slug
        status
        threadsHabilitadas
        autoEntrada
        ~mensagensCount~
        ~usuariosCount~
    }
    class Participacao {
        seguindo
        silenciado
        nivelNotificacao
        favorito
        ultimaLeitura
    }
    class Mensagem {
        texto
        html
        editadaEm
        excluidaEm
    }
    class Thread {
        titulo
        status
        ~respostasCount~
    }
    class ParticipacaoThread {
        nivelNotificacao
    }
    class Reacao {
        emoji
    }
    class Mencao {
        tipo
    }
    class Fixacao
    class Anexo {
        caminho
        nomeOriginal
        mime
        tamanho
    }

    Canal "0..1" --> "1" Tag : canal do tag
    Canal "1" --> "*" Participacao
    User "1" --> "*" Participacao
    Canal "1" --> "*" Mensagem
    User "0..1" --> "*" Mensagem : autor
    Mensagem "0..1" --> "*" Mensagem : responde a
    Canal "1" --> "*" Thread
    Mensagem "1" --> "0..1" Thread : mensagem original
    Thread "1" --> "*" ParticipacaoThread
    User "1" --> "*" ParticipacaoThread
    Mensagem "1" --> "*" Reacao
    User "1" --> "*" Reacao
    Mensagem "1" --> "*" Mencao
    User "1" --> "*" Mencao
    Canal "1" --> "*" Fixacao
    Mensagem "1" --> "0..1" Fixacao
    Mensagem "0..1" --> "*" Anexo
    User "0..1" --> "*" Anexo
```

## Assistente de IA, tradução e estatísticas

```mermaid
classDiagram
    direction LR

    class User {
        <<core>>
    }
    class Discussion {
        <<core>>
    }
    class Post {
        <<core>>
    }

    class ConversaIA {
        titulo
        persona
        ~mensagensCount~
    }
    class MensagemIA {
        papel
        conteudo
        modelo
        tokensEntrada
        tokensSaida
    }
    class ResumoIA {
        resumo
        resumoModelo
        resumoAtualizadoEm
        sintese
    }
    class EmbeddingIA {
        modelo
        digest
        vetor
    }
    class ConsumoIA {
        dia
        requisicoes
        tokensEntrada
        tokensSaida
    }
    class IdiomaDoPost {
        idioma
        origem
    }
    class TraducaoDePost {
        idioma
        html
        modelo
    }
    class TraducaoDeTitulo {
        idioma
        titulo
    }
    class Idioma {
        <<dominio>>
        codigo
        nome
    }
    class VisualizacaoDeTopico {
        ipHash
        vistoEm
    }
    class VisualizacoesPorDia {
        data
        anonimas
        logados
    }
    class VisitaDoUsuario {
        data
        postsLidos
        tempoLido
        mobile
    }
    class MeToo

    User "1" --> "*" ConversaIA
    ConversaIA "1" --> "*" MensagemIA
    Discussion "1" --> "0..1" ResumoIA
    Discussion "1" --> "0..1" EmbeddingIA
    User "1" --> "*" ConsumoIA
    Post "1" --> "0..1" IdiomaDoPost
    Post "1" --> "*" TraducaoDePost
    Discussion "1" --> "*" TraducaoDeTitulo
    Idioma "1" --> "*" TraducaoDePost
    Idioma "1" --> "*" TraducaoDeTitulo
    Discussion "1" --> "*" VisualizacaoDeTopico
    User "0..1" --> "*" VisualizacaoDeTopico
    Discussion "1" --> "*" VisualizacoesPorDia
    User "1" --> "*" VisitaDoUsuario
    Discussion "1" --> "*" MeToo
    User "1" --> "*" MeToo
```

## Tabelas de domínio

Listas fixas viram classes de domínio (`code`, `name`, `position`): `Idioma`, `TipoDeEvento`, `StatusDeConvidado`, `TipoDeRelato`, `StatusDeRelato`, `TipoDeDistintivo`, `AgrupamentoDeDistintivo`, `TipoDeCanal`. Cada uma é referenciada por um atributo de texto das classes acima (por exemplo `Evento.tipo`, `ConviteDeEvento.status`).

## Legenda

- `~atributo~` entre til: atributo derivado guardado como **cache** (recalculável por `canela:reconcile-counters`).
- Nomes em português; as tabelas correspondentes têm prefixo `canela_` e nomes em inglês, conforme o modelo lógico.
- Mensagens diretas (`Dialog`) pertencem ao `flarum/messages`; o Canela só acrescenta título, grupo, arquivamento e contagem de visualizações a elas.
