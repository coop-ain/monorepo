export abstract class DomainException extends Error {
  abstract readonly code: string;

  constructor(
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}
