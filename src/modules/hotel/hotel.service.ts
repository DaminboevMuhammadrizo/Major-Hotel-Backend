import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/common/Database/prisma.service';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { UpdateHotelDto } from './dto/update-hotel.dto';

@Injectable()
export class HotelService {
    constructor(private readonly prisma: PrismaService) {}

    create(dto: CreateHotelDto) {
        return this.prisma.hotel.create({ data: dto });
    }

    findAll() {
        return this.prisma.hotel.findMany({ orderBy: { id: 'desc' } });
    }

    async findOne(id: number) {
        const hotel = await this.prisma.hotel.findUnique({ where: { id } });
        if (!hotel) throw new NotFoundException('Hotel topilmadi');
        return hotel;
    }

    async update(id: number, dto: UpdateHotelDto) {
        await this.findOne(id);
        return this.prisma.hotel.update({ where: { id }, data: dto });
    }

    async remove(id: number) {
        await this.findOne(id);
        return this.prisma.hotel.delete({ where: { id } });
    }
}
