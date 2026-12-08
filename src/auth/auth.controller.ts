import {
  Body,
  Controller,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

interface LoginBody {
  email: string;
  password: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly jwtService: JwtService) {}

  @Post('login')
  login(@Body() body: LoginBody) {
    // Tài khoản mẫu chỉ dành cho bài thực hành.
    if (
      body?.email !== 'user@example.com' ||
      body?.password !== 'mypassword'
    ) {
      throw new UnauthorizedException('Thông tin đăng nhập không đúng');
    }

    const payload = {
      sub: 1,
      email: body.email,
    };

    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}