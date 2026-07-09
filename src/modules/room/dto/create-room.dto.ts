import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RoomStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateRoomDto {
    @ApiProperty({ example: 1 })
    @Type(() => Number)
    @IsInt()
    categoryId: number;

    @ApiProperty({ example: '101-xona' })
    @IsString()
    @IsNotEmpty()
    title: string;

    @ApiPropertyOptional({ example: 'Ikki kishilik, balkonli xona' })
    @IsOptional()
    @IsString()
    desc?: string;

    @ApiProperty({ example: 350000 })
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    price: number;

    @ApiPropertyOptional({ enum: RoomStatus, default: RoomStatus.ACTIVE })
    @IsOptional()
    @IsEnum(RoomStatus)
    status?: RoomStatus;
}
