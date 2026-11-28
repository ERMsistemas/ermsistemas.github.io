import { ARTIGOS, ESTUDOS_BASE, CARTILHAS } from './portalData';

// Ordem editorial do acervo inicial. Datas de publicações futuras devem ser reais.
export type LocalNewsKind = 'artigo' | 'estudo' | 'cartilha';
export const NOVIDADES_LOCAIS: { kind: LocalNewsKind; id: string; criadoEm?: number }[] = [
  { kind: 'artigo', id: 'crise' },
  { kind: 'artigo', id: 'caa' },
  { kind: 'cartilha', id: 'c-crise' },
  { kind: 'estudo', id: 'est-caa-fala' },
  { kind: 'artigo', id: 'limites' },
  { kind: 'cartilha', id: 'c-estudos' },
];
export function localNews() {
  return NOVIDADES_LOCAIS.flatMap(({kind,id,criadoEm}) => {
    const item = (kind === 'artigo' ? ARTIGOS : kind === 'estudo' ? ESTUDOS_BASE : CARTILHAS).find(i => i.id === id);
    return item ? [{ kind, id, titulo: item.titulo, resumo: item.resumo, area: item.area, emoji: 'e' in item ? item.e : '📄', criadoEm: criadoEm || 0 }] : [];
  });
}
