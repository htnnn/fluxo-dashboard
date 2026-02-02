
import { Controller, Get, UseGuards, Patch, Body } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import type { User } from '@prisma/client';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Get('me')
    getProfile(@CurrentUser() user: any) {
        return user;
    }

    @Get('check-setup')
    @Public()
    async checkSetup() {
        const isSystemSetup = await this.usersService.checkSystemSetup();
        return { isSystemSetup };
    }

    @Get('admin-exists')
    @Public()
    async adminExists() {
        const exists = await this.usersService.adminExists();
        return { exists };
    }

    @Patch('finish-onboarding')
    async finishOnboarding(
        @CurrentUser() user: any,
        @Body() body: { companyName: string; niche: string }
    ) {
        return this.usersService.finishOnboarding(user.id, body.companyName, body.niche);
    }
}
