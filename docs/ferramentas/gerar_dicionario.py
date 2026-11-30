# -*- coding: utf-8 -*-
"""Gera docs/dicionario-de-dados.md a partir de schema.json (extrair_schema.php) e dos comentários das migrations."""
import json, os, re, glob

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
S = json.load(open(os.path.join(AQUI, 'schema.json'), encoding='utf-8'))['tabelas']

# Colunas que as stubs do core já tinham (não são do Canela).
STUB = {'users': {'id', 'username', 'email', 'avatar_url'}, 'discussions': {'id', 'title', 'comment_count', 'participant_count'},
        'posts': {'id', 'discussion_id', 'content'}, 'tags': {'id', 'name'}}

D = {
 'id': 'Identificador (chave primária).', 'created_at': 'Data e hora de criação.', 'updated_at': 'Data e hora da última alteração.',
 'deleted_at': 'Data e hora da exclusão lógica (nulo = ativo).', 'viewed_at': 'Data e hora da visualização.',
 'visited_at': 'Data e hora da visita.', 'last_viewed_at': 'Data e hora da última visualização.', 'granted_at': 'Data e hora da concessão.',
 'edited_at': 'Data e hora da última edição.', 'expires_at': 'Data e hora de expiração.', 'starts_at': 'Início do evento.', 'ends_at': 'Fim do evento.',
 'due_at': 'Prazo previsto.', 'reminder_at': 'Momento do lembrete.', 'reminded_at': 'Quando o lembrete foi enviado.', 'reminded_start': 'Quando o aviso de início foi enviado.',
 'recurrence': 'Regra de recorrência do evento.', 'recurrence_until': 'Data final da recorrência.', 'last_viewed_pins_at': 'Última vez que o usuário viu os pins do canal.',
 'summary_updated_at': 'Quando o resumo foi gerado pela última vez.', 'gist_updated_at': 'Quando o gist foi gerado pela última vez.',
 'user_id': 'Usuário (FK para users).', 'actor_id': 'Usuário que executou a ação (FK para users).', 'target_user_id': 'Usuário-alvo (FK para users).',
 'created_by_id': 'Usuário criador (FK para users).', 'deleted_by_id': 'Usuário que excluiu (FK para users).', 'granted_by_id': 'Usuário que concedeu (FK para users).',
 'pinned_by_id': 'Usuário que fixou a mensagem (FK para users).', 'last_editor_id': 'Último usuário a editar (FK para users).',
 'discussion_id': 'Tópico (FK para discussions).', 'post_id': 'Post (FK para posts).', 'tag_id': 'Tag (FK para tags).', 'target_group_id': 'Grupo-alvo (FK para groups).',
 'badge_id': 'Distintivo (FK para canela_badges).', 'channel_id': 'Canal de chat (FK para canela_chat_channels).', 'chat_channel_id': 'Canal de chat vinculado (FK para canela_chat_channels).',
 'thread_id': 'Thread do chat (FK para canela_chat_threads).', 'message_id': 'Mensagem (FK para a tabela de mensagens do chat).', 'last_message_id': 'Última mensagem (FK).',
 'last_read_message_id': 'Última mensagem lida pelo usuário (FK).', 'original_message_id': 'Mensagem original que deu origem à thread (FK).', 'in_reply_to_id': 'Mensagem respondida (FK).',
 'conversation_id': 'Conversa com a IA (FK para canela_ai_conversations).', 'invite_id': 'Convite (FK para canela_invites).', 'event_id': 'Evento (FK para canela_events).',
 'template_id': 'Modelo de tópico (FK para canela_templates).', 'dialog_id': 'Conversa privada do Flarum (FK para dialogs).', 'dialog_message_id': 'Mensagem privada do Flarum.',
 'name': 'Nome.', 'title': 'Título.', 'slug': 'Identificador legível usado em URLs.', 'description': 'Descrição.', 'long_description': 'Descrição detalhada.',
 'code': 'Código estável (chave natural da tabela de domínio ou do registro).', 'icon': 'Ícone (classe FontAwesome ou emoji).', 'emoji': 'Emoji.', 'image_url': 'URL da imagem.',
 'position': 'Ordem de exibição.', 'type': 'Tipo.', 'kind': 'Categoria (FK para a tabela de domínio ou valor controlado).', 'status': 'Situação (FK para a tabela de domínio ou valor controlado).',
 'enabled': 'Indica se o registro está ativo.', 'listable': 'Indica se aparece nas listagens públicas.', 'system': 'Indica registro criado pelo sistema (não editável).',
 'required': 'Indica obrigatoriedade.', 'muted': 'Indica notificações silenciadas.', 'following': 'Indica que o usuário acompanha o item.', 'starred': 'Indica item marcado como favorito.',
 'manual_grant': 'Permite concessão manual pelo administrador.', 'multiple_grant': 'Permite conceder o mesmo distintivo mais de uma vez.', 'grouping': 'Agrupamento do distintivo (FK para canela_badge_groupings).',
 'content': 'Conteúdo em texto.', 'content_html': 'Conteúdo renderizado em HTML.', 'cooked': 'Conteúdo já processado (HTML) para exibição.', 'html': 'Conteúdo HTML.', 'body': 'Corpo do texto.',
 'message': 'Texto da mensagem.', 'summary': 'Texto do resumo.', 'gist': 'Resumo curto (gist) do tópico.', 'data': 'Dados serializados em JSON.', 'fields': 'Campos do modelo, serializados em JSON.',
 'tools': 'Ferramentas usadas na resposta, em JSON.', 'context': 'Contexto da ocorrência.', 'reason': 'Motivo.', 'admin_note': 'Anotação interna da administração.',
 'current_text': 'Texto atual (antes da sugestão).', 'suggested_text': 'Texto sugerido pela IA.', 'role': 'Papel do emissor (usuário ou assistente).', 'persona': 'Persona usada pelo assistente.',
 'locale': 'Código do idioma (FK para canela_locales).', 'source_locale': 'Idioma de origem (FK para canela_locales).', 'source': 'Origem do dado.', 'source_hash': 'Hash do texto de origem (detecta mudança).',
 'digest': 'Hash do conteúdo, usado para saber se mudou.', 'model': 'Modelo de IA usado.', 'summary_model': 'Modelo de IA que gerou o resumo.', 'vector': 'Vetor de embedding (binário).',
 'input_tokens': 'Tokens de entrada consumidos.', 'output_tokens': 'Tokens de saída consumidos.', 'requests': 'Quantidade de requisições.', 'day': 'Dia da contagem.', 'date': 'Data da contagem.',
 'url': 'URL.', 'url_hash': 'Hash da URL (índice único sem estourar o limite de chave).', 'endpoint': 'URL do endpoint de push.', 'endpoint_hash': 'Hash do endpoint (índice único).',
 'public_key': 'Chave pública da assinatura push.', 'auth_token': 'Segredo de autenticação da assinatura push.', 'mobile': 'Indica dispositivo móvel.', 'ip_hash': 'Hash de IP + navegador (nunca o IP puro).',
 'path': 'Caminho do arquivo no disco.', 'full_path': 'Caminho completo (hierarquia) do canal.', 'region_path': 'Caminho da região/pasta do canal.', 'original_name': 'Nome original do arquivo enviado.',
 'mime': 'Tipo MIME do arquivo.', 'size': 'Tamanho em bytes.', 'width': 'Largura em pixels.', 'height': 'Altura em pixels.', 'direct_key': 'Chave única da conversa direta (par de usuários).',
 'allow_channel_wide_mentions': 'Permite @todos no canal.', 'allow_title': 'Permite título nas threads do canal.', 'auto_join': 'Entrada automática de novos membros.', 'chat_enabled': 'Chat habilitado para o item.',
 'threading_enabled': 'Threads habilitadas no canal.', 'notification_level': 'Nível de notificação escolhido.', 'posts_read': 'Posts lidos pelo usuário no tópico.', 'time_read': 'Tempo de leitura acumulado (segundos).',
 'location': 'Local do evento.', 'timezone': 'Fuso horário.', 'max_attendees': 'Limite de participantes.', 'max_redemptions': 'Limite de usos do convite.', 'revision': 'Número da revisão do post.',
 'draft_key': 'Chave do rascunho (contexto de composição).', 'anonymous_views': 'CACHE: visualizações de visitantes no dia.', 'logged_in_views': 'CACHE: visualizações de usuários logados no dia.',
 'going_count': 'CACHE: participantes confirmados (derivado de canela_event_invitees).', 'interested_count': 'CACHE: interessados (derivado de canela_event_invitees).',
 'not_going_count': 'CACHE: recusas (derivado de canela_event_invitees).', 'redemption_count': 'CACHE: usos do convite (derivado de canela_invite_redemptions).',
 'messages_count': 'CACHE: mensagens do canal (derivado de canela_chat_messages).', 'user_count': 'CACHE: membros do canal (derivado de canela_chat_memberships).',
 'replies_count': 'CACHE: respostas da thread (derivado de canela_chat_messages).', 'message_count': 'Mensagens da conversa (não recalculável pelo comando de reconciliação).',
 'summary_post_count': 'Posts do tópico quando o resumo foi gerado (retrato do momento).', 'summary_post_number': 'Número do último post coberto pelo resumo.', 'gist_post_number': 'Número do último post coberto pelo gist.',
 'canela_view_count': 'CACHE: visualizações do tópico (não recalculável: canela_topic_views guarda só pares distintos e é podada).',
 'canela_assignee_id': 'Usuário responsável pelo tópico (FK para users).', 'canela_notice': 'Aviso fixado exibido no post.', 'canela_notice_since': 'Desde quando o aviso está ativo.',
 'canela_bio': 'Biografia do perfil.', 'canela_location': 'Localização informada no perfil.', 'canela_website': 'Site pessoal.', 'canela_title': 'Título/cargo exibido no perfil.',
 'canela_status_emoji': 'Emoji do status.', 'canela_status_text': 'Texto do status.', 'canela_status_until': 'Quando o status expira.', 'canela_cover_url': 'Imagem de capa do perfil (arquivo ou URL).',
 'canela_card_bg_url': 'Imagem de fundo do cartão do usuário.', 'canela_birthday': 'Data de nascimento (a idade é calculada, não guardada).', 'canela_trust_level': 'Nível de confiança do usuário.',
 'canela_trust_level_locked': 'Impede o recálculo automático do nível.', 'canela_trust_level_at': 'Quando o nível foi definido.', 'view_count': 'CACHE de visualizações.',
}
CACHE_NOTA = 'CACHE'


