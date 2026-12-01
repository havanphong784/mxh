import { type CanActivate, type ExecutionContext, Inject, Injectable } from "@nestjs/common";
import { AccessSessionService } from "../access-session.service.js";
import type { AuthenticatedRequest } from "../authenticated-request.js";

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(
    @Inject(AccessSessionService) private readonly accessSessionService: AccessSessionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = request.headers.authorization;

    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      try {
        request.user = await this.accessSessionService.verifyAccessToken(token);
      } catch {
        // Token không hợp lệ thì coi như khách vãng lai, không chặn request
      }
    }

    return true;
  }
}
