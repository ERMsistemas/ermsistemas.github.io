import test from 'node:test';
import assert from 'node:assert/strict';
import { PLATFORM_PAGES, REDE_APOIO_BASE } from '../data/pagesData';
import {
  buildAllLibraryItems,
  buildIndividualizedRecommendations,
  computeEducationalIndicators,
  filterLibraryItems,
  filterPracticalActivities,
  filterSupportNetwork,
  isPortalPageId,
} from './portalPages';

test('PLATFORM_PAGES includes all 15 requested pages with valid unique IDs', () => {
  assert.equal(PLATFORM_PAGES.length, 15);
  const ids = new Set(PLATFORM_PAGES.map((p) => p.id));
  assert.equal(ids.size, 15);
  assert.equal(isPortalPageId('desenvolvimento-infantil'), true);
  assert.equal(isPortalPageId('indicadores'), true);
  assert.equal(isPortalPageId('inexistente'), false);
});

test('filterLibraryItems filters by kind, area, and accent-insensitive query', () => {
  const all = buildAllLibraryItems({
    videos: [
      {
        id: 'vid-1',
        area: 'psicologia',
        titulo: 'Controle parental na prática',
        link: 'https://youtube.com/watch?v=123',
        descricao: 'Passo a passo em casa',
      },
    ],
  });

  const livros = filterLibraryItems(all, { kind: 'livro' });
  assert.ok(livros.length >= 5);
  assert.ok(livros.every((x) => x.kind === 'livro'));

  const autismoQuery = filterLibraryItems(all, { query: 'autismo' });
  assert.ok(autismoQuery.length > 0);

  const videoItems = filterLibraryItems(all, { kind: 'video' });
  assert.equal(videoItems.length, 1);
});

test('filterSupportNetwork filters by category and search text', () => {
  const direitos = filterSupportNetwork(REDE_APOIO_BASE, { categoria: 'direitos' });
  assert.ok(direitos.length >= 2);
  assert.ok(direitos.every((x) => x.categoria === 'direitos'));

  const cvv = filterSupportNetwork(REDE_APOIO_BASE, { query: '188' });
  assert.equal(cvv.length, 1);
  assert.equal(cvv[0].id, 'rede-cvv');
});

test('filterPracticalActivities respects age filter while preserving universal exercises', () => {
  const todas = filterPracticalActivities(undefined, 'todos');
  const pequenas = filterPracticalActivities(undefined, '2-5');
  assert.ok(todas.length >= 6);
  assert.ok(pequenas.every((a) => a.idade === 'todas' || a.idade === '2-5'));
});

test('buildIndividualizedRecommendations returns tailored guidance and valid routes', () => {
  const rec = buildIndividualizedRecommendations({ idade: '7-11', desafio: 'tdah' });
  assert.ok(rec.titulo.includes('TDAH'));
  assert.ok(rec.resumo.includes('7 a 11 anos'));
  assert.ok(rec.passos.some((p) => p.route.startsWith('pagina:')));
});

test('computeEducationalIndicators aggregates real reach totals without synthetic inflation', () => {
  const stats = computeEducationalIndicators({
    reachDocs: [
      { pageId: 'autismo', visualizacoes: 12, interacoes: 4 },
      { pageId: 'biblioteca-digital', visualizacoes: 7, interacoes: 2 },
    ],
    totalCatalogItems: 42,
    remotePublishedCount: 3,
    readCount: 5,
    completedPracticesCount: 2,
    eventsCount: 1,
    supportNodesCount: 7,
  });

  assert.equal(stats.rows.length, 15);
  assert.equal(stats.totalViews, 19);
  assert.equal(stats.totalInteractions, 6);
  assert.equal(stats.topPage?.pageId, 'autismo');
  assert.equal(stats.topPage?.totalEngajamento, 16);
});
