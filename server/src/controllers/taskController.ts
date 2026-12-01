import type { Request, Response } from 'express'
import type { TaskService } from '../services/taskService.ts'

type IdRequest = Request<{ id: string }>

/** Traduce HTTP ⇄ servicio. No contiene reglas de negocio. */
export function createTaskController(service: TaskService) {
  return {
    list(_req: Request, res: Response): void {
      res.json(service.listTasks())
    },
    get(req: IdRequest, res: Response): void {
      res.json(service.getTask(req.params.id))
    },
    create(req: Request, res: Response): void {
      res.status(201).json(service.createTask(req.body))
    },
    update(req: IdRequest, res: Response): void {
      res.json(service.updateTask(req.params.id, req.body))
    },
    setStatus(req: IdRequest, res: Response): void {
      res.json(service.setStatus(req.params.id, req.body))
    },
    setFavorite(req: IdRequest, res: Response): void {
      res.json(service.setFavorite(req.params.id, req.body))
    },
    remove(req: IdRequest, res: Response): void {
      service.deleteTask(req.params.id)
      res.status(204).end()
    },
  }
}
