
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../../modules/users/users.service';

@Injectable()
export class SupabaseStrategy extends PassportStrategy(Strategy) {
    constructor(
        configService: ConfigService,
        private readonly usersService: UsersService,
    ) {
        const jwtSecret = configService.get<string>('SUPABASE_JWT_SECRET');

        if (!jwtSecret) {
            console.error('[SupabaseStrategy] SUPABASE_JWT_SECRET não encontrado no .env!');
            throw new Error('SUPABASE_JWT_SECRET is required');
        }

        console.log('[SupabaseStrategy] Initializing with JWT Secret: Found');

        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: jwtSecret,
            algorithms: ['HS256'],
        });
    }

    async validate(payload: any) {
        // payload.sub is the Supabase User ID (UUID)
        // payload.email is the user email
        console.log('[SupabaseStrategy] 1. Validating Payload:', JSON.stringify(payload));

        if (!payload.sub) {
            console.error('[SupabaseStrategy] No SUB in payload');
            throw new UnauthorizedException('Invalid token payload');
        }

        // Attempt to find user in our DB
        console.log('[SupabaseStrategy] 2. Searching DB for:', payload.sub);
        let user = await this.usersService.findBySupabaseId(payload.sub);

        // [AUTO-ONBOARDING] for Development/MVP convenience:
        // If user doesn't exist but has a valid Supabase Token, create them dynamically.
        if (!user) {
            console.log('[SupabaseStrategy] 3. User NOT found in DB. Checking content for Auto-Create...');
            if (payload.email) {
                try {
                    console.log('[SupabaseStrategy] 4. Auto-creating user:', payload.email);
                    const result = await this.usersService.createUserWithTenant(
                        payload.email,
                        payload.sub
                    );
                    user = result.user;
                    console.log('[SupabaseStrategy] 5. User successfully created:', user.id);
                } catch (error) {
                    console.error('[SupabaseStrategy] X. User creation failed:', error);
                    // We don't rethrow to allow debugging/handling, 
                    // but user will be null so it hits the 401 below.
                }
            } else {
                console.log('[SupabaseStrategy] X. No EMAIL in payload, cannot auto-create.');
            }
        } else {
            console.log('[SupabaseStrategy] 3. User FOUND in DB:', user.id);
        }

        if (!user) {
            // Fallback if auto-creation fails or is disabled
            console.error('[SupabaseStrategy] FINAL: User not found/created. Throwing 401.');
            throw new UnauthorizedException('User not found in system');
        }

        // Attach user to Request object
        return user;
    }
}
