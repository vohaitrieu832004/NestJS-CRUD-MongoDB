import { createParamDecorator, UnauthorizedException, type ExecutionContext } from '@nestjs/common';

// Lấy tenantId từ request.user (do AuthGuard gắn sau khi verify token)
export const TenantId = createParamDecorator((_data: unknown, ctx: ExecutionContext): string => {
  const tenantId = ctx.switchToHttp().getRequest().user?.tenantId;
  if (!tenantId) {
    throw new UnauthorizedException('Token không có tenant, hãy đăng nhập lại');
  }
  return tenantId;
});