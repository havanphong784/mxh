import type { FastifyRequest } from "fastify";
import type { CurrentUserPayload } from "./decorators/current-user.decorator.js";

/** Guards attach only a verified session identity; guests have no user. */
export type AuthenticatedRequest = FastifyRequest & { user?: CurrentUserPayload };
