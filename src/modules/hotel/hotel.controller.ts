import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/role.decorator';
import { HotelService } from './hotel.service';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { UpdateHotelDto } from './dto/update-hotel.dto';

@ApiTags('Hotel (Admin)')
@Controller('hotel')
export class HotelController {
    constructor(private readonly hotelService: HotelService) {}

    @Post()
    @ApiBearerAuth()
    @ApiOperation({ summary: `${UserRole.ADMIN} - Yangi hotel yaratish` })
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    create(@Body() dto: CreateHotelDto) {
        return this.hotelService.create(dto);
    }

    @Get()
    @ApiBearerAuth()
    @ApiOperation({ summary: `${UserRole.ADMIN} - Barcha hotellar royxati` })
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    findAll() {
        return this.hotelService.findAll();
    }

    @Get(':id')
    @ApiBearerAuth()
    @ApiOperation({ summary: `${UserRole.ADMIN} - Hotel malumotini olish` })
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.hotelService.findOne(id);
    }

    @Patch(':id')
    @ApiBearerAuth()
    @ApiOperation({ summary: `${UserRole.ADMIN} - Hotelni yangilash` })
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateHotelDto) {
        return this.hotelService.update(id, dto);
    }

    @Delete(':id')
    @ApiBearerAuth()
    @ApiOperation({ summary: `${UserRole.ADMIN} - Hotelni ochirish` })
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.hotelService.remove(id);
    }
}
