
import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { SupabaseStrategy } from './supabase.strategy';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from '../users/users.module';

@Module({
    imports: [ConfigModule, PassportModule, UsersModule],
    providers: [SupabaseStrategy],
    exports: [SupabaseStrategy],
})
export class AuthModule { }
