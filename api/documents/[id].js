import { getDb } from '../_lib/mongodb.js';
import { verifyToken } from '../_lib/auth.js';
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

  const { id, q } = req.query;
  if (!id) return res.status(400).json({ error: 'ID requerido' });

  try {
    const db = await getDb();
    const collection = db.collection('documents');

    // con query, obtener el documento con highlighting
    if (q && q.trim()) {
      const pipeline = [
        {
          $search: {
            index: 'default',
            text: { query: q.trim(), path: ['title', 'description'] },
            highlight: { path: ['short_description', 'title'] }
          }
        },
        { $match: { id: Number(id) } },
        {
          $project: {
            doc: '$$ROOT',
            searchHighlights: { $meta: 'searchHighlights' }
          }
        }
      ];

      const rawResults = await collection.aggregate(pipeline).toArray();
      if (!rawResults.length) return res.status(404).json({ error: 'Documento no encontrado' });

      const { _id, ...doc } = rawResults[0].doc;
      const highlightedTexts = {};

      const highlights = rawResults[0].searchHighlights;
      if (highlights && Array.isArray(highlights)) {
        for (const hl of highlights) {
          const combined = hl.texts
            .map(t => (t.type === 'hit' ? `<mark>${t.value}</mark>` : t.value))
            .join('');
          if (combined) {
            highlightedTexts[hl.path] = [combined];
          }
        }
      }

      return res.status(200).json({ ...doc, highlight: highlightedTexts });
    }

    // sin query, obtener el documento 
    const doc = await collection.findOne({ id: Number(id) }, { projection: { _id: 0 } });
    if (!doc) return res.status(404).json({ error: 'Documento no encontrado' });
    return res.status(200).json(doc);
  } catch (error) {
    console.error('Error obteniendo documento:', error);
    return res.status(500).json({ error: 'Error interno' });
  }
}