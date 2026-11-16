import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { Response } from 'express';
import { DomainError } from '../domain/domain-error';
import { DOMAIN_ERROR_STATUS } from './http-status.map';

@Catch(DomainError)
export class DomainExceptionFilter implements ExceptionFilter {
  catch(error: DomainError, host: ArgumentsHost) {
    const status = DOMAIN_ERROR_STATUS[error.code] ?? 500;

    const body =
      status === 500
        ? { statusCode: 500, error: 'INTERNAL_ERROR', message: 'Ocorreu um erro interno.' }
        : { statusCode: status, error: error.code, message: error.message };

    host.switchToHttp().getResponse<Response>().status(status).json(body);
  }
}