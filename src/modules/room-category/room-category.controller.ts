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
    UploadedFile,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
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
import { RoomCategoryService } from './room-category.service';
import { CreateRoomCategoryDto } from './dto/create-room-category.dto';
import { UpdateRoomCategoryDto } from './dto/update-room-category.dto';

@ApiTags('Room Category')
@Controller('room-category')
export class RoomCategoryController {
    constructor(private readonly roomCategoryService: RoomCategoryService) {}

    @Get()
    @ApiOperation({ summary: 'Barcha aktiv kategoriyalar (token shart emas)' })
    @ApiQuery({ name: 'hotelId', required: false, type: Number })
    findAllPublic(@Query('hotelId') hotelId?: string) {
        return this.roomCategoryService.findAllPublic(hotelId ? Number(hotelId) : undefined);
    }

    @Get('my')
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.MANAGER)
    @ApiOperation({ summary: `${UserRole.MANAGER} - Oz hotelimning barcha kategoriyalari` })
    findMyHotel(@CurrentUser() user: JwtPayload) {
        return this.roomCategoryService.findMyHotel(user.hotelId as number);
    }

    @Get('admin')
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    @ApiOperation({ summary: `${UserRole.ADMIN} - Barcha kategoriyalar, statusidan qatiy nazar` })
    @ApiQuery({ name: 'hotelId', required: false, type: Number })
    findAllAdmin(@Query('hotelId') hotelId?: string) {
        return this.roomCategoryService.findAllAdmin(hotelId ? Number(hotelId) : undefined);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Bitta aktiv kategoriya (token shart emas)' })
    findOnePublic(@Param('id', ParseIntPipe) id: number) {
        return this.roomCategoryService.findOnePublic(id);
    }

    @Post()
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.MANAGER, UserRole.ADMIN)
    @UseInterceptors(FileInterceptor('photo', fileStorages(['image'])))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                hotelId: { type: 'number' },
                title: { type: 'string' },
                desc: { type: 'string' },
                status: { type: 'string', enum: ['ACTIVE', 'INACTIVE'] },
                photo: { type: 'string', format: 'binary' },
            },
        },
    })
    @ApiOperation({ summary: `${UserRole.MANAGER}/${UserRole.ADMIN} - Yangi room category yaratish` })
    create(
        @Body() dto: CreateRoomCategoryDto,
        @CurrentUser() user: JwtPayload,
        @UploadedFile() photo?: Express.Multer.File,
    ) {
        return this.roomCategoryService.create(dto, user, photo?.filename);
    }

    @Patch(':id')
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.MANAGER, UserRole.ADMIN)
    @UseInterceptors(FileInterceptor('photo', fileStorages(['image'])))
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                hotelId: { type: 'number' },
                title: { type: 'string' },
                desc: { type: 'string' },
                status: { type: 'string', enum: ['ACTIVE', 'INACTIVE'] },
                photo: { type: 'string', format: 'binary' },
            },
        },
    })
    @ApiOperation({ summary: `${UserRole.MANAGER}/${UserRole.ADMIN} - Room categoryni yangilash` })
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateRoomCategoryDto,
        @CurrentUser() user: JwtPayload,
        @UploadedFile() photo?: Express.Multer.File,
    ) {
        return this.roomCategoryService.update(id, dto, user, photo?.filename);
    }

    @Delete(':id')
    @ApiBearerAuth()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.MANAGER, UserRole.ADMIN)
    @ApiOperation({ summary: `${UserRole.MANAGER}/${UserRole.ADMIN} - Room categoryni ochirish` })
    remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: JwtPayload) {
        return this.roomCategoryService.remove(id, user);
    }
}
