import { loadConfig, configProblems } from './config.js'
import { createPool, ensureSchema } from './db.js'
import { createMailer } from './mail.js'
import { createApp } from './app.js'

const cfg = loadConfig()
const problems = configProblems(cfg)
if (problems.length) {
  console.error('The server did not start. Fix these settings in Railway > Variables:\n- ' + problems.join('\n- '))
  process.exit(1)
}

const db = createPool(cfg)
await ensureSchema(db)
const app = createApp({ db, cfg, sendMail: createMailer(cfg) })
const server = app.listen(cfg.port, '0.0.0.0', () => console.log('eTricks API listening on port ' + cfg.port))

for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => server.close(() => db.end().then(() => process.exit(0))))
