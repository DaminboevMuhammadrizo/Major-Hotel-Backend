import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/common/Database/prisma.service';
import { hashPassword } from 'src/common/config/bcrypt';
import { UserRole } from '@prisma/client';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UserService {
    constructor(private readonly prisma: PrismaService) {}

    async create(dto: CreateUserDto) {
        const existing = await this.prisma.user.findUnique({ where: { phone: dto.phone } });
        if (existing) throw new ConflictException('Bu telefon raqam bilan foydalanuvchi mavjud');

        const role = dto.role ?? UserRole.MANAGER;

        if (role === UserRole.MANAGER) {
            if (!dto.hotelId) throw new BadRequestException('Manager uchun hotelId majburiy');
            await this.ensureHotelExists(dto.hotelId);
        }

        const password = await hashPassword(dto.password);

        return this.prisma.user.create({
            data: {
                fullname: dto.fullname,
                phone: dto.phone,
                password,
                role,
                hotelId: role === UserRole.MANAGER ? dto.hotelId : null,
                status: dto.status,
            },
            select: this.publicSelect,
        });
    }

    findAll() {
        return this.prisma.user.findMany({
            select: this.publicSelect,
            orderBy: { id: 'desc' },
        });
    }

    async findOne(id: number) {
        const user = await this.prisma.user.findUnique({ where: { id }, select: this.publicSelect });
        if (!user) throw new NotFoundException('Foydalanuvchi topilmadi');
        return user;
    }

    async update(id: number, dto: UpdateUserDto) {
        await this.findOne(id);

        if (dto.hotelId) {
            await this.ensureHotelExists(dto.hotelId);
        }

        return this.prisma.user.update({
            where: { id },
            data: dto,
            select: this.publicSelect,
        });
    }

    async remove(id: number) {
        await this.findOne(id);
        return this.prisma.user.delete({ where: { id } });
    }

    private async ensureHotelExists(hotelId: number) {
        const hotel = await this.prisma.hotel.findUnique({ where: { id: hotelId } });
        if (!hotel) throw new BadRequestException('Bunday hotel mavjud emas');
    }

    private readonly publicSelect = {
        id: true,
        fullname: true,
        phone: true,
        role: true,
        hotelId: true,
        status: true,
    };
}
