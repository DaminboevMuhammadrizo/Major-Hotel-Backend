import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from 'src/common/Database/prisma.service';
import { compirePassword } from 'src/common/config/bcrypt';
import { JwtServices } from 'src/common/config/jwt/jwt.service';
import { Status } from '@prisma/client';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
    constructor(
        private readonly prisma: PrismaService,
        private readonly jwtServices: JwtServices,
        private readonly jwtService: JwtService,
        private readonly config: ConfigService,
    ) {}

    async login(dto: LoginDto) {
        const user = await this.prisma.user.findUnique({ where: { phone: dto.phone } });

        if (!user) throw new UnauthorizedException('Telefon raqam yoki parol notogri');
        if (user.status === Status.INACTIVE) throw new UnauthorizedException('Foydalanuvchi bloklangan');

        const isMatch = await compirePassword(dto.password, user.password);
        if (!isMatch) throw new UnauthorizedException('Telefon raqam yoki parol notogri');

        return this.buildTokens(user.id, user.role, user.hotelId, user);
    }

    async refresh(refreshToken: string) {
        try {
            const secret = this.config.get<string>('JWT_REFRESH_TOKEN_SECRET');
            const payload = await this.jwtService.verifyAsync(refreshToken, { secret });

            const user = await this.prisma.user.findUnique({ where: { id: payload.id } });
            if (!user || user.status === Status.INACTIVE) throw new UnauthorizedException();

            return this.buildTokens(user.id, user.role, user.hotelId, user);
        } catch {
            throw new UnauthorizedException('Refresh token yaroqsiz');
        }
    }

    private async buildTokens(id: number, role: any, hotelId: number | null, user: any) {
        const payload = { id, role, hotelId };

        const [accessToken, refreshToken] = await Promise.all([
            this.jwtServices.generateAccessToken(payload),
            this.jwtServices.generateRefreshToken(payload),
        ]);

        return {
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                fullname: user.fullname,
                phone: user.phone,
                role: user.role,
                hotelId: user.hotelId,
            },
        };
    }
}
