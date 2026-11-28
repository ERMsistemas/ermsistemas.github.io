import React from 'react';
import { PLATFORM_PAGES, PageGroup, PortalPageId } from '../data/pagesData';
import {
  AgendamentoRecord,
  IndicadorAlcanceRecord,
  MaterialFamiliaRecord,
  RedeApoioRecord,
  RemoteArtigo,
  RemoteCartilha,
  RemoteEstudo,
  RemoteEvento,
  RemoteVideo,
  SiteConfigData,
  SugestaoRecord,
} from '../services/preview';
import { KnowledgeDoc } from '../utils/knowledgeSearch';
import { PREVIEW_MESSAGE } from '../services/preview';
import { LibrarySupportPages } from './pages/LibrarySupportPages';
import { ThematicPages } from './pages/ThematicPages';

interface PortalPagesHubProps {
  activePageId: PortalPageId | null;
  onSelectPage: (pageId: PortalPageId | null) => void;
  user: null;
  isAdmin: boolean;
  config: SiteConfigData | null;
  remoteArtigos: RemoteArtigo[];
  remoteEstudos: RemoteEstudo[];
  remoteCartilhas: RemoteCartilha[];
  remoteVideos: RemoteVideo[];
  eventos: RemoteEvento[];
  agendamentos: AgendamentoRecord[];
  sugestoes: SugestaoRecord[];
  catalog: KnowledgeDoc[];
  familyMaterials: MaterialFamiliaRecord[];
  indicadoresAlcance: IndicadorAlcanceRecord[];
  remoteRedeApoio: RedeApoioRecord[];
  readIds: string[];
  onOpenRoute: (route: string) => void;
  onOpenAiChat: (prompt?: string) => void;
  onToast: (msg: string) => void;
  onRecordInteraction: (pageId: PortalPageId) => void;
}

const GROUP_TITLES: Record<PageGroup, { titulo: string; desc: string }> = {
  eixos: {
    titulo: 'Eixos temáticos e orientação clínica',
    desc: 'Desenvolvimento infantil, neurodiversidade, saúde emocional, parentalidade e escola.',
  },
  acervo: {
    titulo: 'Acervo, formação e rede de apoio',
    desc: 'Biblioteca digital, cursos e oficinas, exercícios práticos, instituições e dúvidas.',
  },
  gestao: {
    titulo: 'Espaço das famílias, gestão e indicadores',
    desc: 'Orientações individualizadas, administração do portal e alcance educacional.',
  },
};

export const PortalPagesHub: React.FC<PortalPagesHubProps> = ({
  activePageId,
  onSelectPage,
  user,
  isAdmin,
  config,
  remoteArtigos,
  remoteEstudos,
  remoteCartilhas,
  remoteVideos,
  eventos,
  agendamentos,
  sugestoes,
  catalog,
  familyMaterials,
  indicadoresAlcance,
  remoteRedeApoio,
  readIds,
  onOpenRoute,
  onOpenAiChat,
  onToast,
  onRecordInteraction,
}) => {
  if (!activePageId) {
    return (
      <section className="page" aria-label="Páginas da plataforma">
        <div
          className="banner"
          style={{ background: 'linear-gradient(135deg, var(--sky-l), var(--mint-l))' }}
        >
          <div className="big">🧭</div>
          <div>
            <h1>Páginas da plataforma</h1>
            <p>
              Todos os 15 núcleos de conteúdo, formação, apoio familiar, gestão e indicadores educacionais em um só lugar.
            </p>
          </div>
        </div>

        {(['eixos', 'acervo', 'gestao'] as PageGroup[]).map((groupKey) => {
          const groupPages = PLATFORM_PAGES.filter((p) => p.grupo === groupKey);
          return (
            <div key={groupKey} className="secao">
              <h2>{GROUP_TITLES[groupKey].titulo}</h2>
              <p className="sub">{GROUP_TITLES[groupKey].desc}</p>
              <div className="pages-dir-grid">
                {groupPages.map((pg) => (
                  <button
                    key={pg.id}
                    type="button"
                    className="card"
                    onClick={() => onSelectPage(pg.id)}
                  >
                    <span className="ico" style={{ background: `var(--${pg.cor}-l)` }}>
                      {pg.e}
                    </span>
                    <h3>{pg.titulo}</h3>
                    <p style={{ fontWeight: 700, color: 'var(--ink)' }}>{pg.subtitulo}</p>
                    <p>{pg.grupo === 'gestao' ? 'Em preparação: depende de backend seguro.' : pg.resumo}</p>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    );
  }

  const currentPage = PLATFORM_PAGES.find((p) => p.id === activePageId) || PLATFORM_PAGES[0];
  const isThematic = currentPage.grupo === 'eixos';
  const isLibrarySupport = currentPage.grupo === 'acervo';

  return (
    <section className="page" aria-label={currentPage.titulo}>
      <div className="voltar-bar">
        <button type="button" className="btn sm" onClick={() => onSelectPage(null)}>
          ← Todas as 15 páginas
        </button>
        <div className="meta-inline" style={{ marginTop: 0, paddingTop: 0 }}>
          <span>{currentPage.e} {currentPage.titulo}</span>
          <span aria-hidden="true">·</span>
          <span>{currentPage.subtitulo}</span>
        </div>
      </div>

      {/* Navegação rápida entre as 15 páginas */}
      <div className="pages-nav" aria-label="Atalho entre páginas">
        {PLATFORM_PAGES.map((pg) => (
          <button
            key={pg.id}
            type="button"
            className="chip"
            aria-pressed={pg.id === currentPage.id}
            onClick={() => onSelectPage(pg.id)}
          >
            {pg.e} {pg.titulo}
          </button>
        ))}
      </div>

      {currentPage.id !== 'area-administrativa' ? (
        <div
          className="banner"
          style={{
            background: `linear-gradient(135deg, var(--${currentPage.cor}-l), #fff)`,
            marginBottom: 18,
          }}
        >
          <div className="big">{currentPage.e}</div>
          <div>
            <h1>{currentPage.titulo}</h1>
            <p>{currentPage.subtitulo} — {currentPage.resumo}</p>
          </div>
        </div>
      ) : null}

      {isThematic ? (
        <ThematicPages
          pageId={currentPage.id}
          onOpenRoute={onOpenRoute}
          onOpenAiChat={onOpenAiChat}
          onToast={onToast}
          onRecordInteraction={onRecordInteraction}
        />
      ) : isLibrarySupport ? (
        <LibrarySupportPages
          pageId={currentPage.id}
          remoteArtigos={remoteArtigos}
          remoteEstudos={remoteEstudos}
          remoteCartilhas={remoteCartilhas}
          remoteVideos={remoteVideos}
          eventos={eventos}
          remoteRedeApoio={remoteRedeApoio}
          onOpenRoute={onOpenRoute}
          onOpenAiChat={onOpenAiChat}
          onToast={onToast}
          onRecordInteraction={onRecordInteraction}
        />
      ) : (
        <div className="widget" role="status"><h3>Em preparação</h3><p>{PREVIEW_MESSAGE}</p></div>
      )}
    </section>
  );
};
