import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IceCreamController } from './controllers/ice-cream.controller';
import { IceCream } from './entities/ice-cream.entity';
import { IceCreamService } from './services/ice-cream.service';

@Module({
  imports: [TypeOrmModule.forFeature([IceCream])],
  controllers: [IceCreamController],
  providers: [IceCreamService],
})
export class IceCreamModule {}
