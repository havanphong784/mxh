import {
  type CanActivate,
  type ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import type { AuthenticatedRequest } from "../../../common/http/authenticated-request.js";
import { AccessSessionService } from "../access-session.service.js";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @Inject(AccessSessionService) private readonly accessSessionService: AccessSessionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = request.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      throw new UnauthorizedException("Thiếu hoặc sai định dạng Token xác thực");
    }

    const token = authHeader.split(" ")[1];

    request.user = await this.accessSessionService.verifyAccessToken(token);
    return true;
  }
}
