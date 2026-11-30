export interface IFieldError {
  field: string;
  message: string;
}

class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors?: IFieldError[] | undefined;

  constructor(statusCode: number, message: string, errors?: IFieldError[]) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export default AppError;
