import { createParamDecorator, UnauthorizedException, type ExecutionContext } from '@nestjs/common';

export const UserId = createParamDecorator((_d: unknown, ctx: ExecutionContext): string => {
  const sub = ctx.switchToHttp().getRequest().user?.sub;
  if (!sub) throw new UnauthorizedException('Token không có định danh');
  return sub;
});