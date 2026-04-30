import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IceCream } from '../entities/ice-cream.entity';
import { IceCreamService } from './ice-cream.service';

const mockIceCream: IceCream = {
    id: 1,
    name: 'Vanilla',
    description: 'Classic vanilla',
    price: 3.5,
    flavor: 'vanilla',
    available: true,
    stock: 50,
};

describe('IceCreamService', () => {
    let service: IceCreamService;
    let repo: jest.Mocked<Partial<Repository<IceCream>>>;

    beforeEach(async () => {
        repo = {
            find: jest.fn().mockResolvedValue([mockIceCream]),
            findOne: jest.fn().mockResolvedValue(mockIceCream),
            create: jest.fn().mockReturnValue(mockIceCream),
            save: jest.fn().mockResolvedValue(mockIceCream),
            remove: jest.fn().mockResolvedValue(undefined),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                IceCreamService,
                { provide: getRepositoryToken(IceCream), useValue: repo },
            ],
        }).compile();

        service = module.get(IceCreamService);
    });

    it('findAll returns all ice creams', async () => {
        const result = await service.findAll();
        expect(result).toEqual([mockIceCream]);
        expect(repo.find).toHaveBeenCalled();
    });

    it('findOne returns an ice cream by id', async () => {
        const result = await service.findOne(1);
        expect(result).toEqual(mockIceCream);
    });

    it('findOne throws NotFoundException for missing id', async () => {
        repo.findOne.mockResolvedValue(null);
        await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });

    it('create saves a new ice cream', async () => {
        const dto = { name: 'Vanilla', price: 3.5, flavor: 'vanilla' };
        await service.create(dto);
        expect(repo.create).toHaveBeenCalledWith(dto);
        expect(repo.save).toHaveBeenCalled();
    });

    it('remove deletes an ice cream', async () => {
        await service.remove(1);
        expect(repo.remove).toHaveBeenCalledWith(mockIceCream);
    });
});
