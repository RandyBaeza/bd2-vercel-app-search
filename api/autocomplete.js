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

  const { q = '' } = req.query;
  if (!q.trim()) return res.status(200).json([]);

  try {
    const db = await getDb();
    const collection = db.collection('documents');
    const pipeline = [
      {
        $search: {
          index: 'default',
          autocomplete: {
            query: q,
            path: 'title'
          }
        }
      },
      { $limit: 10 },
      { $project: { _id: 0, title: 1 } }
    ];
    const docs = await collection.aggregate(pipeline).toArray();
    res.status(200).json(docs.map(d => d.title));
  } catch (error) {
    console.error('Error en autocompletado:', error);
    res.status(500).json({ error: 'Error interno' });
  }
}