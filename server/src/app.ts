import express, { type NextFunction, type Request, type Response } from 'express'
import type { DatabaseSync } from 'node:sqlite'
import { createTaskController } from './controllers/taskController.ts'
import { NotFoundError, ValidationError } from './errors.ts'
import { createTaskRepository } from './repositories/taskRepository.ts'
import { createTaskRoutes } from './routes/taskRoutes.ts'
import { createTaskService } from './services/taskService.ts'

/** Arma la app conectando las capas: Routes → Controller → Service → Repository. */
export function createApp(db: DatabaseSync) {
  const repository = createTaskRepository(db)
  const service = createTaskService(repository)
  const controller = createTaskController(service)

  const app = express()
  app.use(express.json())

  // CORS: en producción el frontend vive en otro dominio. Solo se acepta el de FRONTEND_URL.
  const allowedOrigin = process.env.FRONTEND_URL
  if (allowedOrigin) {
    app.use((req, res, next) => {
      if (req.headers.origin === allowedOrigin) {
        res.setHeader('Access-Control-Allow-Origin', allowedOrigin)
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE')
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
      }
      if (req.method === 'OPTIONS') {
        res.status(204).end()
        return
      }
      next()
    })
  }

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' })
  })
  app.use('/api/tasks', createTaskRoutes(controller))

  app.use((_req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' })
  })

  // Manejo central de errores: validación → 400, no existe → 404, JSON mal formado → 400, resto → 500
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof ValidationError) {
      res.status(400).json({ error: err.message, details: err.details })
      return
    }
    if (err instanceof NotFoundError) {
      res.status(404).json({ error: err.message })
      return
    }
    if (err instanceof SyntaxError) {
      res.status(400).json({ error: 'El cuerpo de la petición no es un JSON válido' })
      return
    }
    console.error(err)
    res.status(500).json({ error: 'Error interno del servidor' })
  })

  return app
}
