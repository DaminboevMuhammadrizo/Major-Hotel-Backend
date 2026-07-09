import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../Database/prisma.service';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class SeederService implements OnModuleInit {
    constructor(private readonly prisma: PrismaService) {}

    async onModuleInit() {
        try {
            const admin = await this.prisma.user.findFirst({
                where: { role: UserRole.ADMIN },
            });

            if (!admin) {
                const hashed = await bcrypt.hash('admin123', 10);
                await this.prisma.user.create({
                    data: {
                        fullname: 'Super Admin',
                        phone: '+998900000000',
                        password: hashed,
                        role: UserRole.ADMIN,
                    },
                });
                console.log('\x1b[32m%s\x1b[0m', '[Seeder]: Admin yaratildi ✅');
                console.log('\x1b[33m%s\x1b[0m', '[Seeder]: Login: +998900000000 | Parol: admin123');
            }
        } catch (error) {
            console.error('\x1b[31m%s\x1b[0m', '[Seeder Error]:', error.message);
        }
    }
}
