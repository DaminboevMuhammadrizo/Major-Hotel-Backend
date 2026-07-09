import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {
    @ApiProperty({ example: '+998900000000' })
    @IsString()
    @IsNotEmpty()
    phone: string;

    @ApiProperty({ example: 'admin123' })
    @IsString()
    @MinLength(4)
    password: string;
}