def objetivo(tabela):
    """Primeiro parágrafo do comentário da migration que cria a tabela."""
    for arq in sorted(glob.glob(os.path.join(RAIZ, 'migrations', '*.php'))):
        txt = open(arq, encoding='utf-8', errors='replace').read()
        if re.search(r"createTable\(\s*'%s'" % tabela, txt) or re.search(r"create\('%s'" % tabela, txt):
            m = re.search(r'/\*\s*\n((?: \*.*\n)+?) \*/\s*\n(?:return|\$)', txt.replace('/*\n * This file', '/*\n * This file'))
            blocos = re.findall(r'/\*\n((?: \*[^\n]*\n)+) \*/', txt)
            for b in blocos:
                if 'This file is part of' in b:
                    continue
                linhas = [re.sub(r'^ \* ?', '', l) for l in b.strip('\n').split('\n')]
                par = []
                for l in linhas:
                    if not l.strip():
                        break
                    par.append(l.strip())
                return ' '.join(par)
    return ''


def desc(tab, c):
    n = c['nome']
    if n in D:
        return D[n]
    return '—'


def chave(tab, c, fks):
    r = []
    if c['chave'] == 'PRI':
        r.append('PK')
    if any(f['coluna'] == c['nome'] for f in fks):
        r.append('FK')
    if c['chave'] == 'UNI':
        r.append('UQ')
    return ', '.join(r) or '—'


