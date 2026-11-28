import React, { useEffect, useState } from 'react';
import { resolveReading, downloadReading, printReading } from '../utils/readingMaterial';
import {
  RemoteArtigo,
  RemoteCartilha,
  RemoteEstudo,
} from '../services/preview';
import { KnowledgeDoc, searchPortalContent } from '../utils/knowledgeSearch';

export type ModalTarget =
  | { kind: 'artigo'; id: string }
  | { kind: 'estudo'; id: string }
  | { kind: 'cartilha'; id: string }
  | { kind: 'artigo-remoto'; id: string }
  | { kind: 'estudo-remoto'; id: string }
  | { kind: 'cartilha-remota'; id: string }
  | { kind: 'busca' }
  | null;

interface ContentModalProps {
  target: ModalTarget;
  onClose: () => void;
  remoteArtigos: RemoteArtigo[];
  remoteEstudos: RemoteEstudo[];
  remoteCartilhas: RemoteCartilha[];
  catalog: KnowledgeDoc[];
  readIds: string[];
  onToggleRead: (id: string) => void;
  onSelectRoute: (route: string) => void;
  onToast: (msg: string) => void;
  onOpenAiWithQuestion: (question: string) => void;
}

export const ContentModal: React.FC<ContentModalProps> = ({
  target,
  onClose,
  remoteArtigos,
  remoteEstudos,
  remoteCartilhas,
  catalog,
  readIds,
  onToggleRead,
  onSelectRoute,
  onToast,
  onOpenAiWithQuestion,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    setSpeaking(false);
    return () => {
      try {
        window.speechSynthesis?.cancel();
      } catch {
        // ignore
      }
    };
  }, [target]);

  if (!target) return null;

  if (target.kind === 'busca') {
    const hits = searchPortalContent(searchQuery, catalog, 'todos', 14);
    return (
      <div
        className="modal"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="folha" role="dialog" aria-modal="true" aria-label="Buscar no portal">
          <div className="cab" style={{ background: 'var(--sky-l)' }}>
            <button type="button" className="fechar" onClick={onClose} aria-label="Fechar busca">
              ✕
            </button>
            <h2>🔍 Buscar no portal</h2>
            <input
              type="search"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Digite um tema: crise, telas, escola, TDAH, direitos, timer..."
              aria-label="Campo de busca"
              style={{ marginTop: 10 }}
            />
          </div>
          <div className="busca-res" style={{ padding: '12px 22px 22px' }}>
            {hits.map((h) => (
              <button
                key={`${h.kind}-${h.id}`}
                type="button"
                onClick={() => {
                  onSelectRoute(h.route);
                }}
              >
                <span style={{ fontSize: '1.3rem' }}>{h.badge.split(' ')[0]}</span>
                <span style={{ flex: 1 }}>
                  <b>{h.title}</b>
                  <small>{h.summary}</small>
                </span>
              </button>
            ))}
            {hits.length === 0 ? (
              <div className="vazio" style={{ marginTop: 10 }}>
                Nenhum resultado encontrado para &quot;{searchQuery}&quot;.
                <div className="btns" style={{ justifyContent: 'center', marginTop: 10 }}>
                  <button
                    type="button"
                    className="btn coral sm"
                    disabled onClick={() => {
                      onClose();
                      onOpenAiWithQuestion(searchQuery);
                    }}
                  >
                    🤖 IA em preparação
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  const material = resolveReading(target, remoteArtigos, remoteEstudos, remoteCartilhas);
  if (!material) return null;
  const { title, emoji, areaCor, subtitle, paragraphs, markReadId } = material;

  const fullSpeakText = `${title}. ${paragraphs
    .map((b) => (b[0] === 'ul' ? b[1].join('. ') : b[1]))
    .join('. ')}`;

  const handleToggleSpeak = () => {
    if (!('speechSynthesis' in window)) {
      onToast('Áudio de leitura não disponível neste navegador.');
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(fullSpeakText);
    u.lang = 'pt-BR';
    u.rate = 0.95;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(u);
  };


  return (
    <div
      className="modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="folha" role="dialog" aria-modal="true" aria-label={title}>
        <div className="cab" style={{ background: `var(--${areaCor}-l)` }}>
          <button type="button" className="fechar" onClick={onClose} aria-label="Fechar leitura">
            ✕
          </button>
          <div className="meta-inline" style={{ paddingTop: 0 }}>
            <span>{subtitle}</span>
          </div>
          <h2>
            {emoji} {title}
          </h2>
        </div>

        <div className="corpo">
          {paragraphs.map((b, i) => {
            if (b[0] === 'h') return <h3 key={i}>{b[1]}</h3>;
            if (b[0] === 'dica') return <div key={i} className="dica">{b[1]}</div>;
            if (b[0] === 'ul') {
              return (
                <ul key={i}>
                  {b[1].map((li, j) => (
                    <li key={j}>{li}</li>
                  ))}
                </ul>
              );
            }
            return <p key={i}>{b[1]}</p>;
          })}

          <p className="sub">Avaliações online em preparação.</p>
        </div>

        <div className="acoes">
          {markReadId ? (
            <button
              type="button"
              className={`btn sm ${readIds.includes(markReadId) ? 'mint' : 'sun'}`}
              onClick={() => onToggleRead(markReadId!)}
            >
              {readIds.includes(markReadId) ? '✔ Lido na jornada' : '⭐ Marcar como lido'}
            </button>
          ) : null}
          <button type="button" className="btn lav sm" onClick={handleToggleSpeak}>
            {speaking ? '⏸ Parar leitura' : '🔊 Ouvir'}
          </button>
          <button type="button" className="btn sky sm" onClick={() => downloadReading(material)}>
            ⬇ Baixar texto
          </button>
          <button type="button" className="btn ghost sm" onClick={() => { if (!printReading(material)) onToast('Permita abrir a prévia de impressão no navegador.'); }}>🖨️ Imprimir</button>
          <button
            type="button"
            className="btn coral sm"
            disabled onClick={() => {
              onClose();
              onOpenAiWithQuestion(`Li "${title}". Pode me dar um exemplo prático para aplicar em casa?`);
            }}
          >
            🤖 IA em preparação
          </button>
          <button type="button" className="btn ghost sm" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
