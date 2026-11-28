import React from 'react';
import { SOBRE_PADRAO } from '../data/portalData';
import { SiteConfigData } from '../services/preview';
import { BrotinhoMascot } from './BrotinhoMascot';

interface SobrePageProps {
  config: SiteConfigData | null;
}

export const SobrePage: React.FC<SobrePageProps> = ({ config }) => {
  const getField = (k: keyof typeof SOBRE_PADRAO) => {
    const val = config?.[k];
    return val && val.trim() ? val.trim() : SOBRE_PADRAO[k];
  };

  const toLines = (k: keyof typeof SOBRE_PADRAO) =>
    getField(k)
      .split(/\n+/)
      .map((x) => x.trim())
      .filter(Boolean);

  const icF = ['🎓', '📚', '🧠', '🧩', '⭐', '📜'];
  const icA = ['💗', '📚', '♾️', '👨‍👩‍👧', '🏫', '🌱'];
  const icL = ['🏥', '🌼', '📍', '📍'];

  return (
    <section className="page" aria-label="Quem sou">
      <p className="sub">Prévia educativa. Identificação profissional e atendimento serão divulgados após confirmação.</p>
      <div className="perfil">
        <span className="blob" style={{ width: 200, height: 200, background: '#FFB938', right: -70, top: -80 }} />
        <div className="foto">
          <BrotinhoMascot width={130} />
        </div>
        <div style={{ position: 'relative' }}>
          <span className="tag" style={{ background: 'var(--card)' }}>👋 Conheça o projeto</span>
          <h1 style={{ marginTop: 8 }}>Ludicamente</h1>
          <div style={{ fontWeight: 800, color: 'var(--muted)', margin: '4px 0 10px' }}>
            Orientação parental · Conteúdo educativo
          </div>
          <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{getField('sobre')}</p>
          <div className="selos">
            <span>🌱 Desenvolvimento infantil</span>
            <span>🧩 Inclusão</span>
            <span>👧 Crianças e adolescentes</span>
          </div>
        </div>
      </div>

      <div className="secao two">
        <div className="widget">
          <h3>🎓 Equipe</h3>
          <ul className="lista-ic">
            {toLines('formacoes').map((line, idx) => (
              <li key={line}>
                <span className="i" style={{ background: 'var(--lav-l)' }}>{icF[idx % icF.length]}</span>
                <span style={{ paddingTop: 6 }}>{line}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="widget">
          <h3>💼 Como o portal pode ajudar</h3>
          <ul className="lista-ic">
            {toLines('atuacao').map((line, idx) => (
              <li key={line}>
                <span className="i" style={{ background: 'var(--coral-l)' }}>{icA[idx % icA.length]}</span>
                <span style={{ paddingTop: 6 }}>{line}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="secao two">
        <div className="widget">
          <h3>🌱 Nossa proposta educativa</h3>
          <p style={{ margin: '0 0 10px', color: 'var(--muted)' }}>
            A criança pode aprender brincando, dentro da rotina e a partir de seus interesses. O conteúdo incentiva comunicação, autonomia e bem-estar, respeitando o tempo de cada criança.
          </p>
          <p style={{ margin: 0, color: 'var(--muted)' }}>
            A família e a escola fazem parte do processo: orientação aos pais e parceria com os professores
            ajudam a criança a levar o que aprende para a vida.
          </p>
        </div>

        <div className="widget">
          <h3>📍 Informações de atendimento</h3>
          <ul className="lista-ic">
            {toLines('locais').map((line, idx) => (
              <li key={line}>
                <span className="i" style={{ background: 'var(--mint-l)' }}>{icL[idx % icL.length]}</span>
                <span style={{ paddingTop: 6 }}>{line}</span>
              </li>
            ))}
          </ul>
          {config?.local || config?.horario || config?.whatsapp || config?.instagram ? (
            <div className="nota" style={{ marginTop: 14 }}>
              {config.local ? <div>📍 {config.local}</div> : null}
              {config.horario ? <div>🕘 {config.horario}</div> : null}
              {config.whatsapp ? <div>💬 WhatsApp: {config.whatsapp}</div> : null}
              {config.instagram ? <div>📸 Instagram: {config.instagram}</div> : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
};
