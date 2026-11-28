import { AREAS, ARTIGOS, CARTILHAS, ESTUDOS_BASE } from '../data/portalData';
import type { RemoteArtigo, RemoteEstudo, RemoteCartilha } from '../services/preview';

export type ReadingKind = 'artigo' | 'estudo' | 'cartilha' | 'artigo-remoto' | 'estudo-remoto' | 'cartilha-remota';
export type ReadingTarget = { kind: ReadingKind; id: string };
export type ReadingMaterial = { title: string; emoji: string; areaCor: string; subtitle: string; paragraphs: Array<['p' | 'h' | 'dica', string] | ['ul', string[]]>; markReadId: string | null; route?: string };
export function resolveReading(target: ReadingTarget, remoteArtigos: RemoteArtigo[] = [], remoteEstudos: RemoteEstudo[] = [], remoteCartilhas: RemoteCartilha[] = []): ReadingMaterial | null {
  let title = '';
  let emoji = '📖';
  let areaCor = 'coral';
  let subtitle = '';
  let paragraphs: Array<['p' | 'h' | 'dica', string] | ['ul', string[]]> = [];
  let markReadId: string | null = null;

  if (target.kind === 'artigo') {
    const a = ARTIGOS.find((x) => x.id === target.id);
    if (!a) return null;
    title = a.titulo;
    emoji = a.e;
    areaCor = AREAS[a.area].cor;
    subtitle = `${AREAS[a.area].nome} · ${a.idade}`;
    paragraphs = a.blocos;
    markReadId = a.id;
  } else if (target.kind === 'estudo') {
    const e = ESTUDOS_BASE.find((x) => x.id === target.id);
    if (!e) return null;
    title = e.titulo;
    emoji = '📄';
    areaCor = AREAS[e.area].cor;
    subtitle = `${e.autor} · ${e.ano} · ${e.fonte}`;
    paragraphs = [
      ['p', e.resumo],
      ...e.conteudo.split('\n').filter(Boolean).map((line) => ['p', line] as ['p', string]),
      ['dica', `Tags de referência: ${e.tags}`],
    ];
  } else if (target.kind === 'cartilha') {
    const c = CARTILHAS.find((x) => x.id === target.id);
    if (!c) return null;
    title = c.titulo;
    emoji = c.e;
    areaCor = AREAS[c.area].cor;
    subtitle = `Cartilha · ${AREAS[c.area].nome}`;
    paragraphs = c.blocos || [['p', c.resumo]];
  } else if (target.kind === 'artigo-remoto') {
    const r = remoteArtigos.find((x) => x.id === target.id);
    if (!r) return null;
    title = r.titulo;
    emoji = r.emoji || '📝';
    areaCor = AREAS[r.area]?.cor || 'coral';
    subtitle = `${AREAS[r.area]?.nome || r.area}${r.idade ? ` · ${r.idade}` : ''}`;
    paragraphs = [
      ['p', r.resumo],
      ...r.conteudo.split('\n').filter(Boolean).map((line) => ['p', line] as ['p', string]),
    ];
  } else if (target.kind === 'estudo-remoto') {
    const r = remoteEstudos.find((x) => x.id === target.id);
    if (!r) return null;
    title = r.titulo;
    emoji = '📄';
    areaCor = AREAS[r.area]?.cor || 'lav';
    subtitle = `${r.autor || 'Equipe Ludicamente'}${r.ano ? ` · ${r.ano}` : ''}${r.fonte ? ` · ${r.fonte}` : ''}`;
    paragraphs = [
      ['p', r.resumo],
      ...r.conteudo.split('\n').filter(Boolean).map((line) => ['p', line] as ['p', string]),
    ];
  } else if (target.kind === 'cartilha-remota') {
    const r = remoteCartilhas.find((x) => x.id === target.id);
    if (!r) return null;
    title = r.titulo;
    emoji = r.emoji || '📥';
    areaCor = AREAS[r.area]?.cor || 'sun';
    subtitle = `Cartilha · ${AREAS[r.area]?.nome || r.area}`;
    paragraphs = [
      ['p', r.resumo],
      ...r.conteudo.split('\n').filter(Boolean).map((line) => ['p', line] as ['p', string]),
    ];
  }

  return { title, emoji, areaCor, subtitle, paragraphs, markReadId, route: `${target.kind}:${target.id}` };
}

