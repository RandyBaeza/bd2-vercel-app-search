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

  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'ID requerido' });

  try {
    const db = await getDb();
    const collection = db.collection('documents');

    // obtiene el documento
    const doc = await collection.findOne({ id: Number(id) }, { projection: { _id: 0 } });
    if (!doc) return res.status(404).json({ error: 'Documento no encontrado' });
    res.status(200).json(doc);
  } catch (error) {
    res.status(500).json({ error: 'Error interno' });
  }
}