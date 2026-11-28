import React, { useMemo, useState } from 'react';
import {
  AREAS,
  ARTIGOS,
  BRINCADEIRAS,
  ESTUDOS_BASE,
  FERRAMENTAS,
  SECOES_FAM,
} from '../data/portalData';
import { localNews, LocalNewsKind } from '../data/novidades';
import { PLATFORM_PAGES, PortalPageId } from '../data/pagesData';
import {
  RemoteArtigo,
  RemoteCartilha,
  RemoteEstudo,
  RemoteEvento,
  RemoteVideo,
  SiteConfigData,
} from '../services/preview';
import { BrotinhoMascot } from './BrotinhoMascot';
import { resolveReading } from '../utils/readingMaterial';
import { ReadingActions } from './ReadingActions';

const FALAS_MASCOTE = [
  'Oi! Eu sou o Brotinho 🌱 Vamos explorar?',
  'Vamos conhecer os materiais educativos? 💬',
  'Cada criança tem o seu tempo de crescer 💛',
  'Brincar junto ensina mais do que mil sermões 🧸',
  'Vamos respirar bem devagar juntos? 🌬️',
];

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

interface HomePageProps {
  config: SiteConfigData | null;
  remoteArtigos: RemoteArtigo[];
  remoteEstudos: RemoteEstudo[];
  remoteCartilhas: RemoteCartilha[];
  remoteVideos: RemoteVideo[];
  eventos: RemoteEvento[];
  readIds: string[];
  onNavigateTab: (tab: 'inicio' | 'paginas' | 'aprender' | 'crianca' | 'familia' | 'sobre' | 'admin') => void;
  onOpenPage: (pageId: PortalPageId) => void;
  onOpenTool: (toolId: string) => void;
  onOpenFamSec: (secId: string) => void;
  onOpenModalItem: (kind: 'artigo' | 'estudo' | 'cartilha' | 'artigo-remoto' | 'estudo-remoto' | 'cartilha-remota', id: string) => void;
  onOpenAiChat: (initialPrompt?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  config,
  remoteArtigos,
  remoteEstudos,
  remoteCartilhas,
  remoteVideos,
  eventos,
  readIds,
  onNavigateTab,
  onOpenPage,
  onOpenTool,
  onOpenFamSec,
  onOpenModalItem,
  onOpenAiChat,
}) => {
  const [falaIdx, setFalaIdx] = useState(0);
  const [conviteIdx, setConviteIdx] = useState(() => new Date().getDate() % BRINCADEIRAS.length);

  const semanaIndex = useMemo(() => {
    const w = Math.floor((Date.now() - Date.UTC(2026, 0, 5)) / (7 * 864e5));
    return ((w % ARTIGOS.length) + ARTIGOS.length) % ARTIGOS.length;
  }, []);

  const artigoSemana = ARTIGOS[semanaIndex];
  const convite = BRINCADEIRAS[conviteIdx];

  const todayIso = new Date().toLocaleDateString('sv-SE');
  const proximosEventos = useMemo(
    () =>
      eventos
        .filter((e) => /^\d{4}-\d{2}-\d{2}$/.test(e.data || '') && e.data >= todayIso)
        .sort((a, b) => (a.data + (a.hora || '')).localeCompare(b.data + (b.hora || '')))
        .slice(0, 2),
    [eventos, todayIso]
  );

  const novidades = useMemo(() => {
    const list: Array<{
      id: string;
      kind: LocalNewsKind | 'artigo-remoto' | 'estudo-remoto' | 'cartilha-remota' | 'video';
      emoji: string;
      titulo: string;
      resumo: string;
      area: string;
      criadoEm: number;
      link?: string;
    }> = [
      ...localNews(),
      ...remoteArtigos.map((a) => ({
        id: a.id,
        kind: 'artigo-remoto' as const,
        emoji: a.emoji || '📝',
        titulo: a.titulo,
        resumo: a.resumo,
        area: a.area,
        criadoEm: a.criadoEm || 0,
      })),
      ...remoteEstudos.map((e) => ({
        id: e.id,
        kind: 'estudo-remoto' as const,
        emoji: '📄',
        titulo: e.titulo,
        resumo: e.resumo,
        area: e.area,
        criadoEm: e.criadoEm || 0,
      })),
      ...remoteCartilhas.map((c) => ({
        id: c.id,
        kind: 'cartilha-remota' as const,
        emoji: c.emoji || '📥',
        titulo: c.titulo,
        resumo: c.resumo,
        area: c.area,
        criadoEm: c.criadoEm || 0,
      })),
      ...remoteVideos.map((v) => ({
        id: v.id,
        kind: 'video' as const,
        emoji: '🎬',
        titulo: v.titulo,
        resumo: v.descricao || 'Vídeo educativo cadastrado no portal.',
        area: v.area,
        criadoEm: v.criadoEm || 0,
        link: v.link,
      })),
    ];
    return list.sort((a, b) => b.criadoEm - a.criadoEm).slice(0, 6);
  }, [remoteArtigos, remoteEstudos, remoteCartilhas, remoteVideos]);

  const atalhosFerramentas = ['prancha', 'timer', 'historias', 'rotina']
    .map((id) => FERRAMENTAS.find((f) => f.id === id))
    .filter(Boolean);
  const trilhasItem = SECOES_FAM.find((s) => s.id === 'trilhas');

  return (
    <section className="page" aria-label="Início">
      {config?.aviso ? (
        <div className="aviso" role="status">
          <span>📣</span>
          <span>{config.aviso}</span>
        </div>
      ) : null}

      <div className="hero">
        <span className="blob" style={{ width: 220, height: 220, background: '#FFB938', right: -60, top: -80 }} />
        <span className="blob" style={{ width: 140, height: 140, background: '#9B7BF5', left: -40, bottom: -60 }} />

        <div style={{ position: 'relative' }}>
          <span className="tag" style={{ background: 'var(--card)' }}>
            Ludicamente, Orientação Parental · Portal das famílias
          </span>
          <h1 style={{ marginTop: 10 }}>
            Crescer é uma jornada.
            <br />
            <span>Vamos juntos?</span>
          </h1>
          <p>
            Aqui você encontra informações, estudos, brincadeiras e cartilhas sobre emoções,
            aprendizagem, orientação parental e neurodiversidade — tudo em linguagem simples,
            para explorar em família.
          </p>
          <div className="btns">
            <button type="button" className="btn coral" onClick={() => onNavigateTab('aprender')}>
              📚 Começar a explorar
            </button>
            <button type="button" className="btn light" onClick={() => onNavigateTab('paginas')}>
              🧭 Ver as 15 páginas
            </button>
            <button type="button" className="btn mint" disabled>🤖 IA em preparação</button>
          </div>
        </div>

        <div className="mascot">
          <span className="balao">{FALAS_MASCOTE[falaIdx]}</span>
          <button
            type="button"
            onClick={() => setFalaIdx((prev) => (prev + 1) % FALAS_MASCOTE.length)}
            aria-label="Interagir com o mascote Brotinho"
            style={{ background: 'none', border: 'none', padding: 0 }}
          >
            <BrotinhoMascot />
          </button>
        </div>
      </div>

      <button type="button" className="conhecer" onClick={() => onNavigateTab('sobre')}>
        <span className="mini">
          <BrotinhoMascot width={44} />
        </span>
        <span style={{ flex: 1 }}>
          <b style={{ fontSize: '1.05rem' }}>Conheça o projeto</b>
          <br />
          <span style={{ color: 'var(--muted)', fontSize: '0.93rem' }}>
            Saiba mais sobre o Ludicamente, Orientação Parental.
          </span>
        </span>
        <span style={{ fontSize: '1.4rem' }}>→</span>
      </button>

      {/* Recado ou leitura da semana */}
      <div className="secao">
        {config?.dica ? (
          <div className="dica-semana" style={{ marginBottom: 14 }}>
            <span className="ic">💡</span>
            <div>
              <span className="tag" style={{ background: 'var(--card)' }}>Recado da semana</span>
              <p style={{ margin: '8px 0 0', fontSize: '1.05rem', fontWeight: 700 }}>{config.dica}</p>
            </div>
          </div>
        ) : null}

        <div className="dica-semana">
          <span className="ic">{artigoSemana.e}</span>
          <div style={{ flex: 1 }}>
            <span className="tag" style={{ background: 'var(--card)' }}>💡 Leitura da semana</span>
            <h3 style={{ fontSize: '1.3rem', marginTop: 8 }}>{artigoSemana.titulo}</h3>
            <p style={{ margin: '4px 0 0', color: 'var(--muted)' }}>{artigoSemana.resumo}</p>
            <div className="btns" style={{ marginTop: 10 }}>
              <button
                type="button"
                className="btn sun sm"
                onClick={() => onOpenModalItem('artigo', artigoSemana.id)}
              >
                Ler agora
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Para usar hoje */}
      <div className="secao">
        <h2>🧰 Para usar hoje</h2>
        <p className="sub">As ferramentas mais usadas e as trilhas para os pais. Toque para abrir.</p>
        <div className="atalhos">
          {atalhosFerramentas.map(
            (f) =>
              f && (
                <button key={f.id} type="button" className="atalho" onClick={() => onOpenTool(f.id)}>
                  <span className="ico" style={{ background: `var(--${f.cor}-l)` }}>
                    {f.e}
                  </span>
                  <span>{f.t}</span>
                </button>
              )
          )}
          {trilhasItem ? (
            <button
              type="button"
              className="atalho"
              onClick={() => onOpenFamSec('trilhas')}
            >
              <span className="ico" style={{ background: `var(--${trilhasItem.cor}-l)` }}>
                {trilhasItem.e}
              </span>
              <span>Trilhas para os pais</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Novidades do acervo local e publicações futuras */}
      {(
        <section className="secao" aria-labelledby="novidades-titulo">
          <h2 id="novidades-titulo">✨ Novidades</h2>
          <p className="sub">Textos, estudos, vídeos e cartilhas acrescentados recentemente.</p>
          <p className="sub">{novidades.some(item => item.criadoEm > 0) ? "Publicações recentes e destaques do acervo inicial." : "Conheça os destaques do acervo inicial do Ludicamente."}</p>
          <div className="grid">
            {novidades.map((item) => {
              const ar = AREAS[item.area as keyof typeof AREAS] || AREAS.psicologia;
              const target = item.kind === 'video' ? null : { kind: item.kind, id: item.id };
              const material = target ? resolveReading(target, remoteArtigos, remoteEstudos, remoteCartilhas) : null;
              return (
                <article key={`${item.kind}-${item.id}`} className="card">
                  <span className="ico" style={{ background: `var(--${ar.cor}-l)` }}>
                    {item.emoji}
                  </span>
                  <h3>{item.titulo}</h3>
                  <p>{item.resumo}</p>
                  <div style={{ marginTop: 'auto', paddingTop: 8 }}>
                    <div className="meta-inline" style={{ marginTop: 0 }}>
                      <span>{ar.nome}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.kind.includes("cartilha") ? "Cartilha" : item.kind.includes("estudo") ? "Estudo" : item.kind === "video" ? "Vídeo" : "Texto"}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.criadoEm > 0 ? new Date(item.criadoEm).toLocaleDateString("pt-BR") : "Acervo inicial"}</span>
                    </div>
                    {material && target ? (
                      <ReadingActions material={material} onOpen={() => onOpenModalItem(target.kind, target.id)} />
                    ) : item.kind === 'video' ? (
                      <div className="btns" style={{ marginTop: 8 }}>
                        {item.link && /^https:\/\//i.test(item.link) ? (
                          <a className="btn sky sm" href={item.link} target="_blank" rel="noopener noreferrer">▶ Assistir</a>
                        ) : <button type="button" className="btn sky sm" onClick={() => onNavigateTab('aprender')}>Ver em Aprender</button>}
                      </div>
                    ) : <p className="nota">Material indisponível nesta prévia.</p>}
                  </div>
                </article>
              );
            })}
          </div>
          {remoteVideos.length === 0 && <p className="sub">🎬 Vídeos: ainda não há vídeos cadastrados nesta prévia.</p>}
          <div className="btns">
            <button type="button" className="btn lav sm" onClick={() => onNavigateTab('aprender')}>
              📚 Ver tudo em Aprender
            </button>
          </div>
        </section>
      )}

      {/* Próximos encontros */}
      {proximosEventos.length > 0 ? (
        <div className="secao">
          <h2>📅 Próximos encontros</h2>
          <p className="sub">Grupos, palestras e eventos para as famílias.</p>
          <div style={{ display: 'grid', gap: 12 }}>
            {proximosEventos.map((ev) => {
              const [, m, d] = ev.data.split('-');
              return (
                <div key={ev.id} className="evento">
                  <div className="dt">
                    <b>{Number(d)}</b>
                    <small>{MESES[Number(m) - 1] || ''}</small>
                  </div>
                  <div style={{ flex: 1 }}>
                    <h3>{ev.titulo}</h3>
                    {ev.hora ? <p>🕘 {ev.hora}</p> : null}
                    {ev.local ? <p>📍 {ev.local}</p> : null}
                    {ev.descricao ? <p style={{ color: 'var(--ink)' }}>{ev.descricao}</p> : null}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="btns">
            <button type="button" className="btn coral sm" onClick={() => onOpenFamSec('agenda')}>
              Ver agenda e agendamentos
            </button>
          </div>
        </div>
      ) : null}

      {/* Por onde começar? */}
      <div className="secao">
        <h2>Por onde começar?</h2>
        <p className="sub">Escolha o que mais combina com o momento da sua família.</p>
        <div className="grid caminhos">
          <button type="button" className="card" onClick={() => onOpenModalItem('artigo', 'crise')}>
            <span className="ico" style={{ background: 'var(--coral-l)' }}>🌋</span>
            <span>
              <h3>Meu filho tem crises</h3>
              <p>Choro intenso, se joga, não escuta.</p>
            </span>
          </button>
          <button type="button" className="card" onClick={() => onOpenModalItem('artigo', 'aprender')}>
            <span className="ico" style={{ background: 'var(--sun-l)' }}>📚</span>
            <span>
              <h3>Dificuldade para aprender</h3>
              <p>Leitura, tarefa de casa, atenção.</p>
            </span>
          </button>
          <button type="button" className="card" onClick={() => onOpenModalItem('artigo', 'diagnostico')}>
            <span className="ico" style={{ background: 'var(--lav-l)' }}>🧭</span>
            <span>
              <h3>Recebi um diagnóstico</h3>
              <p>Autismo, TDAH... e agora?</p>
            </span>
          </button>
          <button type="button" className="card" onClick={() => onOpenTool('brincadeiras')}>
            <span className="ico" style={{ background: 'var(--mint-l)' }}>🧸</span>
            <span>
              <h3>Quero brincar com ele</h3>
              <p>Ideias simples para hoje.</p>
            </span>
          </button>
        </div>
      </div>

      {/* Estudos em destaque */}
      <div className="secao">
        <h2>📄 Estudos e guias de referência</h2>
        <p className="sub">Documentos técnicos usados também pelo Brotinho IA nas respostas às famílias.</p>
        <div className="grid">
          {ESTUDOS_BASE.slice(0, 3).map((est) => {
            const ar = AREAS[est.area];
            return (
              <button
                key={est.id}
                type="button"
                className="card"
                onClick={() => onOpenModalItem('estudo', est.id)}
              >
                <span className="ico" style={{ background: `var(--${ar.cor}-l)` }}>📄</span>
                <h3>{est.titulo}</h3>
                <p>{est.resumo}</p>
                <div className="meta-inline">
                  <span>{est.autor}</span>
                  <span aria-hidden="true">·</span>
                  <span>{est.ano}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Páginas e núcleos da plataforma (15 páginas solicitadas) */}
      <div className="secao">
        <h2>🧭 Páginas da plataforma</h2>
        <p className="sub">Acesse diretamente os 15 núcleos temáticos, biblioteca, oficinas, rede de apoio, área das famílias e indicadores.</p>
        <div className="pages-dir-grid">
          {PLATFORM_PAGES.map((pg) => (
            <button
              key={pg.id}
              type="button"
              className="card"
              onClick={() => onOpenPage(pg.id)}
            >
              <span className="ico" style={{ background: `var(--${pg.cor}-l)` }}>
                {pg.e}
              </span>
              <h3>{pg.titulo}</h3>
              <p>{pg.subtitulo}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Um convite para hoje */}
      <div className="secao">
        <div className="widget" style={{ background: 'linear-gradient(135deg, var(--mint-l), var(--card))' }}>
          <h3>🎈 Um convite para hoje</h3>
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginTop: 10 }}>
            <span style={{ fontSize: '2.4rem', lineHeight: 1 }}>{convite.e}</span>
            <div>
              <b style={{ fontSize: '1.1rem' }}>{convite.nome}</b>
              <p style={{ margin: '4px 0', color: 'var(--muted)' }}>{convite.como}</p>
              <div className="meta-inline">
                <span>{convite.area}</span>
                <span aria-hidden="true">·</span>
                <span>Material: {convite.mat}</span>
                {readIds.length > 0 ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{readIds.length} leituras concluídas</span>
                  </>
                ) : null}
              </div>
            </div>
          </div>
          <div className="btns" style={{ marginTop: 14 }}>
            <button
              type="button"
              className="btn mint sm"
              onClick={() => setConviteIdx((prev) => (prev + 1) % BRINCADEIRAS.length)}
            >
              🎲 Sortear outra brincadeira
            </button>
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => onOpenTool('brincadeiras')}
            >
              Ver todas as brincadeiras
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
