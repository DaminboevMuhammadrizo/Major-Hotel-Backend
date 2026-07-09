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
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { JwtPayload } from 'src/common/config/jwt/jwt.service';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@ApiTags('User (Admin - Manager boshqaruvi)')
@Controller('user')
export class UserController {
    constructor(private readonly userService: UserService) {}

    @Get('me')
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Ozimning profilim' })
    @UseGuards(AuthGuard)
    me(@CurrentUser() user: JwtPayload) {
        return this.userService.findOne(user.id);
    }

    @Post()
    @ApiBearerAuth()
    @ApiOperation({ summary: `${UserRole.ADMIN} - Yangi manager/foydalanuvchi yaratish` })
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    create(@Body() dto: CreateUserDto) {
        return this.userService.create(dto);
    }

    @Get()
    @ApiBearerAuth()
    @ApiOperation({ summary: `${UserRole.ADMIN} - Barcha foydalanuvchilar royxati` })
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    findAll() {
        return this.userService.findAll();
    }

    @Get(':id')
    @ApiBearerAuth()
    @ApiOperation({ summary: `${UserRole.ADMIN} - Foydalanuvchi malumotini olish` })
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.userService.findOne(id);
    }

    @Patch(':id')
    @ApiBearerAuth()
    @ApiOperation({ summary: `${UserRole.ADMIN} - Foydalanuvchini yangilash` })
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateUserDto) {
        return this.userService.update(id, dto);
    }

    @Delete(':id')
    @ApiBearerAuth()
    @ApiOperation({ summary: `${UserRole.ADMIN} - Foydalanuvchini ochirish` })
    @UseGuards(AuthGuard, RolesGuard)
    @Roles(UserRole.ADMIN)
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.userService.remove(id);
    }
}
