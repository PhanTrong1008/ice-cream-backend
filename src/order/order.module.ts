import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IceCream } from '../ice-cream/entities/ice-cream.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderController } from './controllers/order.controller';
import { Order } from './entities/order.entity';
import { OrderService } from './services/order.service';

@Module({
    imports: [TypeOrmModule.forFeature([Order, OrderItem, IceCream])],
    controllers: [OrderController],
    providers: [OrderService],
})
export class OrderModule { }
