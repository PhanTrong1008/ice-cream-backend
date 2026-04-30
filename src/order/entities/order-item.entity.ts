import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { IceCream } from '../../ice-cream/entities/ice-cream.entity';
import { Order } from './order.entity';

@Entity('order_items')
export class OrderItem {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'int' })
    quantity: number;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    priceAtTime: number;

    @ManyToOne(() => Order, (order) => order.items, { onDelete: 'CASCADE' })
    order: Order;

    @ManyToOne(() => IceCream, { eager: true })
    iceCream: IceCream;
}