export function readingTargetFromRoute(route: string): ReadingTarget | null {
  const [kind, id, ...rest] = route.split(':');
  if (!id || rest.length || !['artigo','estudo','cartilha','artigo-remoto','estudo-remoto','cartilha-remota'].includes(kind)) return null;
  return { kind: kind as ReadingKind, id };
}
export function readingText(material: ReadingMaterial): string {
  return `${material.title}\n${material.subtitle}\n\n${material.paragraphs.map(b => b[0] === 'ul' ? b[1].map(li => `- ${li}`).join('\n') : b[1]).join('\n\n')}\n\nLudicamente, Orientação Parental`;
}
export function downloadReading(material: ReadingMaterial) {
  const url = URL.createObjectURL(new Blob([readingText(material)], {type: 'text/plain;charset=utf-8'}));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${material.title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'material-ludicamente'}.txt`;
  document.body.append(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const escapeHtml = (s: string) => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] || c));
export function printableReadingHtml(material: ReadingMaterial): string {
  const body = material.paragraphs.map(b => {
    if (b[0] === 'ul') return `<ul>${b[1].map(li => `<li>${escapeHtml(li)}</li>`).join('')}</ul>`;
    if (b[0] === 'h') return `<h2>${escapeHtml(b[1])}</h2>`;
    if (b[0] === 'dica') return `<p class="tip">${escapeHtml(b[1])}</p>`;
    return `<p>${escapeHtml(b[1])}</p>`;
  }).join('');
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(material.title)} | Ludicamente</title><style>
  @page { size: A4; margin: 18mm; }
  * { box-sizing: border-box; } body { margin: 24px auto; max-width: 180mm; padding: 0 18px; font: 12pt/1.55 Arial, sans-serif; color: #222; background: white; overflow-wrap: anywhere; }
  header { border-bottom: 2px solid #444; padding-bottom: 12px; margin-bottom: 20px; } h1 {font-size: 22pt; line-height: 1.2; margin: 10px 0;} h2 {font-size: 15pt; break-after: avoid; } p, li { white-space: pre-wrap; orphans: 3; widows: 3; } .tip {border-left: 3px solid #555; padding-left: 12px;} .sub {font-size: 10pt;} footer {border-top: 1px solid #888; margin-top: 24px; padding-top: 10px; font-size: 9pt;} .actions {display:flex;gap:12px; margin-bottom: 16px;} button {font: inherit; padding: 8px 14px; cursor:pointer;} @media print { body {margin:0; max-width:none; padding:0;} .actions {display:none;} }
  </style></head><body><div class="actions"><button type="button" id="print-material">Imprimir / Salvar em PDF</button><button type="button" id="close-material">Fechar</button></div><header><strong>Ludicamente · Orientação Parental</strong><h1>${escapeHtml(material.title)}</h1><p class="sub">${escapeHtml(material.subtitle)}</p></header><article>${body}</article><footer>Material educativo para famílias. Não substitui avaliação ou atendimento clínico individualizado.</footer></body></html>`;
}
export function printReading(material: ReadingMaterial): boolean {
  const preview = window.open('', '_blank');
  if (!preview) return false;
  try {
    preview.opener = null;
    preview.document.open();
    preview.document.write(printableReadingHtml(material));
    preview.document.close();
    preview.document.getElementById('print-material')?.addEventListener('click', () => preview.print());
    preview.document.getElementById('close-material')?.addEventListener('click', () => preview.close());
    preview.focus();
    // Keep the preview available after cancellation, including mobile browsers.
    window.setTimeout(() => { if (!preview.closed) { try { preview.print(); } catch { /* manual button remains */ } } }, 150);
    return true;
  } catch { preview.close(); return false; }
}
