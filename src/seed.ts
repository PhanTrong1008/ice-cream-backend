import { DataSource } from 'typeorm';
import { IceCream } from './ice-cream/entities/ice-cream.entity';
import { config } from 'dotenv';

config();

const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'ice_cream_db',
    entities: [IceCream],
    synchronize: true,
});

const flavors: Partial<IceCream>[] = [
    {
        name: 'Classic Vanilla',
        description: 'Rich Madagascar vanilla bean, smooth and timeless',
        price: 3.5,
        flavor: 'vanilla',
        available: true,
        stock: 60,
    },
    {
        name: 'Belgian Chocolate',
        description: 'Intense dark Belgian chocolate, velvety finish',
        price: 4.0,
        flavor: 'chocolate',
        available: true,
        stock: 55,
    },
    {
        name: 'Fresh Strawberry',
        description: 'Bright and fruity, made with real strawberry pieces',
        price: 4.0,
        flavor: 'strawberry',
        available: true,
        stock: 50,
    },
    {
        name: 'Mint Chocolate Chip',
        description: 'Cool peppermint base loaded with dark chocolate chips',
        price: 4.5,
        flavor: 'mint',
        available: true,
        stock: 45,
    },
    {
        name: 'Cookies & Cream',
        description: 'Vanilla cream swirled with crushed chocolate cookies',
        price: 4.0,
        flavor: 'cookies_cream',
        available: true,
        stock: 45,
    },
    {
        name: 'Salted Caramel',
        description: 'Buttery caramel ribbons with a pinch of sea salt',
        price: 4.5,
        flavor: 'caramel',
        available: true,
        stock: 40,
    },
    {
        name: 'Pistachio',
        description: 'Authentic Sicilian roasted pistachio, subtly sweet',
        price: 5.0,
        flavor: 'pistachio',
        available: true,
        stock: 35,
    },
    {
        name: 'Matcha Green Tea',
        description: 'Ceremonial-grade Japanese matcha, earthy and elegant',
        price: 5.0,
        flavor: 'matcha',
        available: true,
        stock: 30,
    },
    {
        name: 'Lavender Honey',
        description: 'Floral lavender paired with wildflower honey',
        price: 5.0,
        flavor: 'lavender_honey',
        available: true,
        stock: 25,
    },
    {
        name: 'Black Sesame',
        description: 'Nutty roasted black sesame with a deep, smoky sweetness',
        price: 5.0,
        flavor: 'black_sesame',
        available: true,
        stock: 20,
    },
    {
        name: 'Mango Sorbet',
        description: 'Dairy-free Alphonso mango, tropical and refreshing',
        price: 3.5,
        flavor: 'mango',
        available: true,
        stock: 40,
    },
    {
        name: 'Lemon Sorbet',
        description: 'Tart Sicilian lemon, bright and palate-cleansing',
        price: 3.5,
        flavor: 'lemon',
        available: true,
        stock: 35,
    },
    {
        name: 'Raspberry Ripple',
        description: 'Vanilla cream with a tangy raspberry coulis ripple',
        price: 4.0,
        flavor: 'raspberry',
        available: true,
        stock: 30,
    },
    {
        name: 'Passion Fruit Sorbet',
        description: 'Dairy-free, intensely tropical passion fruit',
        price: 4.0,
        flavor: 'passion_fruit',
        available: true,
        stock: 20,
    },
    {
        name: 'Rocky Road',
        description: 'Chocolate ice cream, marshmallows, and crunchy almonds',
        price: 4.5,
        flavor: 'rocky_road',
        available: true,
        stock: 35,
    },
    {
        name: 'Peanut Butter Fudge',
        description: 'Creamy peanut butter swirled with thick chocolate fudge',
        price: 4.5,
        flavor: 'peanut_butter',
        available: true,
        stock: 30,
    },
    {
        name: 'Tiramisu',
        description: 'Mascarpone cream, espresso soak, cocoa dusting',
        price: 5.5,
        flavor: 'tiramisu',
        available: true,
        stock: 25,
    },
    {
        name: 'Cheesecake Swirl',
        description: 'New York cheesecake base with blueberry jam ribbons',
        price: 5.0,
        flavor: 'cheesecake',
        available: true,
        stock: 25,
    },
    {
        name: 'Pumpkin Spice',
        description: 'Autumn spice blend with real pumpkin purée',
        price: 4.5,
        flavor: 'pumpkin_spice',
        available: true,
        stock: 15,
    },
    {
        name: 'Bubblegum',
        description: 'Playful bright-pink classic, a childhood favourite',
        price: 3.5,
        flavor: 'bubblegum',
        available: true,
        stock: 10,
    },
];

async function seed() {
    await dataSource.initialize();
    const repo = dataSource.getRepository(IceCream);

    const count = await repo.count();
    if (count > 0) {
        console.log(`Database already has ${count} flavors — skipping seed.`);
    } else {
        await repo.save(flavors.map((f) => repo.create(f)));
        console.log(`Seeded ${flavors.length} ice cream flavors.`);
    }

    await dataSource.destroy();
}

seed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});
