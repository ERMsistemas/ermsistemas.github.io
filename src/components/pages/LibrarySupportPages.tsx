import React, { useMemo, useState } from 'react';
import { readingTargetFromRoute, resolveReading } from '../../utils/readingMaterial';
import { ReadingActions } from '../ReadingActions';
import { isString, parseStoredArray } from '../../utils/localStorage';
import {
  ATIVIDADES_PRATICAS,
  FAQ_CATEGORIZADO,
  FaqCategorizadoItem,
  OFICINAS_CURSOS,
  PortalPageId,
  REDE_APOIO_BASE,
  RedeApoioItem,
} from '../../data/pagesData';
import { AREAS, AreaId } from '../../data/portalData';
import {
  RedeApoioRecord,
  RemoteArtigo,
  RemoteCartilha,
  RemoteEstudo,
  RemoteEvento,
  RemoteVideo,
} from '../../services/preview';
import {
  LibraryDisplayItem,
  buildAllLibraryItems,
  filterLibraryItems,
  filterPracticalActivities,
  filterSupportNetwork,
} from '../../utils/portalPages';

interface LibrarySupportPagesProps {
  pageId: PortalPageId;
  remoteArtigos: RemoteArtigo[];
  remoteEstudos: RemoteEstudo[];
  remoteCartilhas: RemoteCartilha[];
  remoteVideos: RemoteVideo[];
  eventos: RemoteEvento[];
  remoteRedeApoio: RedeApoioRecord[];
  onOpenRoute: (route: string) => void;
  onOpenAiChat: (prompt?: string) => void;
  onToast: (msg: string) => void;
  onRecordInteraction: (pageId: PortalPageId) => void;
}

const PRATICAS_KEY = 'ludicamente.praticas';
const OFICINAS_KEY = 'ludicamente.oficinas';

