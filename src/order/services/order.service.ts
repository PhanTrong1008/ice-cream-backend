import {
    BadRequestException,
    HttpException,
    Injectable,
    InternalServerErrorException,
    Logger,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { IceCream } from '../../ice-cream/entities/ice-cream.entity';
import { CreateOrderDto } from '../dtos/create-order.dto';
import { OrderItem } from '../entities/order-item.entity';
import { Order } from '../entities/order.entity';

@Injectable()
export class OrderService {
    private readonly logger = new Logger(OrderService.name);

    constructor(
        @InjectRepository(Order)
        private readonly orderRepository: Repository<Order>,
        @InjectRepository(IceCream)
        private readonly iceCreamRepository: Repository<IceCream>,
        private readonly dataSource: DataSource,
    ) {}

    async create(dto: CreateOrderDto): Promise<Order> {
        try {
            return await this.dataSource.transaction(async (manager) => {
                const orderItems: OrderItem[] = [];
                let totalPrice = 0;

                for (const item of dto.items) {
                    const iceCream = await manager.findOne(IceCream, {
                        where: { id: item.iceCreamId },
                    });

                    if (!iceCream) {
                        throw new NotFoundException(
                            `Ice cream #${item.iceCreamId} not found`,
                        );
                    }

                    if (!iceCream.available) {
                        throw new BadRequestException(
                            `"${iceCream.name}" is currently unavailable`,
                        );
                    }

                    if (iceCream.stock < item.quantity) {
                        throw new BadRequestException(
                            `Insufficient stock for "${iceCream.name}". Available: ${iceCream.stock}`,
                        );
                    }

                    iceCream.stock -= item.quantity;
                    if (iceCream.stock === 0) {
                        iceCream.available = false;
                    }
                    await manager.save(iceCream);

                    const orderItem = new OrderItem();
                    orderItem.iceCream = iceCream;
                    orderItem.quantity = item.quantity;
                    orderItem.priceAtTime = iceCream.price;
                    orderItems.push(orderItem);

                    totalPrice += Number(iceCream.price) * item.quantity;
                }

                const order = new Order();
                order.totalPrice = totalPrice;
                order.items = orderItems;

                return manager.save(order);
            });
        } catch (error) {
            if (error instanceof HttpException) throw error;
            this.logger.error('Failed to create order', error);
            throw new InternalServerErrorException('Failed to create order');
        }
    }

    async findAll(): Promise<Order[]> {
        try {
            return await this.orderRepository.find({
                relations: ['items', 'items.iceCream'],
                order: { createdAt: 'DESC' },
            });
        } catch (error) {
            this.logger.error('Failed to fetch orders', error);
            throw new InternalServerErrorException('Failed to fetch orders');
        }
    }

    async findOne(id: number): Promise<Order> {
        try {
            const order = await this.orderRepository.findOne({
                where: { id },
                relations: ['items', 'items.iceCream'],
            });
            if (!order) throw new NotFoundException(`Order #${id} not found`);
            return order;
        } catch (error) {
            if (error instanceof HttpException) throw error;
            this.logger.error(`Failed to fetch order #${id}`, error);
            throw new InternalServerErrorException('Failed to fetch order');
        }
    }
}
