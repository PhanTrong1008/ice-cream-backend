import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';
import { AuthService } from './auth.service';

describe('AuthService', () => {
    let service: AuthService;
    let repo: any;

    beforeEach(async () => {
        repo = {
            findOne: jest.fn(),
            create: jest.fn().mockImplementation((dto) => dto),
            save: jest.fn().mockImplementation((user) =>
                Promise.resolve({ id: 1, ...user }),
            ),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AuthService,
                { provide: getRepositoryToken(User), useValue: repo },
                {
                    provide: JwtService,
                    useValue: { sign: jest.fn().mockReturnValue('token') },
                },
            ],
        }).compile();

        service = module.get(AuthService);
    });

    describe('register', () => {
        it('registers a new user and returns a token', async () => {
            repo.findOne.mockResolvedValue(null);
            const result = await service.register({
                username: 'alice',
                password: 'password123',
            });
            expect(result.accessToken).toBe('token');
            expect(repo.save).toHaveBeenCalled();
        });

        it('throws ConflictException for duplicate username', async () => {
            repo.findOne.mockResolvedValue({ id: 1, username: 'alice' });
            await expect(
                service.register({ username: 'alice', password: 'password123' }),
            ).rejects.toThrow(ConflictException);
        });
    });

    describe('login', () => {
        it('returns a token for valid credentials', async () => {
            const hashed = await bcrypt.hash('password123', 10);
            repo.findOne.mockResolvedValue({
                id: 1,
                username: 'alice',
                password: hashed,
            });
            const result = await service.login({
                username: 'alice',
                password: 'password123',
            });
            expect(result.accessToken).toBe('token');
        });

        it('throws UnauthorizedException for wrong password', async () => {
            const hashed = await bcrypt.hash('password123', 10);
            repo.findOne.mockResolvedValue({
                id: 1,
                username: 'alice',
                password: hashed,
            });
            await expect(
                service.login({ username: 'alice', password: 'wrong' }),
            ).rejects.toThrow(UnauthorizedException);
        });

        it('throws UnauthorizedException for non-existent user', async () => {
            repo.findOne.mockResolvedValue(null);
            await expect(
                service.login({ username: 'nobody', password: 'password123' }),
            ).rejects.toThrow(UnauthorizedException);
        });
    });
});
