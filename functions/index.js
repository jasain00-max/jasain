// Pintu masuk Cloud Functions. Seluruh logika ada di handler.mjs.
import {initializeApp,getApps} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getDatabase} from 'firebase-admin/database';
import {onRequest} from 'firebase-functions/v2/https';
import {defineSecret} from 'firebase-functions/params';
import {handle} from './handler.mjs';

const SECRETS = defineSecret('JASA_SECRETS');
const DATABASE_URL = 'https://jasa-in-default-rtdb.asia-southeast1.firebasedatabase.app';
const OPTIONS = {region:'asia-southeast1', secrets:[SECRETS], timeoutSeconds:60, maxInstances:5};

export const api = onRequest(OPTIONS, async (req, res) => {
  try {
    const env = JSON.parse(SECRETS.value() || '{}');
    if (!getApps().length) initializeApp({databaseURL: DATABASE_URL});
    const result = await handle(
      {method: req.method, authorization: req.get('authorization'), body: req.body},
      {db: getDatabase(), auth: getAuth(), env, siteUrl: env.SITE_URL || 'https://jasa-in.web.app'}
    );
    res.status(result.status).json(result.data);
  } catch (e) {
    console.error(e.message);
    res.status(500).json({error: 'Gagal diproses server'});
  }
});