export const LibrarySupportPages: React.FC<LibrarySupportPagesProps> = ({
  pageId,
  remoteArtigos,
  remoteEstudos,
  remoteCartilhas,
  remoteVideos,
  eventos,
  remoteRedeApoio,
  onOpenRoute,
  onOpenAiChat,
  onToast,
  onRecordInteraction,
}) => {
  // Biblioteca digital state
  const [libKind, setLibKind] = useState<LibraryDisplayItem['kind'] | 'todos'>('todos');
  const [libArea, setLibArea] = useState<AreaId | 'todos'>('todos');
  const [libQuery, setLibQuery] = useState('');

  // Formação familiar local enrollment
  const [enrolledIds, setEnrolledIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(OFICINAS_KEY);
      return parseStoredArray(raw, isString);
    } catch {
      return [];
    }
  });

  // Atividades práticas state
  const [pratIdade, setPratIdade] = useState<'todos' | '2-5' | '6-9' | '10+'>('todos');
  const [donePraticas, setDonePraticas] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(PRATICAS_KEY);
      return parseStoredArray(raw, isString);
    } catch {
      return [];
    }
  });

  // Rede de apoio state
  const [redeCat, setRedeCat] = useState<RedeApoioItem['categoria'] | 'todos'>('todos');
  const [redeQuery, setRedeQuery] = useState('');

  // Perguntas frequentes state
  const [faqCat, setFaqCat] = useState<FaqCategorizadoItem['categoria'] | 'todas'>('todas');
  const [faqQuery, setFaqQuery] = useState('');

  const allLibraryItems = useMemo(
    () =>
      buildAllLibraryItems({
        artigos: remoteArtigos,
        estudos: remoteEstudos,
        cartilhas: remoteCartilhas,
        videos: remoteVideos,
      }),
    [remoteArtigos, remoteEstudos, remoteCartilhas, remoteVideos]
  );

  const filteredLibrary = useMemo(
    () => filterLibraryItems(allLibraryItems, { kind: libKind, area: libArea, query: libQuery }),
    [allLibraryItems, libKind, libArea, libQuery]
  );

  const combinedRede = useMemo<RedeApoioItem[]>(() => {
    const dynamicItems: RedeApoioItem[] = remoteRedeApoio.map((r) => ({
      id: r.id,
      nome: r.nome,
      categoria: r.categoria,
      especialidade: r.especialidade,
      cidade: r.cidade || 'Rede local / Regional',
      contato: r.contato || 'Consulte a equipe do portal',
      descricao: r.descricao,
    }));
    return [...dynamicItems, ...REDE_APOIO_BASE];
  }, [remoteRedeApoio]);

  const filteredRede = useMemo(
    () => filterSupportNetwork(combinedRede, { categoria: redeCat, query: redeQuery }),
    [combinedRede, redeCat, redeQuery]
  );

  const filteredPractices = useMemo(
    () => filterPracticalActivities(ATIVIDADES_PRATICAS, pratIdade),
    [pratIdade]
  );

  if (pageId === 'biblioteca-digital') {
    const kindLabels: Array<[LibraryDisplayItem['kind'] | 'todos', string]> = [
      ['todos', 'Todos'],
      ['artigo', '📝 Artigos'],
      ['livro', '📖 Livros'],
      ['estudo', '📄 Estudos'],
      ['cartilha', '📥 Cartilhas'],
      ['video', '🎬 Vídeos'],
    ];

    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="filtros">
          <input
            type="search"
            value={libQuery}
            onChange={(e) => setLibQuery(e.target.value)}
            placeholder="Buscar artigo, livro, estudo ou cartilha (ex.: autismo, telas, leitura, Siegel)..."
          />
          <p className="rot">Tipo de material</p>
          <div className="chips">
            {kindLabels.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className="chip"
                aria-pressed={libKind === id}
                onClick={() => {
                  setLibKind(id);
                  onRecordInteraction('biblioteca-digital');
                }}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="rot">Área temática</p>
          <div className="chips">
            <button
              type="button"
              className="chip"
              aria-pressed={libArea === 'todos'}
              onClick={() => setLibArea('todos')}
            >
              Todas as áreas
            </button>
            {(Object.entries(AREAS) as Array<[AreaId, (typeof AREAS)[AreaId]]>).map(([k, v]) => (
              <button
                key={k}
                type="button"
                className="chip"
                aria-pressed={libArea === k}
                onClick={() => setLibArea(k)}
              >
                {v.e} {v.nome}
              </button>
            ))}
          </div>
        </div>

        <p className="contagem-ap tabular-nums">
          Mostrando {filteredLibrary.length} de {allLibraryItems.length} itens na biblioteca
        </p>

        <div className="grid">
          {filteredLibrary.length === 0 ? (
            <div className="vazio">Nenhum item encontrado com esses filtros.</div>
          ) : (
            filteredLibrary.map((item) => {
              const ar = AREAS[item.area] || AREAS.psicologia;
              const target = item.route ? readingTargetFromRoute(item.route) : null;
              const material = target ? resolveReading(target, remoteArtigos, remoteEstudos, remoteCartilhas) : null;
              return (
                <div key={`${item.kind}-${item.id}`} className="card" style={{ background: 'var(--card)' }}>
                  <div className="meta-inline" style={{ marginTop: 0, paddingTop: 0 }}>
                    <span>{ar.e} {ar.nome}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.meta}</span>
                  </div>
                  <h3>{item.titulo}</h3>
                  {item.autor ? <p style={{ fontWeight: 700, color: 'var(--ink)' }}>{item.autor}</p> : null}
                  <p>{item.resumo}</p>
                  {item.porQueLer ? <p className="nota">{item.porQueLer}</p> : null}
                  <div className={material ? undefined : "btns"} style={{ marginTop: 'auto', paddingTop: material ? 0 : 8 }}>
                    {material && item.route ? (
                      <ReadingActions material={material} onOpen={() => onOpenRoute(item.route!)} />
                    ) : item.route ? (
                      <button
                        type="button"
                        className="btn sky sm"
                        onClick={() => onOpenRoute(item.route!)}
                      >
                        Abrir leitura
                      </button>
                    ) : item.link ? (
                      <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn coral sm"
                      >
                        Assistir vídeo ↗
                      </a>
                    ) : (
                      <button
                        type="button"
                        className="btn lav sm"
                        disabled onClick={() =>
                          onOpenAiChat(
                            `Me faça um resumo prático para famílias sobre o livro "${item.titulo}" (${item.autor}).`
                          )
                        }
                      >
                        🤖 IA em preparação
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    );
  }

  if (pageId === 'formacao-familiar') {
    const toggleEnroll = (id: string) => {
      setEnrolledIds((prev) => {
        const exists = prev.includes(id);
        const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
        try {
          localStorage.setItem(OFICINAS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        onToast(exists ? 'Inscrição removida da sua lista.' : '🎓 Oficina adicionada ao seu plano!');
        onRecordInteraction('formacao-familiar');
        return next;
      });
    };

    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="grid">
          {OFICINAS_CURSOS.map((of) => {
            const ar = AREAS[of.area];
            const isEnrolled = enrolledIds.includes(of.id);
            return (
              <div key={of.id} className="widget" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="meta-inline" style={{ marginTop: 0, paddingTop: 0 }}>
                  <span>{of.formato}</span>
                  <span aria-hidden="true">·</span>
                  <span>{of.carga}</span>
                  <span aria-hidden="true">·</span>
                  <span>{ar.nome}</span>
                </div>
                <h3>{of.titulo}</h3>
                <p style={{ margin: 0, color: 'var(--muted)' }}>{of.resumo}</p>
                <p style={{ margin: '4px 0', fontSize: '0.9rem' }}>
                  <b>Público:</b> {of.publico}
                </p>
                <ul style={{ margin: '4px 0', paddingLeft: 18, fontSize: '0.92rem' }}>
                  {of.modulos.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
                <div className="btns" style={{ marginTop: 'auto', paddingTop: 8 }}>
                  <button
                    type="button"
                    className={`btn sm ${isEnrolled ? 'mint' : 'lav'}`}
                    onClick={() => toggleEnroll(of.id)}
                  >
                    {isEnrolled ? '✔ Salva no meu plano' : '🎓 Participar deste roteiro'}
                  </button>
                  <button
                    type="button"
                    className="btn ghost sm"
                    onClick={() => onOpenRoute(of.rotaRelacionada)}
                  >
                    Abrir material base
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="widget">
          <h3>📅 Encontros ao vivo e agenda de oficinas</h3>
          {eventos.length === 0 ? (
            <p className="sub">
              Os próximos encontros presenciais ou online aparecerão aqui assim que publicados pela equipe. Você também pode solicitar vaga na agenda individual.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
              {eventos.map((ev) => (
                <div key={ev.id} className="card" style={{ background: 'var(--bg)' }}>
                  <b>{ev.titulo}</b>
                  <p>
                    {ev.data} {ev.hora ? `às ${ev.hora}` : ''} · {ev.local || 'Portal Ludicamente'}
                  </p>
                  {ev.descricao ? <p>{ev.descricao}</p> : null}
                </div>
              ))}
            </div>
          )}
          <div className="btns" style={{ marginTop: 12 }}>
            <button type="button" className="btn coral sm" onClick={() => onOpenRoute('familia:agenda')}>
              📅 Agendar orientação ou grupo
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (pageId === 'atividades-praticas') {
    const togglePractice = (id: string) => {
      setDonePraticas((prev) => {
        const exists = prev.includes(id);
        const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
        try {
          localStorage.setItem(PRATICAS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        if (!exists) {
          onToast('⭐ Exercício marcado como praticado em casa!');
          onRecordInteraction('atividades-praticas');
        }
        return next;
      });
    };

    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="filtros">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            <p className="rot">Filtrar por faixa etária da criança</p>
            <span className="meta-inline tabular-nums" style={{ marginTop: 0, paddingTop: 0 }}>
              <span>{donePraticas.length} de {ATIVIDADES_PRATICAS.length} praticados pela família</span>
            </span>
          </div>
          <div className="chips">
            {(
              [
                ['todos', 'Todas as idades'],
                ['2-5', '2 a 5 anos'],
                ['6-9', '6 a 9 anos'],
                ['10+', '10+ anos'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                className="chip"
                aria-pressed={pratIdade === val}
                onClick={() => setPratIdade(val)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid">
          {filteredPractices.map((at) => {
            const done = donePraticas.includes(at.id);
            return (
              <div
                key={at.id}
                className="widget"
                style={{
                  background: done ? 'var(--mint-l)' : 'var(--card)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div className="meta-inline" style={{ marginTop: 0, paddingTop: 0 }}>
                  <span className="tabular-nums">{at.duracao}</span>
                  <span aria-hidden="true">·</span>
                  <span>{at.idade === 'todas' ? 'Todas as idades' : `${at.idade} anos`}</span>
                </div>
                <h3>{at.titulo}</h3>
                <p style={{ margin: 0, color: 'var(--muted)' }}>{at.objetivo}</p>
                <ol style={{ margin: '4px 0', paddingLeft: 20, display: 'grid', gap: 4 }}>
                  {at.passos.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ol>
                <p className="nota" style={{ marginTop: 4 }}>
                  <b>Dica-chave:</b> {at.dicaControle}
                </p>
                <div className="btns" style={{ marginTop: 'auto', paddingTop: 6 }}>
                  <button
                    type="button"
                    className={`btn sm ${done ? 'mint' : 'coral'}`}
                    onClick={() => togglePractice(at.id)}
                  >
                    {done ? '✔ Praticado em casa' : 'Marcar como praticado'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (pageId === 'rede-de-apoio') {
    const catLabels: Array<[RedeApoioItem['categoria'] | 'todos', string]> = [
      ['todos', 'Todos os pontos'],
      ['saude', '🏥 Saúde & Reabilitação'],
      ['educacao', '🏫 Educação & AEE'],
      ['direitos', '⚖️ Direitos & Assistência'],
      ['escuta', '💛 Escuta 24h'],
    ];
    const catNames: Record<RedeApoioItem['categoria'], string> = {
      saude: 'Saúde',
      educacao: 'Educação',
      direitos: 'Direitos',
      escuta: 'Escuta',
    };

    return (
      <div style={{ display: 'grid', gap: 16 }}>
        <div className="filtros">
          <input
            type="search"
            value={redeQuery}
            onChange={(e) => setRedeQuery(e.target.value)}
            placeholder="Buscar instituição, cidade, especialidade ou serviço (ex.: CER, CAPS, CRAS, 188)..."
          />
          <div className="chips">
            {catLabels.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className="chip"
                aria-pressed={redeCat === id}
                onClick={() => {
                  setRedeCat(id);
                  onRecordInteraction('rede-de-apoio');
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid">
          {filteredRede.length === 0 ? (
            <div className="vazio">Nenhum serviço encontrado na rede de apoio com esse filtro.</div>
          ) : (
            filteredRede.map((item) => (
              <div key={item.id} className="widget" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="meta-inline" style={{ marginTop: 0, paddingTop: 0 }}>
                  <span>{catNames[item.categoria]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{item.cidade}</span>
                </div>
                <h3>{item.nome}</h3>
                <p style={{ margin: 0, fontWeight: 700, color: 'var(--coral-text)' }}>{item.especialidade}</p>
                <p style={{ margin: 0, color: 'var(--muted)' }}>{item.descricao}</p>
                <p className="nota" style={{ marginTop: 'auto' }}>
                  <b>Como acessar:</b> {item.contato}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // perguntas-frequentes
  const catsFaq: Array<FaqCategorizadoItem['categoria'] | 'todas'> = [
    'todas',
    'Portal e atendimento',
    'Desenvolvimento e diagnósticos',
    'Escola e direitos',
    'Rotina e controle parental',
  ];
  const filteredFaq = FAQ_CATEGORIZADO.filter((item) => {
    if (faqCat !== 'todas' && item.categoria !== faqCat) return false;
    if (!faqQuery.trim()) return true;
    const q = faqQuery.toLowerCase();
    return (
      item.pergunta.toLowerCase().includes(q) ||
      item.resposta.toLowerCase().includes(q)
    );
  });

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div className="filtros">
        <input
          type="search"
          value={faqQuery}
          onChange={(e) => setFaqQuery(e.target.value)}
          placeholder="Buscar dúvida (ex.: laudo, PEI, telas, agendamento, CAA)..."
        />
        <div className="chips">
          {catsFaq.map((c) => (
            <button
              key={c}
              type="button"
              className="chip"
              aria-pressed={faqCat === c}
              onClick={() => setFaqCat(c)}
            >
              {c === 'todas' ? 'Todas as categorias' : c}
            </button>
          ))}
        </div>
      </div>

      <div>
        {filteredFaq.length === 0 ? (
          <div className="vazio">Nenhuma dúvida encontrada para essa busca.</div>
        ) : (
          filteredFaq.map((f, idx) => (
            <details key={idx} className="faq">
              <summary>
                <span>{f.pergunta}</span>
              </summary>
              <div className="r">
                <div className="meta-inline" style={{ marginBottom: 6, paddingTop: 0 }}>
                  <span>{f.categoria}</span>
                </div>
                <p style={{ margin: 0 }}>{f.resposta}</p>
              </div>
            </details>
          ))
        )}
      </div>

      <div className="widget" style={{ background: 'var(--pink-l)' }}>
        <h3>💌 Não encontrou sua resposta?</h3>
        <p className="sub" style={{ color: 'var(--ink)' }}>
          O assistente e o envio de mensagens estão em preparação. Consulte os materiais educativos disponíveis.
        </p>
        <div className="btns">
          <button type="button" className="btn coral sm" disabled onClick={() => onOpenAiChat()}>
            🤖 IA em preparação
          </button>
          <button
            type="button"
            className="btn light sm"
            disabled onClick={() => onOpenRoute('familia:mensagem')}
          >
            💌 Mensagens em preparação
          </button>
        </div>
      </div>
    </div>
  );
};
