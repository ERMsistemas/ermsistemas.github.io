import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { PREVIEW_MESSAGE } from './services/preview';
import type { AgendamentoRecord, IndicadorAlcanceRecord, MaterialFamiliaRecord, RedeApoioRecord, RemoteArtigo, RemoteCartilha, RemoteEstudo, RemoteEvento, RemoteVideo, SiteConfigData, SugestaoRecord } from './services/preview';
import { PortalPageId } from './data/pagesData';
import { buildKnowledgeCatalog } from './utils/knowledgeSearch';
import { BrotinhoMascot } from './components/BrotinhoMascot';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomePage } from './components/HomePage';
import { PortalPagesHub } from './components/PortalPagesHub';
import { AprenderPage } from './components/AprenderPage';
import { CriancaPage } from './components/CriancaPage';
import { FamiliaPage } from './components/FamiliaPage';
import { SobrePage } from './components/SobrePage';
import { ContentModal } from './components/ContentModal';
import { isString, parseStoredArray } from './utils/localStorage';
import { parseHash, catalogRouteToHash, overlayHash, type MainTab } from './utils/routes';


const READ_KEY = 'ludicamente.lidos';
const FONT_KEY = 'ludicamente.fs';

export default function App() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  const { tab: activeTab, page: activePageId, tool: activeTool, section: activeFamSec, item: activeFamItem, filter: apTipo, modal: modalTarget } = route;
  const [apTema, setApTema] = useState('todos');
  const navigate = useCallback((hash: string, replace = false) => {
    if (window.location.hash === hash) return;
    const current = parseHash(window.location.hash);
    const next = parseHash(hash);
    const priorOverlay = current.modal && window.history.state?.ludiOverlay === true;
    if (replace || (current.modal && next.modal)) {
      window.history.replaceState(next.modal && priorOverlay ? {ludiOverlay: true} : null, '', hash);
    } else {
      window.history.pushState(next.modal && !current.modal ? {ludiOverlay: true} : null, '', hash);
    }
    setRoute(parseHash(hash));
    window.scrollTo({top: 0, behavior: 'auto'});
  }, []);
  useEffect(() => {
    const sync = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => { window.removeEventListener('hashchange', sync); window.removeEventListener('popstate', sync); };
  }, []);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(FONT_KEY));
      return saved >= 14 && saved <= 22 ? saved : 16;
    } catch {
      return 16;
    }
  });

  const [readIds, setReadIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(READ_KEY);
      return parseStoredArray(raw, isString);
    } catch {
      return [];
    }
  });

  // No remote calls in V0.4. Keep stable, empty local collections for existing components.
  const user = null;
  const isAdmin = false;
  const [config] = useState<SiteConfigData | null>(null);
  const [remoteArtigos] = useState<RemoteArtigo[]>([]);
  const [remoteEstudos] = useState<RemoteEstudo[]>([]);
  const [remoteCartilhas] = useState<RemoteCartilha[]>([]);
  const [remoteVideos] = useState<RemoteVideo[]>([]);
  const [eventos] = useState<RemoteEvento[]>([]);
  const [busySlotIds] = useState<string[]>([]);
  const [agendamentos] = useState<AgendamentoRecord[]>([]);
  const [sugestoes] = useState<SugestaoRecord[]>([]);
  const [remoteRedeApoio] = useState<RedeApoioRecord[]>([]);
  const [indicadoresAlcance] = useState<IndicadorAlcanceRecord[]>([]);
  const [familyMaterials] = useState<MaterialFamiliaRecord[]>([]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const id = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(id);
  }, [toastMsg]);

  useEffect(() => {
    document.documentElement.style.setProperty('--fs', `${fontSize}px`);
    try {
      localStorage.setItem(FONT_KEY, String(fontSize));
    } catch {
      // ignore
    }
  }, [fontSize]);

  const catalog = useMemo(
    () =>
      buildKnowledgeCatalog({
        artigos: remoteArtigos,
        estudos: remoteEstudos,
        cartilhas: remoteCartilhas,
        videos: remoteVideos,
      }),
    [remoteArtigos, remoteEstudos, remoteCartilhas, remoteVideos]
  );

  const toggleReadId = useCallback((id: string) => {
    setReadIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(READ_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const openPage = useCallback((pageId: PortalPageId | null) => navigate(pageId ? `#paginas/${pageId}` : '#paginas'), [navigate]);
  const navigateTab = useCallback((tab: MainTab) => navigate(`#${tab}`), [navigate]);
  const handleOpenRoute = useCallback((target: string) => {
    const hash = catalogRouteToHash(target);
    if (hash) navigate(overlayHash(hash, window.location.hash));
    else showToast('Conteúdo não disponível na prévia local.');
  }, [navigate, showToast]);
  const openAiWithPrompt = useCallback((_prompt?: string) => showToast(PREVIEW_MESSAGE), [showToast]);
  const openModalItem = (kind: string, id: string) => handleOpenRoute(`${kind}:${id}`);
  const closeModal = () => {
    if (window.history.state?.ludiOverlay === true) window.history.back();
    else navigate(route.returnHash || '#inicio', true);
  };

  return (
    <ErrorBoundary>
      <header className="top">
        <div className="wrap">
          <button
            type="button"
            className="brand"
            onClick={() => navigateTab('inicio')}
            aria-label="Voltar para a página inicial"
          >
            <BrotinhoMascot width={46} />
            <span className="brand-tx">
              <b>Ludicamente</b>
              <small className="l1">Orientação Parental · Portal das famílias</small>
              <small className="l2">Psicologia, psicopedagogia e estudos</small>
            </span>
          </button>

          <div className="fsbtns">
            <button
              type="button"
              onClick={() => navigate(overlayHash('#busca', window.location.hash))}
              aria-label="Buscar no portal"
              title="Buscar no portal"
            >
              🔍
            </button>
            <button
              type="button"
              onClick={() => setFontSize((f) => Math.max(14, f - 1))}
              aria-label="Diminuir fonte"
            >
              A−
            </button>
            <button
              type="button"
              onClick={() => setFontSize((f) => Math.min(22, f + 1))}
              aria-label="Aumentar fonte"
            >
              A+
            </button>
            <button
              type="button"
              className="quem"
              aria-current={activeTab === 'sobre' ? 'page' : undefined}
              onClick={() => navigateTab('sobre')}
            >
              👩‍⚕️ <span>Quem sou</span>
            </button>
            <button
              type="button"
              className="ia-top-btn"
              onClick={() => openAiWithPrompt()}
              disabled aria-label="IA indisponível nesta prévia"
            >
              🤖 <span>IA em preparação</span>
            </button>
          </div>
        </div>
      </header>

      <nav className="tabs" aria-label="Navegação principal">
        <div className="wrap" role="tablist">
          <button
            type="button"
            role="tab"
            className="tab"
            aria-selected={activeTab === 'inicio'}
            onClick={() => navigateTab('inicio')}
          >
            <span className="e">🏠</span>
            <span className="n-longo">Início</span>
            <span className="n-curto">Início</span>
          </button>
          <button
            type="button"
            role="tab"
            className="tab"
            aria-selected={activeTab === 'paginas'}
            onClick={() => openPage(null)}
          >
            <span className="e">🧭</span>
            <span className="n-longo">Páginas</span>
            <span className="n-curto">Páginas</span>
          </button>
          <button
            type="button"
            role="tab"
            className="tab"
            aria-selected={activeTab === 'aprender'}
            onClick={() => navigateTab('aprender')}
          >
            <span className="e">📚</span>
            <span className="n-longo">Aprender</span>
            <span className="n-curto">Aprender</span>
          </button>
          <button
            type="button"
            role="tab"
            className="tab"
            aria-selected={activeTab === 'crianca'}
            onClick={() => navigateTab('crianca')}
          >
            <span className="e">🧸</span>
            <span className="n-longo">Com a criança</span>
            <span className="n-curto">Criança</span>
          </button>
          <button
            type="button"
            role="tab"
            className="tab"
            aria-selected={activeTab === 'familia'}
            onClick={() => navigateTab('familia')}
          >
            <span className="e">💛</span>
            <span className="n-longo">Para a família</span>
            <span className="n-curto">Família</span>
          </button>
        </div>
      </nav>

      <main className="wrap">
        <div className="widget" role="status" style={{marginTop: 12, padding: 12}}>Prévia técnica V0.4 · não destinada ao público. IA, agendamentos, mensagens e acesso administrativo estão desativados. Não insira dados pessoais.</div>
        {activeTab === 'inicio' && (
          <HomePage
            config={config}
            remoteArtigos={remoteArtigos}
            remoteEstudos={remoteEstudos}
            remoteCartilhas={remoteCartilhas}
            remoteVideos={remoteVideos}
            eventos={eventos}
            readIds={readIds}
            onNavigateTab={navigateTab}
            onOpenPage={(pageId) => openPage(pageId)}
            onOpenTool={(toolId) => handleOpenRoute(`crianca:${toolId}`)}
            onOpenFamSec={(secId) => handleOpenRoute(`familia:${secId}`)}
            onOpenModalItem={openModalItem}
            onOpenAiChat={openAiWithPrompt}
          />
        )}

        {activeTab === 'paginas' && (
          <PortalPagesHub
            activePageId={activePageId}
            onSelectPage={(pageId) => openPage(pageId)}
            user={user}
            isAdmin={isAdmin}
            config={config}
            remoteArtigos={remoteArtigos}
            remoteEstudos={remoteEstudos}
            remoteCartilhas={remoteCartilhas}
            remoteVideos={remoteVideos}
            eventos={eventos}
            agendamentos={agendamentos}
            sugestoes={sugestoes}
            catalog={catalog}
            familyMaterials={familyMaterials}
            indicadoresAlcance={indicadoresAlcance}
            remoteRedeApoio={remoteRedeApoio}
            readIds={readIds}
            onOpenRoute={handleOpenRoute}
            onOpenAiChat={openAiWithPrompt}
            onToast={showToast}
            onRecordInteraction={() => {}}
          />
        )}

        {activeTab === 'aprender' && (
          <AprenderPage
            tema={apTema}
            tipo={apTipo}
            onChangeTema={setApTema}
            onChangeTipo={(tipo) => navigate(tipo === 'todos' ? '#aprender' : `#aprender/${tipo}`)}
            remoteArtigos={remoteArtigos}
            remoteEstudos={remoteEstudos}
            remoteCartilhas={remoteCartilhas}
            remoteVideos={remoteVideos}
            readIds={readIds}
            onOpenModalItem={openModalItem}
            onOpenTool={(toolId) => handleOpenRoute(`crianca:${toolId}`)}
          />
        )}

        {activeTab === 'crianca' && (
          <CriancaPage
            activeTool={activeTool}
            onSelectTool={(id) => navigate(id ? `#crianca/${id}` : '#crianca')}
            onToast={showToast}
          />
        )}

        {activeTab === 'familia' && (
          <FamiliaPage
            activeSec={activeFamSec}
            activeItem={activeFamItem}
            onSelectSec={(id) => navigate(id ? `#familia/${id}` : '#familia')}
            config={config}
            eventos={eventos}
            busySlotIds={busySlotIds}
            readIds={readIds}
            onOpenRoute={handleOpenRoute}
            onOpenAiChat={openAiWithPrompt}
            onToast={showToast}
          />
        )}

        {activeTab === 'sobre' && <SobrePage config={config} />}

        {activeTab === 'admin' && <div className="widget" role="status"><h2>Área administrativa em preparação</h2><p>{PREVIEW_MESSAGE}</p></div>}
      </main>

      <footer>
        <div className="wrap">
          <div>
            <h3>🌱 Ludicamente, Orientação Parental</h3>
            <p>
              Conteúdos de Psicologia, Psicopedagogia, Neurodiversidade e Orientação Parental em linguagem acolhedora para famílias.
            </p>
            <div className="btns" style={{ marginTop: 12 }}>
              <button
                type="button"
                className="btn light sm"
                disabled onClick={() => navigateTab('admin')}
              >
                🔒 Administração em preparação
              </button>
              <button
                type="button"
                className="btn coral sm"
                disabled onClick={() => openAiWithPrompt()}
              >
                🤖 IA em preparação
              </button>
            </div>
          </div>

          <div>
            <h3>Atendimento &amp; Apoio</h3>
            <p>
              📍 {config?.local || 'Locais de atendimento a confirmar'}
            </p>
            <p>🕘 {config?.horario || 'Horários a confirmar'}</p>
            {config?.whatsapp ? <p>💬 WhatsApp: {config.whatsapp}</p> : null}
          </div>

          <p className="peq">
            Este portal tem caráter educativo e de apoio às famílias; não substitui avaliação ou atendimento clínico individualizado.
          </p>
        </div>
      </footer>

      <ContentModal
        target={modalTarget}
        onClose={closeModal}
        remoteArtigos={remoteArtigos}
        remoteEstudos={remoteEstudos}
        remoteCartilhas={remoteCartilhas}
        catalog={catalog}
        readIds={readIds}
        onToggleRead={toggleReadId}
        onSelectRoute={handleOpenRoute}
        onToast={showToast}
        onOpenAiWithQuestion={(q) => openAiWithPrompt(q)}
      />

      {toastMsg ? (
        <div className="toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      ) : null}
    </ErrorBoundary>
  );
}
