import { getDb } from './_lib/mongodb.js';
import { verifyToken } from './_lib/auth.js';
import cors from 'cors';

const corsHandler = cors({ origin: '*' });

export default async function handler(req, res) {
  await new Promise((resolve) => corsHandler(req, res, resolve));

  // valida que el usuario tenga un token valido
  try {
    await verifyToken(req);
  } catch (e) {
    return res.status(401).json({ error: e.message });
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  const {
    q = '',
    category,
    entityLabel,
    minPrice,
    maxPrice,
    dateFrom,
    dateTo,
    page = 1
  } = req.query;

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const pageSize = 10;
  const skip = (pageNum - 1) * pageSize;

  const db = await getDb();
  const collection = db.collection('documents');

  // clausulas de busquedas y filtros
  const clauses = [];

  // busqueda textual
  if (q && q.trim()) {
    clauses.push({
      text: { query: q.trim(), path: ['title', 'description'] }
    });
  } else {
    // devuelve todos los documentos cuando no hay busqueda
    clauses.push({
      wildcard: { query: '*', path: 'title', allowAnalyzedField: true }
    });
  }

  // filtros por facets
  if (category) {
    clauses.push({ equals: { path: 'category', value: category } });
  }
  if (entityLabel) {
    clauses.push({ equals: { path: 'entities.label', value: entityLabel } });
  }

  // rango de precio
  if (minPrice || maxPrice) {
    const range = {};
    if (minPrice) range.gte = Number(minPrice);
    if (maxPrice) range.lte = Number(maxPrice);
    clauses.push({ range: { path: 'price', ...range } });
  }

  const searchOperator = {
    index: 'default'
  };

  // solo activar highlighting si hay una busqueda
  if (q && q.trim()) {
    searchOperator.highlight = { path: ['short_description', 'title'] };
  }

  if (clauses.length === 1) {
    Object.assign(searchOperator, clauses[0]);
  } else {
    searchOperator.compound = { must: clauses };
  }

  // definición de facets
  const facetDefinition = {
    categoryFacet: { type: 'string', path: 'category' },
    priceFacet: { type: 'number', path: 'price', boundaries: [0, 5000, 10000, 15000, 20000] },
    entityLabelFacet: { type: 'string', path: 'entities.label' },
    dateFacet: { type: 'string', path: 'meta.createdAt' }
  };

  try {
    // obtiene los resultados
    const resultsPipeline = [
      { $search: searchOperator },
      { $skip: skip },
      { $limit: pageSize },
      {
        $project: { // obtiene las partes resaltadas
          doc: '$$ROOT',
          searchHighlights: { $meta: 'searchHighlights' }
        }
      }
    ];

    const rawResults = await collection.aggregate(resultsPipeline).toArray();

    const results = rawResults.map(item => {
      const { _id, ...doc } = item.doc;
      const highlightedTexts = {};

      if (item.searchHighlights && Array.isArray(item.searchHighlights)) {
        for (const hl of item.searchHighlights) {
          const path = hl.path;
          const combined = hl.texts
            .map(t => (t.type === 'hit' ? `<mark>${t.value}</mark>` : t.value))
            .join('');
          if (combined) {
            highlightedTexts[path] = [combined];
          }
        }
      }

      return { ...doc, highlight: highlightedTexts };
    });

    // obtiene las facetas y el numero de documentos encontrados
    const metaPipeline = [
      {
        $searchMeta: {
          index: 'default',
          facet: { facets: facetDefinition },
          count: { type: 'total' }
        }
      }
    ];
    const metaResult = await collection.aggregate(metaPipeline).toArray();
    const metadata = metaResult[0] || {};
    const facets = metadata.facet || {};
    const totalCount = metadata.count?.total || 0;
    const totalPages = Math.ceil(totalCount / pageSize);

    return res.status(200).json({
      results,
      facets,
      totalCount,
      page: pageNum,
      totalPages
    });
  } catch (error) {
    console.error('Error en búsqueda:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}