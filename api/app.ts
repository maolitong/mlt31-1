
import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { config } from './config.js'

import publicRoutes from './routes/public.js'
import orderRoutes from './routes/orders.js'
import webhookRoutes from './routes/webhooks.js'
import publicApiRoutes from './routes/publicApi.js'

import adminAuthRoutes from './routes/admin/auth.js'
import adminTierRoutes from './routes/admin/tiers.js'
import adminOrderRoutes from './routes/admin/orders.js'
import adminMessageRoutes from './routes/admin/messages.js'
import adminStatsRoutes from './routes/admin/stats.js'
import adminApiKeyRoutes from './routes/admin/apiKeys.js'
import adminWebhookRoutes from './routes/admin/webhooks.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()

const app: express.Application = express()

app.use(cors({ origin: config.corsOrigin }))
app.use(express.json({ limit: '10mb', verify: (req, _res, buf) => {
  (req as any).rawBody = buf.toString();
}}))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({ success: true, message: 'ok' })
})

app.use('/api', publicRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/public', publicApiRoutes)
app.use('/webhooks', webhookRoutes)

app.use('/api/admin/auth', adminAuthRoutes)
app.use('/api/admin/tiers', adminTierRoutes)
app.use('/api/admin/orders', adminOrderRoutes)
app.use('/api/admin/messages', adminMessageRoutes)
app.use('/api/admin/stats', adminStatsRoutes)
app.use('/api/admin/api-keys', adminApiKeyRoutes)
app.use('/api/admin/webhooks', adminWebhookRoutes)

app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[Server Error]', error)
  res.status(500).json({
    success: false,
    error: 'Server internal error',
    message: error.message,
  })
})

app.use((_req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: 'API not found',
  })
})

export default app
