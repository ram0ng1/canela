# -*- coding: utf-8 -*-
"""Gera os processos do Canela em BPMN 2.0 (notação do Bizagi Modeler), no mesmo formato do TCC
(TCC_Ramon_Arthur/ferramentas/bpmn.py). Uso, na raiz do repositório: python docs/ferramentas/bpmn.py
Saída: docs/bpmn/<nome>.bpmn (abre no Bizagi Modeler)."""
import os
from xml.sax.saxutils import quoteattr

PASSO, ALTURA_RAIA, MARGEM = 165, 170, 95
TAM = {'tarefa': (140, 84), 'inicio': (36, 36), 'fim': (36, 36), 'decisao': (50, 50)}
TAG = {'tarefa': 'task', 'inicio': 'startEvent', 'fim': 'endEvent', 'decisao': 'exclusiveGateway'}


def calcula(nos, fluxos):
    colunas = max(n[4] for n in nos) + 1
    largura = MARGEM + colunas * PASSO + 20
    pos, tipos = {}, {n[0]: n[1] for n in nos}
    for nid, tipo, _, raia, col, dy in nos:
        w, h = TAM[tipo]
        cx = 30 + MARGEM + col * PASSO + 70
        cy = raia * ALTURA_RAIA + ALTURA_RAIA / 2 + dy
        pos[nid] = (cx - w / 2, cy - h / 2, w, h)
    caminhos = []
    for de, para, _ in fluxos:
        ox, oy, ow, oh = pos[de]
        dx, dy, dw, dh = pos[para]
        y1, y2 = oy + oh / 2, dy + dh / 2
        if tipos[de] == 'decisao' and abs(y1 - y2) > 10:
            xc = ox + ow / 2
            caminhos.append([(xc, oy + oh if y2 > y1 else oy), (xc, y2), (dx, y2)])
        elif dx > ox + ow:
            x1, x2, meio = ox + ow, dx, dx - 16
            caminhos.append([(x1, y1), (x2, y2)] if abs(y1 - y2) < 1 else [(x1, y1), (meio, y1), (meio, y2), (x2, y2)])
        else:
            desce = y2 > y1
            x1, x2 = ox + ow / 2, dx + dw / 2
            ym = (oy + oh + dy) / 2 if desce else (oy + dy + dh) / 2
            caminhos.append([(x1, oy + oh if desce else oy), (x1, ym), (x2, ym), (x2, dy if desce else dy + dh)])
    return largura, pos, caminhos


def bpmn(nome_pool, raias, nos, fluxos):
    largura, pos, caminhos = calcula(nos, fluxos)
    x = ['<?xml version="1.0" encoding="UTF-8"?>',
         '<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI" '
         'xmlns:dc="http://www.omg.org/spec/DD/20100524/DC" xmlns:di="http://www.omg.org/spec/DD/20100524/DI" '
         'id="Definicoes" targetNamespace="http://canela.ramonguilherme.com.br">',
         '  <collaboration id="Colaboracao">',
         f'    <participant id="Pool" name={quoteattr(nome_pool)} processRef="Processo"/>',
         '  </collaboration>', '  <process id="Processo" isExecutable="false">', '    <laneSet id="Raias">']
    for i, nome in enumerate(raias):
        x.append(f'      <lane id="Raia{i}" name={quoteattr(nome)}>')
        x += [f'        <flowNodeRef>{n[0]}</flowNodeRef>' for n in nos if n[3] == i]
        x.append('      </lane>')
    x.append('    </laneSet>')
    for nid, tipo, rotulo, *_ in nos:
        x.append(f'    <{TAG[tipo]} id="{nid}" name={quoteattr(rotulo)}/>')
    for i, (de, para, rotulo) in enumerate(fluxos):
        nome = f' name={quoteattr(rotulo)}' if rotulo else ''
        x.append(f'    <sequenceFlow id="Fluxo{i}" sourceRef="{de}" targetRef="{para}"{nome}/>')
    x += ['  </process>', '  <bpmndi:BPMNDiagram id="Diagrama">', '    <bpmndi:BPMNPlane id="Plano" bpmnElement="Colaboracao">',
          f'      <bpmndi:BPMNShape id="Pool_di" bpmnElement="Pool" isHorizontal="true"><dc:Bounds x="0" y="0" width="{largura + 30}" height="{len(raias) * ALTURA_RAIA}"/></bpmndi:BPMNShape>']
    for i in range(len(raias)):
        x.append(f'      <bpmndi:BPMNShape id="Raia{i}_di" bpmnElement="Raia{i}" isHorizontal="true"><dc:Bounds x="30" y="{i * ALTURA_RAIA}" width="{largura}" height="{ALTURA_RAIA}"/></bpmndi:BPMNShape>')
    for nid, *_ in nos:
        px, py, w, h = pos[nid]
        x.append(f'      <bpmndi:BPMNShape id="{nid}_di" bpmnElement="{nid}"><dc:Bounds x="{px:.0f}" y="{py:.0f}" width="{w}" height="{h}"/></bpmndi:BPMNShape>')
    for i, c in enumerate(caminhos):
        pts = ''.join(f'<di:waypoint x="{a:.0f}" y="{b:.0f}"/>' for a, b in c)
        x.append(f'      <bpmndi:BPMNEdge id="Fluxo{i}_di" bpmnElement="Fluxo{i}">{pts}</bpmndi:BPMNEdge>')
    x += ['    </bpmndi:BPMNPlane>', '  </bpmndi:BPMNDiagram>', '</definitions>']
    return '\n'.join(x) + '\n'


