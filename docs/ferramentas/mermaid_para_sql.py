# -*- coding: utf-8 -*-
"""Converte os blocos erDiagram de docs/modelo-logico.md em docs/ferramentas/esquema.sql (MySQL),
que o MySQL Workbench importa por engenharia reversa (docs/ferramentas/workbench_modelo.py).
Uso, na raiz do repositório: python -I docs/ferramentas/mermaid_para_sql.py"""
import os
import re

AQUI = os.path.dirname(os.path.abspath(__file__))
MD = os.path.join(AQUI, '..', 'modelo-logico.md')
TIPOS = {'int': 'INT UNSIGNED', 'bigint': 'BIGINT UNSIGNED', 'string': 'VARCHAR(255)', 'mediumtext': 'MEDIUMTEXT',
         'text': 'TEXT', 'datetime': 'DATETIME', 'date': 'DATE', 'bool': 'TINYINT(1)', 'tinyint': 'TINYINT',
         'char': 'CHAR(64)', 'json': 'JSON'}
USUARIO = ('user_id', 'actor_id', 'created_by_id', 'granted_by_id', 'pinned_by_id')
FIXOS = {'discussion_id': 'discussions', 'post_id': 'posts', 'tag_id': 'tags', 'badge_id': 'canela_badges',
         'channel_id': 'canela_chat_channels', 'conversation_id': 'canela_ai_conversations', 'event_id': 'canela_events',
         'invite_id': 'canela_invites', 'original_message_id': 'canela_chat_messages', 'template_id': 'canela_templates',
         'thread_id': 'canela_chat_threads'}
CORE = ['users', 'discussions', 'posts', 'tags']

texto = open(MD, encoding='utf-8').read()
tabelas = {}
for m in re.finditer(r'^    (\w+) \{\n(.*?)^    \}', texto, re.S | re.M):
    cols = []
    for linha in m.group(2).splitlines():
        p = re.match(r'\s+(\w+) (\w+)((?: (?:PK|FK|UK)(?:,)?)*)\s*(?:"(.*)")?', linha)
        if p:
            cols.append((p.group(1), p.group(2), p.group(3), p.group(4) or ''))
    tabelas[m.group(1)] = cols

saida = ['CREATE SCHEMA IF NOT EXISTS canela DEFAULT CHARACTER SET utf8mb4;', 'USE canela;', '']
for c in CORE:
    saida.append(f'CREATE TABLE {c} (id INT UNSIGNED NOT NULL AUTO_INCREMENT, PRIMARY KEY (id)) ENGINE=InnoDB;')
saida.append('')
fks = []
for nome, cols in tabelas.items():
    pks = [c for t, c, f, _ in cols if 'PK' in f]
    linhas = []
    for t, c, f, com in cols:
        auto = ' AUTO_INCREMENT' if c == 'id' and t in ('int', 'bigint') else ''
        nulo = ' NULL' if 'nul' in com else (' NOT NULL' if c in pks else ' NULL')
        linhas.append(f'  `{c}` {TIPOS.get(t, "VARCHAR(255)")}{nulo if not auto else " NOT NULL"}{auto}')
        alvo = None
        if 'FK' in f:
            alvo = 'users' if c in USUARIO else FIXOS.get(c)
            if c == 'message_id':
                alvo = 'canela_ai_messages' if nome.startswith('canela_ai_') else 'canela_chat_messages'
        if alvo and (alvo in tabelas or alvo in CORE) and alvo != nome:
            fks.append((nome, c, alvo))
    if pks:
        linhas.append('  PRIMARY KEY (' + ', '.join(f'`{p}`' for p in pks) + ')')
    saida.append(f'CREATE TABLE `{nome}` (\n' + ',\n'.join(linhas) + '\n) ENGINE=InnoDB;\n')
for i, (t, c, alvo) in enumerate(fks):
    saida.append(f'ALTER TABLE `{t}` ADD CONSTRAINT `fk_{t}_{c}` FOREIGN KEY (`{c}`) REFERENCES `{alvo}` (`id`);')

with open(os.path.join(AQUI, 'esquema.sql'), 'w', encoding='utf-8') as f:
    f.write('\n'.join(saida) + '\n')
print(len(tabelas), 'tabelas,', len(fks), 'chaves estrangeiras')
