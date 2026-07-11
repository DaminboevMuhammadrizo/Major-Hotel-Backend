import {
    BadRequestException,
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/common/Database/prisma.service';
import { RoomStatus, UserRole } from '@prisma/client';
import { unlinkFile } from 'src/common/types/file.cotroller.typpes';
import { JwtPayload } from 'src/common/config/jwt/jwt.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { UpdateRoomStatusDto } from './dto/update-room-status.dto';
import { UpdateRoomPriceDto } from './dto/update-room-price.dto';
import { CreateBookingDto } from './dto/create-booking.dto';

const VISIBLE_STATUSES: RoomStatus[] = [RoomStatus.ACTIVE, RoomStatus.BUSY];

@Injectable()
export class RoomService {
    constructor(private readonly prisma: PrismaService) {}

    async create(dto: CreateRoomDto, photos: string[], user: JwtPayload) {
        const category = await this.prisma.roomCategory.findUnique({ where: { id: dto.categoryId } });
        if (!category) throw new BadRequestException('Bunday room category mavjud emas');

        if (user.role === UserRole.MANAGER && category.hotelId !== user.hotelId) {
            throw new ForbiddenException('Bu room category sizning hotelingizga tegishli emas');
        }

        return this.prisma.room.create({
            data: { ...dto, photos },
        });
    }

    findAllPublic(categoryId?: number, hotelId?: number) {
        return this.prisma.room.findMany({
            where: {
                status: { in: VISIBLE_STATUSES },
                ...(categoryId ? { categoryId } : {}),
                ...(hotelId ? { roomCategory: { hotelId } } : {}),
            },
            orderBy: { id: 'desc' },
        });
    }

    async findOnePublic(id: number) {
        const room = await this.prisma.room.findFirst({
            where: { id, status: { in: VISIBLE_STATUSES } },
        });
        if (!room) throw new NotFoundException('Xona topilmadi');
        return room;
    }

    findMyHotel(hotelId: number) {
        return this.prisma.room.findMany({
            where: { roomCategory: { hotelId } },
            orderBy: { id: 'desc' },
        });
    }

    findAllAdmin(categoryId?: number, hotelId?: number) {
        return this.prisma.room.findMany({
            where: {
                ...(categoryId ? { categoryId } : {}),
                ...(hotelId ? { roomCategory: { hotelId } } : {}),
            },
            orderBy: { id: 'desc' },
        });
    }

    async findOne(id: number) {
        const room = await this.prisma.room.findUnique({ where: { id } });
        if (!room) throw new NotFoundException('Xona topilmadi');
        return room;
    }

    async update(id: number, dto: UpdateRoomDto, user: JwtPayload, newPhotos?: string[]) {
        await this.assertOwnership(id, user);
        const room = await this.findOne(id);

        if (dto.categoryId) {
            const category = await this.prisma.roomCategory.findUnique({ where: { id: dto.categoryId } });
            if (!category) throw new BadRequestException('Bunday room category mavjud emas');

            if (user.role === UserRole.MANAGER && category.hotelId !== user.hotelId) {
                throw new ForbiddenException('Bu room category sizning hotelingizga tegishli emas');
            }
        }

        if (newPhotos?.length) {
            room.photos.forEach((p) => unlinkFile(p));
        }

        return this.prisma.room.update({
            where: { id },
            data: { ...dto, ...(newPhotos?.length ? { photos: newPhotos } : {}) },
        });
    }

    async updateStatus(id: number, dto: UpdateRoomStatusDto, user: JwtPayload) {
        await this.assertOwnership(id, user);

        const isBusy = dto.status === RoomStatus.BUSY;

        return this.prisma.room.update({
            where: { id },
            data: {
                status: dto.status,
                bookedFrom: isBusy ? new Date(dto.bookedFrom as string) : null,
                bookedTo: isBusy ? new Date(dto.bookedTo as string) : null,
            },
        });
    }

    async updatePrice(id: number, dto: UpdateRoomPriceDto, user: JwtPayload) {
        await this.assertOwnership(id, user);

        return this.prisma.room.update({
            where: { id },
            data: { price: dto.price },
        });
    }

    async book(id: number, dto: CreateBookingDto) {
        const room = await this.findOne(id);

        if (room.status === RoomStatus.INACTIVE) {
            throw new BadRequestException('Bu xona hozircha bron uchun mavjud emas');
        }

        const fromDate = new Date(dto.fromDate);
        const toDate = new Date(dto.toDate);

        if (fromDate >= toDate) {
            throw new BadRequestException('fromDate toDate dan oldin bolishi kerak');
        }

        const overlapping = await this.prisma.booking.findFirst({
            where: {
                roomId: id,
                fromDate: { lt: toDate },
                toDate: { gt: fromDate },
            },
        });
        if (overlapping) {
            throw new BadRequestException('Bu xona tanlangan sanalarda allaqachon bron qilingan');
        }

        const [booking] = await this.prisma.$transaction([
            this.prisma.booking.create({
                data: {
                    roomId: id,
                    fullname: dto.fullname,
                    phone: dto.phone,
                    fromDate,
                    toDate,
                },
            }),
            this.prisma.room.update({
                where: { id },
                data: { status: RoomStatus.BUSY, bookedFrom: fromDate, bookedTo: toDate },
            }),
        ]);

        return booking;
    }

    async findBookings(id: number, user: JwtPayload) {
        await this.assertOwnership(id, user);

        return this.prisma.booking.findMany({
            where: { roomId: id },
            orderBy: { fromDate: 'desc' },
        });
    }

    async remove(id: number, user: JwtPayload) {
        const room = await this.assertOwnership(id, user);
        room.photos.forEach((p) => unlinkFile(p));
        return this.prisma.room.delete({ where: { id } });
    }

    private async assertOwnership(id: number, user: JwtPayload) {
        const room = await this.prisma.room.findUnique({
            where: { id },
            include: { roomCategory: true },
        });
        if (!room) throw new NotFoundException('Xona topilmadi');

        if (user.role === UserRole.MANAGER && room.roomCategory.hotelId !== user.hotelId) {
            throw new ForbiddenException('Bu xona sizning hotelingizga tegishli emas');
        }

        return room;
    }
}
