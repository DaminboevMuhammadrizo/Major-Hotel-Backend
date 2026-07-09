import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Status, UserRole } from '@prisma/client';
import {
    IsEnum,
    IsInt,
    IsNotEmpty,
    IsOptional,
    IsString,
    MinLength,
} from 'class-validator';

export class CreateUserDto {
    @ApiProperty({ example: 'Aliyev Ali' })
    @IsString()
    @IsNotEmpty()
    fullname: string;

    @ApiProperty({ example: '+998901112233' })
    @IsString()
    @IsNotEmpty()
    phone: string;

    @ApiProperty({ example: 'password123' })
    @IsString()
    @MinLength(6)
    password: string;

    @ApiPropertyOptional({ enum: UserRole, default: UserRole.MANAGER })
    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;

    @ApiPropertyOptional({ example: 1, description: 'Manager biriktiriladigan hotel id (MANAGER uchun majburiy)' })
    @IsOptional()
    @IsInt()
    hotelId?: number;

    @ApiPropertyOptional({ enum: Status, default: Status.ACTIVE })
    @IsOptional()
    @IsEnum(Status)
    status?: Status;
}
