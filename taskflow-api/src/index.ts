import express, { Request, Response } from 'express';
import { Pool } from 'pg';
import { readFileSync } from 'node:fs';
import { VERSION } from './version';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));

function passwordFromEnvironment(): string {
  if (process.env.DB_PASSWORD_FILE) return readFileSync(process.env.DB_PASSWORD_FILE, 'utf8').trimEnd();
  if (process.env.DB_PASSWORD) return process.env.DB_PASSWORD;
  throw new Error('DB_PASSWORD_FILE or DB_PASSWORD required');
}
const sslMode = process.env.DB_SSL_MODE ?? 'verify-full';
if (!['verify-full', 'disable'].includes(sslMode)) throw new Error('Invalid DB_SSL_MODE');
if (sslMode === 'disable' && process.env.ALLOW_INSECURE_DB !== 'yes') {
  throw new Error('Refusing TLS-disabled database connection without ALLOW_INSECURE_DB=yes');
}
const caPath = process.env.DB_SSL_CA_FILE || '/app/certs/global-bundle.pem';
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'taskflow',
  user: process.env.DB_USER || 'taskflow',
  password: passwordFromEnvironment(),
  ssl: sslMode === 'verify-full' ? { ca: readFileSync(caPath, 'utf8'), rejectUnauthorized: true } : false,
  max: 5,
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000
});

app.get('/version', (_req: Request, res: Response) => {
  res.json({ application: 'TaskFlow', version: VERSION });
});
app.get('/health', async (_req: Request, res: Response) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected', version: VERSION });
  } catch (e) {
    console.error('DB health check failed:', e instanceof Error ? e.message : String(e));
    res.status(503).json({ status: 'degraded', database: 'unavailable', version: VERSION });
  }
});
app.get('/tasks', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT id, title, completed, created_at FROM tasks ORDER BY id');
    res.json(result.rows);
  } catch {
    res.status(503).json({ error: 'database_unavailable' });
  }
});
app.post('/tasks', async (req: Request, res: Response) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  if (!title || title.length > 120) { res.status(400).json({ error: 'title_required_max_120' }); return; }
  try {
    const result = await pool.query(
      'INSERT INTO tasks (title) VALUES ($1) RETURNING id, title, completed, created_at', [title]
    );
    res.status(201).json(result.rows[0]);
  } catch { res.status(503).json({ error: 'database_unavailable' }); }
});
app.get('/tasks/:id', async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) { res.status(400).json({ error: 'invalid_id' }); return; }
  try {
    const result = await pool.query('SELECT id, title, completed, created_at FROM tasks WHERE id=$1', [id]);
    if (!result.rowCount) { res.status(404).json({ error: 'not_found' }); return; }
    res.json(result.rows[0]);
  } catch { res.status(503).json({ error: 'database_unavailable' }); }
});
const port = Number(process.env.PORT || '3000');
const server = app.listen(port, '0.0.0.0', () => console.log(`TaskFlow ${VERSION} listening on ${port}`));
process.on('SIGTERM', () => server.close(() => pool.end().then(() => process.exit(0))));
