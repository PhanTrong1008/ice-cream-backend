import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('ice_creams')
export class IceCream {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column({ type: 'text', nullable: true })
    description: string;

    @Column({ type: 'decimal', precision: 10, scale: 2 })
    price: number;

    @Column()
    flavor: string;

    @Column({ default: true })
    available: boolean;

    @Column({ type: 'int', default: 0 })
    stock: number;
}
