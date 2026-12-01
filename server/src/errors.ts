export class ValidationError extends Error {
  readonly details: Record<string, string>
  constructor(details: Record<string, string>) {
    super('Datos inválidos')
    this.details = details
  }
}

export class NotFoundError extends Error {
  constructor(message = 'Tarea no encontrada') {
    super(message)
  }
}
