import { Router } from 'express'
import type { createTaskController } from '../controllers/taskController.ts'

export function createTaskRoutes(controller: ReturnType<typeof createTaskController>): Router {
  const router = Router()
  router.get('/', controller.list)
  router.post('/', controller.create)
  router.get('/:id', controller.get)
  router.put('/:id', controller.update)
  router.patch('/:id/status', controller.setStatus)
  router.patch('/:id/favorite', controller.setFavorite)
  router.delete('/:id', controller.remove)
  return router
}
