import { getDb } from './_lib/mongodb.js';
import { verifyToken } from './_lib/auth.js';
import cors from 'cors';

const corsHandler = cors({ origin: '*' });

export default async function handler(req, res) {
  await new Promise((resolve) => corsHandler(req, res, resolve));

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

  // Construir cláusulas (búsqueda + filtros)
  const clauses = [];

  // Búsqueda principal: texto o wildcard (si no hay término)
  if (q && q.trim()) {
    clauses.push({
      text: { query: q.trim(), path: ['title', 'description'] }
    });
  } else {
    clauses.push({
      wildcard: { query: '*', path: 'title', allowAnalyzedField: true }
    });
  }

  // Filtros por facets
    if (category) {
    clauses.push({ equals: { path: 'category', value: category } });
    }
    if (entityLabel) {
    clauses.push({ equals: { path: 'entities.label', value: entityLabel } });
    }

  // Rango de precio
  if (minPrice || maxPrice) {
    const range = {};
    if (minPrice) range.gte = Number(minPrice);
    if (maxPrice) range.lte = Number(maxPrice);
    clauses.push({ range: { path: 'price', ...range } });
  }

  // Rango de fecha (formato dd/mm/yyyy, comparación lexicográfica)
  if (dateFrom || dateTo) {
    const dateRange = {};
    if (dateFrom) dateRange.gte = dateFrom;
    if (dateTo) dateRange.lte = dateTo;
    clauses.push({ range: { path: 'meta.createdAt', ...dateRange } });
  }

  // Construir el operador de búsqueda final
  const searchOperator = {
    index: 'default',
    highlight: { path: ['short_description', 'title'] }
  };

  if (clauses.length === 1) {
    // Solo una cláusula → asignarla directamente (sin compound)
    Object.assign(searchOperator, clauses[0]);
  } else {
    // Varias cláusulas → compound must
    searchOperator.compound = { must: clauses };
  }

  // Definición de facetas (usa los mismos campos tokenizados)
  const facetDefinition = {
    categoryFacet: { type: 'string', path: 'category' },
    priceFacet: {
      type: 'number',
      path: 'price',
      boundaries: [0, 5000, 10000, 15000, 20000]
    },
    entityLabelFacet: { type: 'string', path: 'entities.label' },
    dateFacet: { type: 'string', path: 'meta.createdAt' }
  };

  try {
    // 1. Resultados
    const resultsPipeline = [
      { $search: searchOperator },
      { $skip: skip },
      { $limit: pageSize }
    ];
    const results = await collection.aggregate(resultsPipeline).toArray();

    // 2. Facetas y conteo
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