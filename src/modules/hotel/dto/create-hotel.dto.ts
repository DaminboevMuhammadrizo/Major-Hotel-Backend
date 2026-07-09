import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Status } from '@prisma/client';

export class CreateHotelDto {
    @ApiProperty({ example: 'Hilton Tashkent' })
    @IsString()
    @IsNotEmpty()
    title: string;

    @ApiPropertyOptional({ example: 'https://hotel.com' })
    @IsOptional()
    @IsString()
    link?: string;

    @ApiProperty({ example: '+998901234567' })
    @IsString()
    @IsNotEmpty()
    phone: string;

    @ApiProperty({ example: 'Toshkent, Yunusobod' })
    @IsString()
    @IsNotEmpty()
    location: string;

    @ApiPropertyOptional({ example: '@hotel_telegram' })
    @IsOptional()
    @IsString()
    telegram?: string;

    @ApiPropertyOptional({ example: '@hotel_instagram' })
    @IsOptional()
    @IsString()
    instagram?: string;

    @ApiProperty({ example: 'Shahar markazidagi 5 yulduzli mehmonxona' })
    @IsString()
    @IsNotEmpty()
    description: string;

    @ApiPropertyOptional({ enum: Status, default: Status.ACTIVE })
    @IsOptional()
    @IsEnum(Status)
    status?: Status;
}
