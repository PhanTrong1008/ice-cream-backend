import {
    HttpException,
    Injectable,
    InternalServerErrorException,
    Logger,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateIceCreamDto } from '../dtos/create-ice-cream.dto';
import { UpdateIceCreamDto } from '../dtos/update-ice-cream.dto';
import { IceCream } from '../entities/ice-cream.entity';

@Injectable()
export class IceCreamService {
    private readonly logger = new Logger(IceCreamService.name);

    constructor(
        @InjectRepository(IceCream)
        private readonly iceCreamRepository: Repository<IceCream>,
    ) {}

    async findAll(): Promise<IceCream[]> {
        try {
            return await this.iceCreamRepository.find();
        } catch (error) {
            this.logger.error('Failed to fetch ice creams', error);
            throw new InternalServerErrorException('Failed to fetch ice creams');
        }
    }

    async findOne(id: number): Promise<IceCream> {
        try {
            const item = await this.iceCreamRepository.findOne({ where: { id } });
            if (!item) throw new NotFoundException(`Ice cream #${id} not found`);
            return item;
        } catch (error) {
            if (error instanceof HttpException) throw error;
            this.logger.error(`Failed to fetch ice cream #${id}`, error);
            throw new InternalServerErrorException('Failed to fetch ice cream');
        }
    }

    async create(dto: CreateIceCreamDto): Promise<IceCream> {
        try {
            const item = this.iceCreamRepository.create(dto);
            return await this.iceCreamRepository.save(item);
        } catch (error) {
            this.logger.error('Failed to create ice cream', error);
            throw new InternalServerErrorException('Failed to create ice cream');
        }
    }

    async update(id: number, dto: UpdateIceCreamDto): Promise<IceCream> {
        try {
            const item = await this.findOne(id);
            Object.assign(item, dto);
            return await this.iceCreamRepository.save(item);
        } catch (error) {
            if (error instanceof HttpException) throw error;
            this.logger.error(`Failed to update ice cream #${id}`, error);
            throw new InternalServerErrorException('Failed to update ice cream');
        }
    }

    async remove(id: number): Promise<void> {
        try {
            const item = await this.findOne(id);
            await this.iceCreamRepository.remove(item);
        } catch (error) {
            if (error instanceof HttpException) throw error;
            this.logger.error(`Failed to remove ice cream #${id}`, error);
            throw new InternalServerErrorException('Failed to remove ice cream');
        }
    }
}
