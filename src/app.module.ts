import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from './common/Database/prisma.module';
import { JwtModules } from './common/config/jwt/jwt.module';
import { CoreModule } from './common/core/core.module';
import { SeaderModule } from './common/seeders/seader.module';
import { AuthModule } from './modules/auth/auth.module';
import { CompanyModule } from './modules/company/company.module';
import { UsersModule } from './modules/users/users.module';
import { MerchantsModule } from './modules/merchants/merchants.module';
import { DailyOrderModule } from './modules/daily-order/daily-order.module';
import { MerchantOrderModule } from './modules/merchant-order/merchant-order.module';
import { AvansModule } from './modules/avans/avans.module';
import { FruitsModule } from './modules/fruits/fruits.module';
import { CostsModule } from './modules/costs/costs.module';

@Module({
    imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        JwtModule.register({ global: true }),
        PrismaModule,
        JwtModules,
        CoreModule,
        SeaderModule,
        AuthModule,
        CompanyModule,
        UsersModule,
        MerchantsModule,
        DailyOrderModule,
        MerchantOrderModule,
        AvansModule,
        FruitsModule,
        CostsModule,
    ],
})
export class AppModule {}
