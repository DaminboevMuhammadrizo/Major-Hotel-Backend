import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RoomStatus } from '@prisma/client';
import { IsDateString, IsEnum, IsOptional, ValidateIf } from 'class-validator';

export class UpdateRoomStatusDto {
    @ApiProperty({ enum: RoomStatus, example: RoomStatus.BUSY })
    @IsEnum(RoomStatus)
    status: RoomStatus;

    @ApiPropertyOptional({ example: '2026-07-10T14:00:00.000Z', description: 'BUSY holatida majburiy' })
    @ValidateIf((o) => o.status === RoomStatus.BUSY)
    @IsDateString()
    bookedFrom?: string;

    @ApiPropertyOptional({ example: '2026-07-15T12:00:00.000Z', description: 'BUSY holatida majburiy' })
    @ValidateIf((o) => o.status === RoomStatus.BUSY)
    @IsDateString()
    bookedTo?: string;
}
