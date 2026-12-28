// Pintu masuk Netlify (gratis). Logika sama dengan Firebase: functions/handler.mjs
import {initializeApp, getApps, cert} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
import {getDatabase} from 'firebase-admin/database';
import {handle} from '../../functions/handler.mjs';

export const config = {path: '/api'};

export default async req => {
  try {
    const env = process.env;
    if (!getApps().length) initializeApp({
      credential: cert({
        projectId: 'jasa-in',
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
        privateKey: String(env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n')
      }),
      databaseURL: 'https://jasa-in-default-rtdb.asia-southeast1.firebasedatabase.app'
    });
    const body = await req.json().catch(() => null);
    const siteUrl = env.SITE_URL || env.URL;
    const r = await handle(
      {method: req.method, authorization: req.headers.get('authorization'), body},
      {db: getDatabase(), auth: getAuth(), env, siteUrl}
    );
    return Response.json(r.data, {status: r.status});
  } catch (e) {
    console.error(e.message);
    return Response.json({error: 'Gagal diproses server'}, {status: 500});
  }
};
