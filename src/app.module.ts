import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from './common/Database/prisma.module';
import { JwtModules } from './common/config/jwt/jwt.module';
import { CoreModule } from './common/core/core.module';
import { SeaderModule } from './common/seeders/seader.module';
import { AuthModule } from './modules/auth/auth.module';
import { HotelModule } from './modules/hotel/hotel.module';
import { UserModule } from './modules/user/user.module';
import { RoomCategoryModule } from './modules/room-category/room-category.module';
import { RoomModule } from './modules/room/room.module';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        JwtModule.register({ global: true }),
        PrismaModule,
        JwtModules,
        CoreModule,
        SeaderModule,
        AuthModule,
        HotelModule,
        UserModule,
        RoomCategoryModule,
        RoomModule,
    ],
})
export class AppModule {}