# nó: (id, tipo, rótulo, raia, coluna, deslocamento_y); fluxo: (de, para, rótulo)
PROCESSOS = {
    'relatar_problema': (
        'Relatar problema (UC13)', ['Membro', 'Sistema', 'Administrador'],
        [('i', 'inicio', 'Membro vê um problema', 0, 0, 0), ('marcar', 'tarefa', 'Marcar a área e descrever', 0, 1, 0),
         ('capturar', 'tarefa', 'Capturar a tela e o contexto da página', 1, 2, 0), ('gravar', 'tarefa', 'Gravar o relato com status "novo"', 1, 3, 0),
         ('analisar', 'tarefa', 'Analisar o relato no painel', 2, 4, 0), ('d', 'decisao', 'Procede?', 2, 5, 0),
         ('resolver', 'tarefa', 'Marcar como resolvido', 2, 6, -40), ('descartar', 'tarefa', 'Marcar como descartado', 2, 6, 40),
         ('f1', 'fim', 'Relato resolvido', 2, 7, -40), ('f2', 'fim', 'Relato descartado', 2, 7, 40)],
        [('i', 'marcar', ''), ('marcar', 'capturar', ''), ('capturar', 'gravar', ''), ('gravar', 'analisar', ''), ('analisar', 'd', ''),
         ('d', 'resolver', 'sim'), ('d', 'descartar', 'não'), ('resolver', 'f1', ''), ('descartar', 'f2', '')]),
    'conversar_com_ia': (
        'Conversar com a IA (UC15)', ['Membro', 'Sistema', 'Provedor de IA'],
        [('i', 'inicio', 'Membro faz uma pergunta', 0, 0, 0), ('enviar', 'tarefa', 'Enviar a mensagem', 0, 1, 0),
         ('limite', 'decisao', 'Dentro do limite diário?', 1, 2, 0), ('recusar', 'tarefa', 'Recusar e avisar', 1, 3, 40),
         ('chamar', 'tarefa', 'Montar o contexto e chamar o modelo', 1, 3, -40), ('gerar', 'tarefa', 'Gerar a resposta (usa ferramentas se preciso)', 2, 4, 0),
         ('gravar', 'tarefa', 'Gravar as mensagens e somar o uso', 1, 5, 0), ('ler', 'tarefa', 'Ler a resposta em fluxo', 0, 6, 0),
         ('f1', 'fim', 'Resposta entregue', 0, 7, 0), ('f2', 'fim', 'Pedido recusado', 1, 4, 40)],
        [('i', 'enviar', ''), ('enviar', 'limite', ''), ('limite', 'chamar', 'sim'), ('limite', 'recusar', 'não'), ('chamar', 'gerar', ''),
         ('gerar', 'gravar', ''), ('gravar', 'ler', ''), ('ler', 'f1', ''), ('recusar', 'f2', '')]),
    'reconciliar_contadores': (
        'Reconciliar contadores (UC20)', ['Agendador ou administrador', 'Sistema'],
        [('i', 'inicio', 'Domingo 04:00 ou execução manual', 0, 0, 0), ('exec', 'tarefa', 'Executar canela:reconcile-counters', 0, 1, 0),
         ('contar', 'tarefa', 'Contar a origem de cada contador', 1, 2, 0), ('d', 'decisao', 'Diferente do cache?', 1, 3, 0),
         ('corrigir', 'tarefa', 'Corrigir o contador (se não for --dry-run)', 1, 4, -40), ('relatar', 'tarefa', 'Listar o que mudou', 1, 5, 0),
         ('f', 'fim', 'Contadores consistentes', 0, 6, 0)],
        [('i', 'exec', ''), ('exec', 'contar', ''), ('contar', 'd', ''), ('d', 'corrigir', 'sim'), ('d', 'relatar', 'não'),
         ('corrigir', 'relatar', ''), ('relatar', 'f', '')]),
}

if __name__ == '__main__':
    saida = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'bpmn')
    os.makedirs(saida, exist_ok=True)
    for nome, (pool, raias, nos, fluxos) in PROCESSOS.items():
        with open(os.path.join(saida, nome + '.bpmn'), 'w', encoding='utf-8') as f:
            f.write(bpmn(pool, raias, nos, fluxos))
        print('gerado', nome)
