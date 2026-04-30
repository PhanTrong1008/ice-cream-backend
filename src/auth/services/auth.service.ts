import {
    ConflictException,
    HttpException,
    Injectable,
    InternalServerErrorException,
    Logger,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';
import { Repository } from 'typeorm';
import { LoginDto } from '../dtos/login.dto';
import { RegisterDto } from '../dtos/register.dto';
import { User } from '../entities/user.entity';

@Injectable()
export class AuthService {
    private readonly logger = new Logger(AuthService.name);

    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        private readonly jwtService: JwtService,
    ) {}

    async register(dto: RegisterDto): Promise<{ accessToken: string }> {
        try {
            const existing = await this.userRepository.findOne({
                where: { username: dto.username },
            });
            if (existing) {
                throw new ConflictException('Username already taken');
            }

            const hashed = await bcrypt.hash(dto.password, 10);
            const user = this.userRepository.create({
                username: dto.username,
                password: hashed,
            });
            await this.userRepository.save(user);

            return this.buildToken(user);
        } catch (error) {
            if (error instanceof HttpException) throw error;
            this.logger.error('Failed to register user', error);
            throw new InternalServerErrorException('Failed to register user');
        }
    }

    async login(dto: LoginDto): Promise<{ accessToken: string }> {
        try {
            const user = await this.userRepository.findOne({
                where: { username: dto.username },
            });
            if (!user || !(await bcrypt.compare(dto.password, user.password))) {
                throw new UnauthorizedException('Invalid credentials');
            }

            return this.buildToken(user);
        } catch (error) {
            if (error instanceof HttpException) throw error;
            this.logger.error('Failed to login user', error);
            throw new InternalServerErrorException('Failed to login');
        }
    }

    private buildToken(user: User) {
        const payload = { sub: user.id, username: user.username };
        return { accessToken: this.jwtService.sign(payload) };
    }
}
