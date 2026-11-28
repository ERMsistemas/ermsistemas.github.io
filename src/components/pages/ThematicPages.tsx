import React, { useState } from 'react';
import {
  AMBIENTE_ESCOLAR_GUIA,
  CONTROLE_PARENTAL_FAIXAS,
  FUNCIONAMENTO_EXECUTIVO_DICAS,
  PortalPageId,
} from '../../data/pagesData';
import { DIREITOS, MARCOS } from '../../data/portalData';

interface ThematicPagesProps {
  pageId: PortalPageId;
  onOpenRoute: (route: string) => void;
  onOpenAiChat: (prompt?: string) => void;
  onToast: (msg: string) => void;
  onRecordInteraction: (pageId: PortalPageId) => void;
}

export const ThematicPages: React.FC<ThematicPagesProps> = ({
  pageId,
  onOpenRoute,
  onOpenAiChat,
  onToast,
  onRecordInteraction,
}) => {
  const [selectedMarcoId, setSelectedMarcoId] = useState(MARCOS[2]?.id || '2a');
  const [criseFase, setCriseFase] = useState<'antes' | 'durante' | 'depois'>('durante');
  const [tdahChecks, setTdahChecks] = useState<Record<number, boolean>>({});
  const [escolaChecks, setEscolaChecks] = useState<Record<number, boolean>>({});

  if (pageId === 'desenvolvimento-infantil') {
    const activeMarco = MARCOS.find((m) => m.id === selectedMarcoId) || MARCOS[0];
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="widget">
          <h3>Selecione a idade da criança (Revisão CDC)</h3>
          <p className="sub">
            Critérios baseados no que 75% ou mais das crianças já realizam em cada etapa, facilitando a observação precoce sem esperar para ver.
          </p>
          <div className="chips">
            {MARCOS.map((m) => (
              <button
                key={m.id}
                type="button"
                className="chip"
                aria-pressed={activeMarco.id === m.id}
                onClick={() => {
                  setSelectedMarcoId(m.id);
                  onRecordInteraction('desenvolvimento-infantil');
                }}
              >
                {m.e} {m.nome}
              </button>
            ))}
          </div>
        </div>

        <div className="two">
          <div className="idade-card">
            <h3>
              <span>{activeMarco.e}</span>
              <span>O que costuma aparecer em {activeMarco.nome}</span>
            </h3>
            {(Object.entries(activeMarco.itens) as Array<[string, string[]]>).map(([grupo, lista]) => (
              <div key={grupo}>
                <h3>{grupo}</h3>
                <ul>
                  {lista.map((item: string, idx: number) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
            <div className="idade-card alerta">
              <h3>⚠️ Sinais que merecem conversa com a equipe</h3>
              <ul>
                {activeMarco.alerta.map((al, idx) => (
                  <li key={idx}>{al}</li>
                ))}
              </ul>
              <p className="nota">
                Sinais isolados não fecham diagnóstico, mas observar cedo permite iniciar apoio no melhor momento do desenvolvimento.
              </p>
            </div>

            <div className="widget" style={{ background: 'var(--mint-l)' }}>
              <h3>📄 Aprofundar e agir</h3>
              <p className="sub" style={{ color: 'var(--ink)' }}>
                Consulte o estudo completo sobre marcos do desenvolvimento ou use as brincadeiras para estimular em casa.
              </p>
              <div className="btns">
                <button
                  type="button"
                  className="btn mint sm"
                  onClick={() => onOpenRoute('estudo:est-cdc-marcos')}
                >
                  📄 Estudo CDC completo
                </button>
                <button
                  type="button"
                  className="btn light sm"
                  onClick={() => onOpenRoute('artigo:aprender')}
                >
                  🍎 Aprender brincando
                </button>
                <button
                  type="button"
                  className="btn ghost sm"
                  disabled onClick={() =>
                    onOpenAiChat(
                      `Quais estímulos diários ajudam uma criança de ${activeMarco.nome} no desenvolvimento?`
                    )
                  }
                >
                  🤖 IA em preparação
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (pageId === 'autismo') {
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="two">
          <div className="widget">
            <h3>🧩 Compreendendo o Espectro (TEA)</h3>
            <p className="sub">
              Cada pessoa autista possui um perfil único de comunicação, interesses e processamento sensorial. O foco do apoio é autonomia, respeito e redução de sobrecargas.
            </p>
            <div className="btns">
              <button type="button" className="btn lav sm" onClick={() => onOpenRoute('artigo:tea')}>
                📖 Ler: Autismo e espectro
              </button>
              <button
                type="button"
                className="btn sky sm"
                onClick={() => onOpenRoute('artigo:diagnostico')}
              >
                🧭 Recebi o diagnóstico
              </button>
              <button
                type="button"
                className="btn mint sm"
                onClick={() => onOpenRoute('artigo:sensorial')}
              >
                🎧 Mundo intenso (sensorial)
              </button>
            </div>
          </div>

          <div className="widget" style={{ background: 'var(--lav-l)' }}>
            <h3>🗣️ Comunicação Alternativa (CAA) não atrasa a fala</h3>
            <p className="sub" style={{ color: 'var(--ink)' }}>
              Revisões científicas (ASHA) confirmam: usar pranchas com figuras diminui a frustração e estimula novas vocalizações quando acompanhado da fala do adulto.
            </p>
            <div className="btns">
              <button
                type="button"
                className="btn lav sm"
                onClick={() => onOpenRoute('crianca:prancha')}
              >
                🗣️ Abrir Prancha que fala
              </button>
              <button
                type="button"
                className="btn light sm"
                onClick={() => onOpenRoute('estudo:est-caa-fala')}
              >
                📄 Ver estudo técnico (CAA)
              </button>
              <button
                type="button"
                className="btn light sm"
                onClick={() => onOpenRoute('estudo:est-aba-naturalistica')}
              >
                📄 ABA Naturalística
              </button>
            </div>
          </div>
        </div>

        <div className="widget">
          <h3>🧰 Recursos práticos para usar hoje em casa</h3>
          <div className="grid" style={{ marginTop: 12 }}>
            <button type="button" className="card" onClick={() => onOpenRoute('crianca:rotina')}>
              <span className="ico" style={{ background: 'var(--sun-l)' }}>🗓️</span>
              <h3>Rotina visual</h3>
              <p>Antecipe as etapas do dia com figuras e diminua a ansiedade nas transições.</p>
            </button>
            <button type="button" className="card" onClick={() => onOpenRoute('crianca:historias')}>
              <span className="ico" style={{ background: 'var(--coral-l)' }}>📖</span>
              <h3>Histórias sociais</h3>
              <p>Prepare a criança antes de médico, dentista, corte de cabelo ou escola.</p>
            </button>
            <button type="button" className="card" onClick={() => onOpenRoute('pagina:inclusao')}>
              <span className="ico" style={{ background: 'var(--sky-l)' }}>🪪</span>
              <h3>CIPTEA e Lei 12.764/12</h3>
              <p>Conheça os documentos, atendimento prioritário e direitos escolares.</p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (pageId === 'tdah') {
    const itensChecklist = [
      'Escolher horário e mesa fixa sem TV ou brinquedos no campo visual',
      'Dar 1 instrução curta por vez olhando nos olhos da criança',
      'Usar o Timer Visual em blocos de 10 a 20 min com pausa de movimento',
      'Começar a tarefa pelo item mais fácil para ganhar ritmo',
      'Elogiar o esforço específico logo após concluir cada bloco',
    ];
    const doneCount = Object.values(tdahChecks).filter(Boolean).length;

    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="grid">
          {FUNCIONAMENTO_EXECUTIVO_DICAS.map((d) => (
            <div key={d.titulo} className="widget">
              <div style={{ fontSize: '2rem', marginBottom: 6 }}>{d.e}</div>
              <h3>{d.titulo}</h3>
              <p style={{ margin: '6px 0 0', color: 'var(--muted)' }}>{d.comoAjuda}</p>
            </div>
          ))}
        </div>

        <div className="two">
          <div className="widget">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <h3>✅ Checklist diário de apoio executivo</h3>
              <span className="meta-inline tabular-nums" style={{ marginTop: 0 }}>
                <span>{doneCount}/{itensChecklist.length} ativos hoje</span>
              </span>
            </div>
            <p className="sub">Marque as estratégias que você aplicou na rotina de hoje.</p>
            <div style={{ display: 'grid', gap: 8 }}>
              {itensChecklist.map((item, idx) => (
                <label
                  key={idx}
                  className="card"
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                    background: tdahChecks[idx] ? 'var(--mint-l)' : 'var(--bg)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={!!tdahChecks[idx]}
                    onChange={() => {
                      setTdahChecks((prev) => ({ ...prev, [idx]: !prev[idx] }));
                      onRecordInteraction('tdah');
                    }}
                  />
                  <span style={{ fontWeight: 700 }}>{item}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="widget" style={{ background: 'var(--sun-l)' }}>
            <h3>⚡ Guias e ferramentas para foco</h3>
            <p className="sub" style={{ color: 'var(--ink)' }}>
              TDAH não é preguiça nem falta de limites: a regulação da atenção depende de previsibilidade externa, pausas ativas e vínculo.
            </p>
            <div className="btns">
              <button type="button" className="btn sun sm" onClick={() => onOpenRoute('artigo:tdah')}>
                ⚡ Artigo: TDAH além da agitação
              </button>
              <button
                type="button"
                className="btn light sm"
                onClick={() => onOpenRoute('artigo:atencao')}
              >
                🎯 Atenção e concentração
              </button>
              <button
                type="button"
                className="btn light sm"
                onClick={() => onOpenRoute('cartilha:c-estudos')}
              >
                📥 Cartilha: Rotina de estudos
              </button>
              <button
                type="button"
                className="btn mint sm"
                onClick={() => onOpenRoute('crianca:timer')}
              >
                ⏳ Abrir Timer Visual
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (pageId === 'saude-emocional') {
    const fases = {
      antes: {
        titulo: 'Antes da crise (Prevenção e sinais precoces)',
        cor: 'var(--sun-l)',
        itens: [
          'Garanta necessidades básicas: fome, sono, sede e descanso após a escola.',
          'Avise com antecedência antes de encerrar brincadeiras ou trocar de ambiente.',
          'Observe os sinais iniciais (mãos agitadas, tapar ouvidos, respiração curta) e ofereça pausa cedo.',
        ],
      },
      durante: {
        titulo: 'Durante a crise (Proteção e co-regulação)',
        cor: 'var(--coral-l)',
        itens: [
          'Segurança primeiro: afaste objetos duros e reduza plateia, luz e barulho.',
          'Fale o mínimo possível, em tom baixo e calmo. Não dê sermão durante a sobrecarga.',
          'Fique por perto disponível, sem forçar abraço se a criança rejeitar o toque naquele instante.',
        ],
      },
      depois: {
        titulo: 'Depois da crise (Reconexão sem culpa)',
        cor: 'var(--mint-l)',
        itens: [
          'Ofereça água, silêncio ou colo quando o corpo começar a desacelerar.',
          'Nomeie com poucas palavras: "Foi difícil, já passou, estou com você."',
          'Anote o que antecedeu a sobrecarga para conversar com a equipe clínica ou escola.',
        ],
      },
    };
    const atual = fases[criseFase];

    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="widget">
          <h3>🌋 Manejo de crises, ansiedade e autorregulação</h3>
          <p className="sub">Alterne entre os três momentos para ver o roteiro prático de acolhimento.</p>
          <div className="chips" style={{ marginBottom: 14 }}>
            {(
              [
                ['antes', '🌤️ Antes (Prevenir)'],
                ['durante', '🛡️ Durante (Proteger)'],
                ['depois', '💛 Depois (Reconectar)'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                className="chip"
                aria-pressed={criseFase === k}
                onClick={() => {
                  setCriseFase(k);
                  onRecordInteraction('saude-emocional');
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <div style={{ background: atual.cor, borderRadius: 20, padding: 18 }}>
            <h4 style={{ fontSize: '1.2rem', marginBottom: 8 }}>{atual.titulo}</h4>
            <ul style={{ margin: 0, paddingLeft: 20, display: 'grid', gap: 6 }}>
              {atual.itens.map((it, idx) => (
                <li key={idx}>{it}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="two">
          <div className="widget">
            <h3>📖 Leituras essenciais de saúde emocional</h3>
            <div className="btns">
              <button type="button" className="btn coral sm" onClick={() => onOpenRoute('artigo:crise')}>
                🌋 Birra ou crise?
              </button>
              <button type="button" className="btn sky sm" onClick={() => onOpenRoute('artigo:ansiedade')}>
                🌧️ Ansiedade na infância
              </button>
              <button type="button" className="btn sun sm" onClick={() => onOpenRoute('artigo:nomear')}>
                🏷️ Dar nome ao que se sente
              </button>
              <button type="button" className="btn pink sm" onClick={() => onOpenRoute('artigo:cuidador')}>
                🫶 Cuidado com o cuidador
              </button>
            </div>
          </div>

          <div className="widget" style={{ background: 'var(--sky-l)' }}>
            <h3>🌬️ Ferramentas imediatas de calma</h3>
            <p className="sub" style={{ color: 'var(--ink)' }}>
              Pratique nos momentos tranquilos para que a criança reconheça os recursos quando precisar se regular.
            </p>
            <div className="btns">
              <button type="button" className="btn sky sm" onClick={() => onOpenRoute('crianca:respirar')}>
                🌬️ Respire com o Brotinho
              </button>
              <button type="button" className="btn light sm" onClick={() => onOpenRoute('crianca:emocoes')}>
                🌡️ Termômetro das emoções
              </button>
              <button type="button" className="btn light sm" onClick={() => onOpenRoute('crianca:sons')}>
                🌙 Sons para acalmar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (pageId === 'parentalidade') {
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="widget">
          <h3>📱 Controle parental saudável e tempo de tela por idade (SBP / OMS)</h3>
          <p className="sub">
            Limites funcionam melhor quando vêm acompanhados de diálogo, combinados visuais e alternativas lúdicas concretas.
          </p>
          <div className="grid" style={{ marginTop: 12 }}>
            {CONTROLE_PARENTAL_FAIXAS.map((f) => (
              <div key={f.faixa} className="card" style={{ background: 'var(--bg)' }}>
                <h3>{f.faixa}</h3>
                <p style={{ color: 'var(--coral-text)', fontWeight: 800 }}>{f.limite}</p>
                <p>{f.foco}</p>
              </div>
            ))}
          </div>
          <div className="btns" style={{ marginTop: 14 }}>
            <button
              type="button"
              className="btn coral sm"
              onClick={() => onOpenRoute('estudo:est-telas-sbp')}
            >
              📄 Ler Guia SBP de Telas
            </button>
            <button
              type="button"
              className="btn pink sm"
              onClick={() => onOpenRoute('artigo:limites')}
            >
              🤝 Limites com afeto
            </button>
            <button
              type="button"
              className="btn mint sm"
              onClick={() => onOpenRoute('pagina:atividades-praticas')}
            >
              🧩 Ver Ritual dos 5 Minutos
            </button>
          </div>
        </div>

        <div className="two">
          <div className="widget">
            <h3>💬 Como falar para ser ouvido</h3>
            <ul style={{ margin: '8px 0 0', paddingLeft: 20, display: 'grid', gap: 8 }}>
              <li>
                <b>Troque a negação pela ação positiva:</b> em vez de &quot;Não corre!&quot;, diga &quot;Ande devagar pela sala&quot;.
              </li>
              <li>
                <b>Ofereça escolha dentro do limite:</b> &quot;Quer vestir o pijama antes ou depois de escovar os dentes?&quot;
              </li>
              <li>
                <b>Repare quando errar:</b> se perdeu a paciência, peça desculpas — isso ensina autorregulação na prática.
              </li>
            </ul>
          </div>

          <div className="widget" style={{ background: 'var(--pink-l)' }}>
            <h3>🧠 Teste situações reais do dia a dia</h3>
            <p className="sub" style={{ color: 'var(--ink)' }}>
              Pratique combinados e respostas acolhedoras no Quiz para os Pais.
            </p>
            <div className="btns">
              <button type="button" className="btn pink sm" onClick={() => onOpenRoute('familia:quiz')}>
                🧠 Fazer Quiz para os pais
              </button>
              <button
                type="button"
                className="btn light sm"
                disabled onClick={() =>
                  onOpenAiChat('Como criar um combinado diário de celular e TV sem brigas?')
                }
              >
                🤖 IA em preparação
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (pageId === 'inclusao') {
    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="widget">
          <h3>⚖️ Direitos, legislação brasileira e acessibilidade</h3>
          <p className="sub">
            Resumo em linguagem direta das principais garantias legais para crianças com TEA, deficiência ou necessidades específicas de apoio.
          </p>
          <div className="grid" style={{ marginTop: 12 }}>
            {DIREITOS.map((d) => (
              <div key={d.id} className="card" style={{ background: 'var(--bg)' }}>
                <div style={{ fontSize: '1.8rem' }}>{d.e}</div>
                <h3>{d.titulo}</h3>
                <div className="meta-inline" style={{ marginTop: 0, paddingTop: 0 }}>
                  <span>{d.lei}</span>
                </div>
                <p><b>O que garante:</b> {d.oque}</p>
                <p><b>Onde solicitar:</b> {d.onde}</p>
                <div className="btns" style={{ marginTop: 8 }}>
                  {d.links.map(([label, url]) => (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn sky sm"
                    >
                      {label} ↗
                    </a>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ambiente-escolar
  const checklistEscola = [
    'Resumo de 1 página sobre como meu filho aprende melhor e o que o desregula',
    'Cópia de laudos ou relatórios clínicos (se a família optar por compartilhar)',
    'Solicitação de adaptações concretas (tempo estendido, enunciados curtos, apoio visual)',
    'Alinhamento sobre construção e revisão periódica do PEI',
    'Definição de canal semanal de comunicação respeitosa com a professora',
  ];

  const copyResumoEscola = async () => {
    const text = [
      'ROTEIRO DE REUNIÃO ESCOLAR — LUDICAMENTE',
      ...checklistEscola.map((c, i) => `${escolaChecks[i] ? '[x]' : '[ ]'} ${c}`),
      '',
      'Direitos de referência: Lei Brasileira de Inclusão (13.146/2015) e Lei 12.764/2012.',
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      onToast('📋 Roteiro copiado para levar à reunião escolar!');
      onRecordInteraction('ambiente-escolar');
    } catch {
      onToast('Não foi possível copiar automaticamente; use os itens na tela.');
    }
  };

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div className="grid">
        {AMBIENTE_ESCOLAR_GUIA.etapasReuniao.map((et) => (
          <div key={et.fase} className="widget">
            <div className="meta-inline" style={{ paddingTop: 0, marginBottom: 4 }}>
              <span>{et.fase}</span>
            </div>
            <h3>{et.titulo}</h3>
            <ul style={{ margin: '10px 0 0', paddingLeft: 20, display: 'grid', gap: 6 }}>
              {et.itens.map((it, idx) => (
                <li key={idx}>{it}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="two">
        <div className="widget">
          <h3>📋 Pauta pronta para reunião com a escola</h3>
          <p className="sub">Marque o que já organizou antes de conversar com a coordenação ou professora.</p>
          <div style={{ display: 'grid', gap: 8 }}>
            {checklistEscola.map((item, idx) => (
              <label
                key={idx}
                className="card"
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  background: escolaChecks[idx] ? 'var(--mint-l)' : 'var(--bg)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={!!escolaChecks[idx]}
                  onChange={() => {
                    setEscolaChecks((prev) => ({ ...prev, [idx]: !prev[idx] }));
                    onRecordInteraction('ambiente-escolar');
                  }}
                />
                <span style={{ fontWeight: 700 }}>{item}</span>
              </label>
            ))}
          </div>
          <div className="btns" style={{ marginTop: 12 }}>
            <button type="button" className="btn sun sm" onClick={copyResumoEscola}>
              📋 Copiar roteiro da reunião
            </button>
            <button type="button" className="btn light sm" onClick={() => onOpenRoute('artigo:escola')}>
              🏫 Artigo: Família e escola
            </button>
          </div>
        </div>

        <div className="widget" style={{ background: 'var(--sun-l)' }}>
          <h3>⚖️ Garantias escolares importantes</h3>
          <ul style={{ margin: '8px 0 0', paddingLeft: 20, display: 'grid', gap: 8 }}>
            {AMBIENTE_ESCOLAR_GUIA.direitosChave.map((d, idx) => (
              <li key={idx}>{d}</li>
            ))}
          </ul>
          <div className="btns" style={{ marginTop: 14 }}>
            <button type="button" className="btn sky sm" onClick={() => onOpenRoute('pagina:inclusao')}>
              ⚖️ Ver leis e links oficiais
            </button>
            <button type="button" className="btn light sm" onClick={() => onOpenRoute('crianca:historias')}>
              📖 História: Primeiro dia na escola
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
