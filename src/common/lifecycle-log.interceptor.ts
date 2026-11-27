import { CallHandler, ExecutionContext, Injectable, Logger, type NestInterceptor } from '@nestjs/common';
import { tap, type Observable } from 'rxjs';

@Injectable()
export class LifecycleLogInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Lifecycle');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest();
    this.logger.log(`2. Interceptor TRƯỚC handler: ${req.method} ${req.originalUrl}`);
    return next.handle().pipe(
      tap(() => this.logger.log('4. Interceptor SAU handler (đang xử lý response)')),
    );
  }
}