import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty, IsString } from 'class-validator';

export class CreateBookingDto {
    @ApiProperty({ example: 'Aliyev Ali' })
    @IsString()
    @IsNotEmpty()
    fullname: string;

    @ApiProperty({ example: '+998901112233' })
    @IsString()
    @IsNotEmpty()
    phone: string;

    @ApiProperty({ example: '2026-07-10T14:00:00.000Z' })
    @IsDateString()
    fromDate: string;

    @ApiProperty({ example: '2026-07-15T12:00:00.000Z' })
    @IsDateString()
    toDate: string;
}
