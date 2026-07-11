import {
    BadRequestException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/common/Database/prisma.service';
import { Status, UserRole } from '@prisma/client';
import { unlinkFile } from 'src/common/types/file.cotroller.typpes';
import { JwtPayload } from 'src/common/config/jwt/jwt.service';
import { CreateRoomCategoryDto } from './dto/create-room-category.dto';
import { UpdateRoomCategoryDto } from './dto/update-room-category.dto';

@Injectable()
export class RoomCategoryService {
    constructor(private readonly prisma: PrismaService) {}

    async create(dto: CreateRoomCategoryDto, user: JwtPayload, photo?: string) {
        const hotel = await this.prisma.hotel.findUnique({ where: { id: dto.hotelId } });
        if (!hotel) throw new BadRequestException('Bunday hotel mavjud emas');

        if (user.role === UserRole.MANAGER && dto.hotelId !== user.hotelId) {
            throw new ForbiddenException('Sizga faqat oz hotelingiz uchun kategoriya yaratish ruxsat etilgan');
        }

        return this.prisma.roomCategory.create({
            data: { ...dto, photo },
        });
    }

    findAllPublic(hotelId?: number) {
        return this.prisma.roomCategory.findMany({
            where: { status: Status.ACTIVE, ...(hotelId ? { hotelId } : {}) },
            orderBy: { id: 'desc' },
        });
    }

    async findOnePublic(id: number) {
        const category = await this.prisma.roomCategory.findFirst({
            where: { id, status: Status.ACTIVE },
        });
        if (!category) throw new NotFoundException('Kategoriya topilmadi');
        return category;
    }

    findMyHotel(hotelId: number) {
        return this.prisma.roomCategory.findMany({
            where: { hotelId },
            orderBy: { id: 'desc' },
        });
    }

    findAllAdmin(hotelId?: number) {
        return this.prisma.roomCategory.findMany({
            where: hotelId ? { hotelId } : undefined,
            orderBy: { id: 'desc' },
        });
    }

    async findOne(id: number) {
        const category = await this.prisma.roomCategory.findUnique({ where: { id } });
        if (!category) throw new NotFoundException('Kategoriya topilmadi');
        return category;
    }

    async update(id: number, dto: UpdateRoomCategoryDto, user: JwtPayload, photo?: string) {
        const category = await this.assertOwnership(id, user);

        if (dto.hotelId) {
            const hotel = await this.prisma.hotel.findUnique({ where: { id: dto.hotelId } });
            if (!hotel) throw new BadRequestException('Bunday hotel mavjud emas');

            if (user.role === UserRole.MANAGER && dto.hotelId !== user.hotelId) {
                throw new ForbiddenException('Sizga faqat oz hotelingiz uchun kategoriya belgilash ruxsat etilgan');
            }
        }

        if (photo && category.photo) unlinkFile(category.photo);

        return this.prisma.roomCategory.update({
            where: { id },
            data: { ...dto, ...(photo ? { photo } : {}) },
        });
    }

    async remove(id: number, user: JwtPayload) {
        const category = await this.assertOwnership(id, user);
        if (category.photo) unlinkFile(category.photo);
        return this.prisma.roomCategory.delete({ where: { id } });
    }

    private async assertOwnership(id: number, user: JwtPayload) {
        const category = await this.findOne(id);

        if (user.role === UserRole.MANAGER && category.hotelId !== user.hotelId) {
            throw new ForbiddenException('Bu kategoriya sizning hotelingizga tegishli emas');
        }

        return category;
    }
}
