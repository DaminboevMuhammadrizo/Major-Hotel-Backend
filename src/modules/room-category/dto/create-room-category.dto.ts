import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Status } from '@prisma/client';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateRoomCategoryDto {
    @ApiProperty({ example: 1 })
    @Type(() => Number)
    @IsInt()
    hotelId: number;

    @ApiProperty({ example: 'Lyuks xona' })
    @IsString()
    @IsNotEmpty()
    title: string;

    @ApiPropertyOptional({ example: 'Ikki kishilik lyuks xonalar toifasi' })
    @IsOptional()
    @IsString()
    desc?: string;

    @ApiPropertyOptional({ enum: Status, default: Status.ACTIVE })
    @IsOptional()
    @IsEnum(Status)
    status?: Status;
}
