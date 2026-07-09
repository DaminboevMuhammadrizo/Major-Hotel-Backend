import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, Min } from 'class-validator';

export class UpdateRoomPriceDto {
    @ApiProperty({ example: 400000 })
    @Type(() => Number)
    @IsNumber()
    @Min(0)
    price: number;
}