def fkdest(c, fks):
    for f in fks:
        if f['coluna'] == c['nome']:
            return f"{f['tabela']}.{f['ref']}"
    return ''


def principal(nome):
    return nome


saida = ['# Dicionário de dados do Canela', '',
         'Gerado por `docs/ferramentas/gerar_dicionario.py` a partir das migrations reais (rodadas num MariaDB descartável por `extrair_schema.php`): tipos, nulabilidade, chaves e FKs são os do banco, não deduzidos.',
         '', 'Legenda: **PK** chave primária · **FK** chave estrangeira · **UQ** índice único (primeira coluna) · **Nulo** aceita NULL · colunas marcadas **CACHE** são contadores derivados, recalculados por `php flarum canela:reconcile-counters` (RAM-35).',
         '', 'Tabelas do core do Flarum (`users`, `discussions`, `posts`, `tags`) só aparecem com as colunas que o Canela acrescenta.', '']
sem = []
core_extra = []
n_tab = 0
for nome, t in S.items():
    if t['core'] and nome not in STUB:
        continue
    cols = [c for c in t['colunas'] if not (t['core'] and c['nome'] in STUB[nome])]
    if t['core'] and not cols:
        continue
    n_tab += 1
    saida.append(f'## `{nome}`' + (' (core, colunas acrescentadas)' if t['core'] else ''))
    obj = objetivo(nome) if not t['core'] else 'Tabela do core do Flarum; o Canela só acrescenta as colunas abaixo (ver `profile_add_user_columns` e `stats_add_view_count_to_discussions`).'
    if obj:
        saida += ['', obj]
    saida += ['', '| Coluna | Tipo | Nulo | Chave | Padrão | Descrição |', '|---|---|---|---|---|---|']
    for c in cols:
        d = desc(nome, c)
        if d == '—':
            sem.append(f'{nome}.{c["nome"]}')
        dest = fkdest(c, t['fks'])
        if dest:
            d = f'{d.split(" (FK")[0].rstrip(".")}. Referencia `{dest}`.' if d != '—' else f'Referencia `{dest}`.'
        pad = '' if c['padrao'] is None else f"`{c['padrao']}`"
        ex = ' (auto)' if 'auto_increment' in c['extra'] else ''
        saida.append(f"| `{c['nome']}` | {c['tipo']}{ex} | {'sim' if c['nulo'] else 'não'} | {chave(nome, c, t['fks'])} | {pad} | {d} |")
    saida.append('')
open(os.path.join(RAIZ, 'docs', 'dicionario-de-dados.md'), 'w', encoding='utf-8').write('\n'.join(saida))
print(n_tab, 'tabelas; sem descrição:', sem)
