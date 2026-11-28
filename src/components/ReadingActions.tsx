import React, { useState } from 'react';
import { ReadingMaterial, downloadReading, printReading } from '../utils/readingMaterial';
export function ReadingActions({material, onOpen}: {material: ReadingMaterial; onOpen: () => void}) {
  const [error, setError] = useState('');
  return <div style={{marginTop: 'auto', paddingTop: 8}}>
    <div className="btns" style={{marginTop: 0}}>
      <button type="button" className="btn sky sm" onClick={onOpen}>👀 Abrir</button>
      <button type="button" className="btn ghost sm" onClick={() => downloadReading(material)}>⬇ Baixar</button>
      <button type="button" className="btn ghost sm" onClick={() => setError(printReading(material) ? '' : 'Permita abrir a prévia de impressão no navegador.')}>🖨️ Imprimir</button>
    </div>
    {error && <p role="status" className="nota">{error}</p>}
  </div>;
}
