import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/common/Database/prisma.service';
import { Status } from '@prisma/client';
import { unlinkFile } from 'src/common/types/file.cotroller.typpes';
import { CreateRoomCategoryDto } from './dto/create-room-category.dto';
import { UpdateRoomCategoryDto } from './dto/update-room-category.dto';

@Injectable()
export class RoomCategoryService {
    constructor(private readonly prisma: PrismaService) {}

    async create(dto: CreateRoomCategoryDto, photo?: string) {
        const hotel = await this.prisma.hotel.findUnique({ where: { id: dto.hotelId } });
        if (!hotel) throw new BadRequestException('Bunday hotel mavjud emas');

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

    async update(id: number, dto: UpdateRoomCategoryDto, photo?: string) {
        const category = await this.findOne(id);

        if (dto.hotelId) {
            const hotel = await this.prisma.hotel.findUnique({ where: { id: dto.hotelId } });
            if (!hotel) throw new BadRequestException('Bunday hotel mavjud emas');
        }

        if (photo && category.photo) unlinkFile(category.photo);

        return this.prisma.roomCategory.update({
            where: { id },
            data: { ...dto, ...(photo ? { photo } : {}) },
        });
    }

    async remove(id: number) {
        const category = await this.findOne(id);
        if (category.photo) unlinkFile(category.photo);
        return this.prisma.roomCategory.delete({ where: { id } });
    }
}
