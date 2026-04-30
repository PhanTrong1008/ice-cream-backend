import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    ParseIntPipe,
    Patch,
    Post,
    UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CreateIceCreamDto } from '../dtos/create-ice-cream.dto';
import { UpdateIceCreamDto } from '../dtos/update-ice-cream.dto';
import { IceCreamService } from '../services/ice-cream.service';

@UseGuards(JwtAuthGuard)
@Controller('ice-creams')
export class IceCreamController {
    constructor(private readonly iceCreamService: IceCreamService) {}

    @Get()
    findAll() {
        return this.iceCreamService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.iceCreamService.findOne(id);
    }

    @Post()
    create(@Body() dto: CreateIceCreamDto) {
        return this.iceCreamService.create(dto);
    }

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateIceCreamDto,
    ) {
        return this.iceCreamService.update(id, dto);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.iceCreamService.remove(id);
    }
}
