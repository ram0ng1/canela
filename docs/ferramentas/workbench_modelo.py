# -*- coding: utf-8 -*-
# Executado DENTRO do MySQL Workbench 8.0 (mesmo método do TCC):
#   "C:\Program Files\MySQL\MySQL Workbench 8.0 CE\MySQLWorkbench.exe" --run-script docs\ferramentas\workbench_modelo.py --quit-when-done
# Importa docs/ferramentas/esquema.sql (gerado por mermaid_para_sql.py), monta o diagrama EER em grade
# e grava docs/modelo_logico.mwb e docs/modelo_logico_workbench.png. Andamento em docs/ferramentas/workbench.log.
import os
import traceback

import grt

BASE = r'C:\Users\Ramon\Documents\Paperclip\data\instances\default\projects\50463492-8f91-404e-b9c5-bb67298489f5\8efbfdba-89cc-4390-a4fc-9f85896fa4ec\canela\docs'
SQL = os.path.join(BASE, 'ferramentas', 'esquema.sql')
log = open(os.path.join(BASE, 'ferramentas', 'workbench.log'), 'w')


def anota(*p):
    log.write(' '.join(str(x) for x in p) + '\n')
    log.flush()


try:
    if grt.root.wb.doc is None:
        grt.modules.Workbench.newDocument()
    modelo = grt.root.wb.doc.physicalModels[0]
    catalogo = modelo.catalog
    anota('parse:', grt.modules.MysqlSqlFacade.parseSqlScriptFile(catalogo, SQL))
    esquema = [s for s in catalogo.schemata if len(s.tables)][0]
    esquema.name = 'canela'
    diagrama = modelo.addNewDiagram(False)
    diagrama.name = 'Canela - modelo logico'
    colunas, passo_x, passo_y = 6, 330, 420
    nucleo = ['users', 'discussions', 'posts', 'tags']
    ordem = nucleo + sorted(t.name for t in esquema.tables if t.name not in nucleo)
    por_nome = {t.name: t for t in esquema.tables}
    for i, nome in enumerate(ordem):
        fig = diagrama.placeTable(por_nome[nome], 40 + (i % colunas) * passo_x, 40 + (i // colunas) * passo_y)
        fig.color = '#98BFDA'
    anota('figuras:', len(diagrama.figures), 'conexoes:', len(diagrama.connections))
    grt.modules.Workbench.saveModelAs(os.path.join(BASE, 'modelo_logico.mwb'))
    anota('modelo salvo')
    try:
        grt.modules.Workbench.exportPNG(os.path.join(BASE, 'modelo_logico_workbench.png'))
        anota('png exportado')
    except Exception as e:
        anota('falhou png', e)
    anota('fim')
except Exception:
    anota('ERRO', traceback.format_exc())
finally:
    log.close()
