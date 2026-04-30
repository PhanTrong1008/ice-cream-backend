import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { IceCream } from '../../ice-cream/entities/ice-cream.entity';
import { Order } from '../entities/order.entity';
import { OrderService } from './order.service';

const vanilla: IceCream = {
    id: 1,
    name: 'Vanilla',
    description: '',
    price: 3.5,
    flavor: 'vanilla',
    available: true,
    stock: 10,
};

describe('OrderService', () => {
    let service: OrderService;
    let mockManager: any;

    beforeEach(async () => {
        mockManager = {
            findOne: jest.fn(),
            save: jest
                .fn()
                .mockImplementation((entity) => Promise.resolve(entity)),
        };

        const mockDataSource = {
            transaction: jest
                .fn()
                .mockImplementation((cb) => cb(mockManager)),
        };

        const module: TestingModule = await Test.createTestingModule({
            providers: [
                OrderService,
                {
                    provide: getRepositoryToken(Order),
                    useValue: {
                        find: jest.fn().mockResolvedValue([]),
                        findOne: jest.fn(),
                    },
                },
                { provide: getRepositoryToken(IceCream), useValue: {} },
                { provide: DataSource, useValue: mockDataSource },
            ],
        }).compile();

        service = module.get(OrderService);
    });

    it('throws NotFoundException for missing ice cream', async () => {
        mockManager.findOne.mockResolvedValue(null);
        await expect(
            service.create({ items: [{ iceCreamId: 99, quantity: 1 }] }),
        ).rejects.toThrow(NotFoundException);
    });

    it('throws BadRequestException for unavailable ice cream', async () => {
        mockManager.findOne.mockResolvedValue({ ...vanilla, available: false });
        await expect(
            service.create({ items: [{ iceCreamId: 1, quantity: 1 }] }),
        ).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException for insufficient stock', async () => {
        mockManager.findOne.mockResolvedValue({ ...vanilla, stock: 1 });
        await expect(
            service.create({ items: [{ iceCreamId: 1, quantity: 5 }] }),
        ).rejects.toThrow(BadRequestException);
    });

    it('marks ice cream unavailable when stock hits zero', async () => {
        const iceCream = { ...vanilla, stock: 2 };
        mockManager.findOne.mockResolvedValue(iceCream);

        await service.create({ items: [{ iceCreamId: 1, quantity: 2 }] });
        expect(iceCream.stock).toBe(0);
        expect(iceCream.available).toBe(false);
    });

    it('findAll returns orders', async () => {
        const result = await service.findAll();
        expect(result).toEqual([]);
    });
});
