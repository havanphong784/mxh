import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Throttle } from "@nestjs/throttler";
import type { FastifyReply, FastifyRequest } from "fastify";
import { CurrentUser } from "../../common/http/current-user.decorator.js";
import type { EnvironmentVariables } from "../../config/env.validation.js";
import { AuthService } from "./auth.service.js";
import type {
  AuthResponseDto,
  AuthUserDto,
  MessageResponseDto,
  RefreshResponseDto,
  RegisterResponseDto,
} from "./dto/auth-response.dto.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { ForgotPasswordDto } from "./dto/forgot-password.dto.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { LoginDto } from "./dto/login.dto.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { RegisterDto } from "./dto/register.dto.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { ResendOtpDto } from "./dto/resend-otp.dto.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { ResetPasswordDto } from "./dto/reset-password.dto.js";
// biome-ignore lint/style/useImportType: Nest ValidationPipe needs this class in emitted decorator metadata.
import { VerifyOtpDto } from "./dto/verify-otp.dto.js";
import { JwtAuthGuard } from "./guards/jwt-auth.guard.js";

@Controller("auth")
export class AuthController {
  constructor(
    @Inject(AuthService) private readonly authService: AuthService,
    @Inject(ConfigService)
    private readonly configService?: ConfigService<EnvironmentVariables, true>,
  ) {}

  @Get("me")
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getMe(@CurrentUser("sub") userId: string): Promise<AuthUserDto> {
    return this.authService.getMe(userId);
  }

  @Post("register")
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @HttpCode(HttpStatus.CREATED)
  async register(@Body() dto: RegisterDto): Promise<RegisterResponseDto> {
    return this.authService.register(dto);
  }

  @Post("verify-otp")
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async verifyOtp(
    @Body() dto: VerifyOtpDto,
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ): Promise<AuthResponseDto> {
    const meta = {
      userAgent: req.headers["user-agent"],
      ipAddress: req.ip,
    };

    const result = await this.authService.verifyOtp(dto, meta);
    this.setRefreshTokenCookie(res, result.refreshToken);
    return {
      message: result.message,
      accessToken: result.accessToken,
      user: result.user,
    };
  }

  @Post("resend-otp")
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async resendOtp(@Body() dto: ResendOtpDto): Promise<RegisterResponseDto> {
    return this.authService.resendOtp(dto);
  }

  @Post("login")
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ): Promise<AuthResponseDto> {
    const meta = {
      userAgent: req.headers["user-agent"],
      ipAddress: req.ip,
    };

    const result = await this.authService.login(dto, meta);
    this.setRefreshTokenCookie(res, result.refreshToken);

    return {
      message: result.message,
      accessToken: result.accessToken,
      user: result.user,
    };
  }

  @Post("logout")
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ): Promise<MessageResponseDto> {
    const refreshToken = this.readRefreshTokenCookie(req);
    const result = await this.authService.logout(refreshToken);
    this.clearRefreshTokenCookie(res);
    return result;
  }

  @Post("refresh")
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: FastifyRequest,
    @Res({ passthrough: true }) res: FastifyReply,
  ): Promise<RefreshResponseDto> {
    const refreshToken = this.readRefreshTokenCookie(req);
    if (!refreshToken) {
      throw new UnauthorizedException("Không tìm thấy refresh token trong cookie");
    }

    const meta = {
      userAgent: req.headers["user-agent"],
      ipAddress: req.ip,
    };

    const result = await this.authService.refreshTokens(refreshToken, meta);
    this.setRefreshTokenCookie(res, result.refreshToken);

    return {
      message: result.message,
      accessToken: result.accessToken,
    };
  }

  @Post("forgot-password")
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async forgotPassword(@Body() dto: ForgotPasswordDto): Promise<MessageResponseDto> {
    return this.authService.forgotPassword(dto);
  }

  @Post("reset-password")
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  async resetPassword(@Body() dto: ResetPasswordDto): Promise<MessageResponseDto> {
    return this.authService.resetPassword(dto);
  }

  private readRefreshTokenCookie(req: FastifyRequest): string | undefined {
    const signedValue = req.cookies.refreshToken;
    if (!signedValue) return undefined;
    const result = req.unsignCookie(signedValue);
    if (!result.valid || !result.value) {
      throw new UnauthorizedException("Refresh cookie không hợp lệ");
    }
    return result.value;
  }

  private clearRefreshTokenCookie(res: FastifyReply) {
    res.clearCookie("refreshToken", {
      path: "/api/v1/auth",
      httpOnly: true,
      secure: this.isProduction(),
      sameSite: "lax",
    });
  }

  private setRefreshTokenCookie(res: FastifyReply, refreshToken: string) {
    res.setCookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: this.isProduction(),
      sameSite: "lax", // Chống tấn công CSRF
      path: "/api/v1/auth",
      maxAge: 7 * 24 * 60 * 60,
      signed: true,
    });
  }

  private isProduction(): boolean {
    return (
      (this.configService?.get("NODE_ENV", { infer: true }) ?? process.env.NODE_ENV) ===
      "production"
    );
  }
}
