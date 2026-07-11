import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    Query,
    UploadedFiles,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import {
    ApiBearerAuth,
    ApiBody,
    ApiConsumes,
    ApiOperation,
    ApiQuery,
    ApiTags,
} from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/role.decorator';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { JwtPayload } from 'src/common/config/jwt/jwt.service';
import { fileStorages } from 'src/common/types/upload_types';
import { RoomService } from './room.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { UpdateRoomStatusDto } from './dto/update-room-status.dto';
import { UpdateRoomPriceDto } from './dto/update-room-price.dto';
import { CreateBookingDto } from './dto/create-booking.dto';

const roomFilesBody = {
    schema: {
        type: 'object',
        properties: {
            categoryId: { type: 'number' },
            title: { type: 'string' },
            desc: { type: 'string' },
            price: { type: 'number' },
            status: { type: 'string', enum: ['BUSY', 'ACTIVE', 'INACTIVE'] },
            photos: {
                type: 'array',
                items: { type: 'string', format: 'binary' },
            },
        },
    },
};

@ApiTags('Room')
@Controller('room')
export class RoomController {
    constructor(private readonly roomService: RoomService) {}

    @Get()
    @ApiOperation({ summary: 'Barcha ACTIVE/BUSY xonalar (token shart emas, INACTIVE korsatilmaydi)' })
    @ApiQuery({ name: 'categoryId', required: false, type: Number })
    @ApiQuery({ name: 'hotelId', required: false, type: Number })
    findAllPublic(@Query('categoryId') categoryId?: string, @Query('hotelId') hotelId?: string) {
        return this.roomService.findAllPublic(
            categoryId ? Number(categoryId) : undefined,
            hotelId ? Number(hotelId) : undefined,
        );
    }

    @Get('my')
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.MANAGER)
    @ApiOperation({ summary: `${UserRole.MANAGER} - Oz hotelimning barcha xonalari` })
    findMyHotel(@CurrentUser() user: JwtPayload) {
        return this.roomService.findMyHotel(user.hotelId as number);
    }

    @Get('admin')
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    @ApiOperation({ summary: `${UserRole.ADMIN} - Barcha xonalar, statusidan qatiy nazar` })
    @ApiQuery({ name: 'categoryId', required: false, type: Number })
    @ApiQuery({ name: 'hotelId', required: false, type: Number })
    findAllAdmin(@Query('categoryId') categoryId?: string, @Query('hotelId') hotelId?: string) {
        return this.roomService.findAllAdmin(
            categoryId ? Number(categoryId) : undefined,
            hotelId ? Number(hotelId) : undefined,
        );
    }

    @Get(':id')
    @ApiOperation({ summary: 'Bitta ACTIVE/BUSY xona (token shart emas)' })
    findOnePublic(@Param('id', ParseIntPipe) id: number) {
        return this.roomService.findOnePublic(id);
    }

    @Post()
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.MANAGER, UserRole.ADMIN)
    @UseInterceptors(FilesInterceptor('photos', 10, fileStorages(['image'])))
    @ApiConsumes('multipart/form-data')
    @ApiBody(roomFilesBody)
    @ApiOperation({ summary: `${UserRole.MANAGER}/${UserRole.ADMIN} - Yangi xona yaratish` })
    create(
        @Body() dto: CreateRoomDto,
        @CurrentUser() user: JwtPayload,
        @UploadedFiles() photos?: Express.Multer.File[],
    ) {
        return this.roomService.create(dto, (photos ?? []).map((f) => f.filename), user);
    }

    @Patch(':id')
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.MANAGER, UserRole.ADMIN)
    @UseInterceptors(FilesInterceptor('photos', 10, fileStorages(['image'])))
    @ApiConsumes('multipart/form-data')
    @ApiBody(roomFilesBody)
    @ApiOperation({ summary: `${UserRole.MANAGER}/${UserRole.ADMIN} - Xonani yangilash` })
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateRoomDto,
        @CurrentUser() user: JwtPayload,
        @UploadedFiles() photos?: Express.Multer.File[],
    ) {
        return this.roomService.update(
            id,
            dto,
            user,
            photos?.length ? photos.map((f) => f.filename) : undefined,
        );
    }

    @Patch(':id/status')
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.MANAGER, UserRole.ADMIN)
    @ApiOperation({ summary: `${UserRole.MANAGER}/${UserRole.ADMIN} - Xona statusini ozgartirish, BUSY bolsa band qilingan sana oralig'i` })
    updateStatus(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateRoomStatusDto,
        @CurrentUser() user: JwtPayload,
    ) {
        return this.roomService.updateStatus(id, dto, user);
    }

    @Patch(':id/price')
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.MANAGER)
    @ApiOperation({ summary: `${UserRole.MANAGER} - Oz hotelidagi xona narxini ozgartirish` })
    updatePrice(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateRoomPriceDto,
        @CurrentUser() user: JwtPayload,
    ) {
        return this.roomService.updatePrice(id, dto, user);
    }

    @Post(':id/book')
    @ApiOperation({ summary: 'Saytdan xonani bron qilish (token shart emas, ism-familiya va telefon kk)' })
    book(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateBookingDto) {
        return this.roomService.book(id, dto);
    }

    @Get(':id/bookings')
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.MANAGER, UserRole.ADMIN)
    @ApiOperation({ summary: `${UserRole.MANAGER}/${UserRole.ADMIN} - Xona bronlari royxati (ism, telefon, sanalar)` })
    findBookings(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: JwtPayload) {
        return this.roomService.findBookings(id, user);
    }

    @Delete(':id')
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.MANAGER, UserRole.ADMIN)
    @ApiOperation({ summary: `${UserRole.MANAGER}/${UserRole.ADMIN} - Xonani ochirish` })
    remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: JwtPayload) {
        return this.roomService.remove(id, user);
    }
}
