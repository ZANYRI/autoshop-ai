import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not configured');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg(connectionString),
});

async function main() {
  const buyerRole = await prisma.role.upsert({
    where: { roleName: 'buyer' },
    update: {},
    create: { roleName: 'buyer' },
  });

  const adminRole = await prisma.role.upsert({
    where: { roleName: 'admin' },
    update: {},
    create: { roleName: 'admin' },
  });

  const supportRole = await prisma.role.upsert({
    where: { roleName: 'support' },
    update: {},
    create: { roleName: 'support' },
  });

  const hashedPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@autoparts.ru' },
    update: {},
    create: {
      name: 'Администратор',
      email: 'admin@autoparts.ru',
      phone: '+7 999 123 45 67',
      passwordHash: hashedPassword,
      roleId: adminRole.id,
    },
  });

  const hashedBuyer = await bcrypt.hash('buyer123', 10);
  const buyer1 = await prisma.user.upsert({
    where: { email: 'ivan.petrov@mail.ru' },
    update: {},
    create: {
      name: 'Иван Петров',
      email: 'ivan.petrov@mail.ru',
      phone: '+7 916 234 56 78',
      passwordHash: hashedBuyer,
      roleId: buyerRole.id,
    },
  });

  const buyer2 = await prisma.user.upsert({
    where: { email: 'elena.vasileva@mail.ru' },
    update: {},
    create: {
      name: 'Елена Васильева',
      email: 'elena.vasileva@mail.ru',
      phone: '+7 925 345 67 89',
      passwordHash: hashedBuyer,
      roleId: buyerRole.id,
    },
  });

  const buyer3 = await prisma.user.upsert({
    where: { email: 'alexei.novikov@gmail.com' },
    update: {},
    create: {
      name: 'Алексей Новиков',
      email: 'alexei.novikov@gmail.com',
      phone: '+7 903 456 78 90',
      passwordHash: hashedBuyer,
      roleId: buyerRole.id,
    },
  });

  const buyer4 = await prisma.user.upsert({
    where: { email: 'olga.kuznetsova@mail.ru' },
    update: {},
    create: {
      name: 'Ольга Кузнецова',
      email: 'olga.kuznetsova@mail.ru',
      phone: '+7 977 567 89 01',
      passwordHash: hashedBuyer,
      roleId: buyerRole.id,
    },
  });

  const buyer5 = await prisma.user.upsert({
    where: { email: 'sergey.volkov@yandex.ru' },
    update: {},
    create: {
      name: 'Сергей Волков',
      email: 'sergey.volkov@yandex.ru',
      phone: '+7 905 678 90 12',
      passwordHash: hashedBuyer,
      roleId: buyerRole.id,
    },
  });

  const opPassword = await bcrypt.hash('operator123', 10);
  await prisma.operator.upsert({
    where: { email: 'operator@autoparts.ru' },
    update: {},
    create: {
      name: 'Оператор поддержки',
      email: 'operator@autoparts.ru',
      passwordHash: opPassword,
      role: 'operator',
    },
  });

  const toyota = await prisma.carBrand.upsert({ where: { name: 'Toyota' }, update: {}, create: { name: 'Toyota' } });
  const bmw = await prisma.carBrand.upsert({ where: { name: 'BMW' }, update: {}, create: { name: 'BMW' } });
  const vw = await prisma.carBrand.upsert({ where: { name: 'Volkswagen' }, update: {}, create: { name: 'Volkswagen' } });
  const lada = await prisma.carBrand.upsert({ where: { name: 'Lada' }, update: {}, create: { name: 'Lada' } });
  const hyundai = await prisma.carBrand.upsert({ where: { name: 'Hyundai' }, update: {}, create: { name: 'Hyundai' } });
  const mercedes = await prisma.carBrand.upsert({ where: { name: 'Mercedes-Benz' }, update: {}, create: { name: 'Mercedes-Benz' } });
  const audi = await prisma.carBrand.upsert({ where: { name: 'Audi' }, update: {}, create: { name: 'Audi' } });
  const kia = await prisma.carBrand.upsert({ where: { name: 'Kia' }, update: {}, create: { name: 'Kia' } });
  const nissan = await prisma.carBrand.upsert({ where: { name: 'Nissan' }, update: {}, create: { name: 'Nissan' } });
  const mitsubishi = await prisma.carBrand.upsert({ where: { name: 'Mitsubishi' }, update: {}, create: { name: 'Mitsubishi' } });
  const honda = await prisma.carBrand.upsert({ where: { name: 'Honda' }, update: {}, create: { name: 'Honda' } });
  const renault = await prisma.carBrand.upsert({ where: { name: 'Renault' }, update: {}, create: { name: 'Renault' } });
  const skoda = await prisma.carBrand.upsert({ where: { name: 'Skoda' }, update: {}, create: { name: 'Skoda' } });
  const ford = await prisma.carBrand.upsert({ where: { name: 'Ford' }, update: {}, create: { name: 'Ford' } });
  const opel = await prisma.carBrand.upsert({ where: { name: 'Opel' }, update: {}, create: { name: 'Opel' } });

  const camry = await prisma.carModel.upsert({ where: { brandId_name: { brandId: toyota.id, name: 'Camry' } }, update: {}, create: { brandId: toyota.id, name: 'Camry' } });
  const corolla = await prisma.carModel.upsert({ where: { brandId_name: { brandId: toyota.id, name: 'Corolla' } }, update: {}, create: { brandId: toyota.id, name: 'Corolla' } });
  const landCruiser = await prisma.carModel.upsert({ where: { brandId_name: { brandId: toyota.id, name: 'Land Cruiser' } }, update: {}, create: { brandId: toyota.id, name: 'Land Cruiser' } });
  const x5 = await prisma.carModel.upsert({ where: { brandId_name: { brandId: bmw.id, name: 'X5' } }, update: {}, create: { brandId: bmw.id, name: 'X5' } });
  const x3 = await prisma.carModel.upsert({ where: { brandId_name: { brandId: bmw.id, name: 'X3' } }, update: {}, create: { brandId: bmw.id, name: 'X3' } });
  const golf = await prisma.carModel.upsert({ where: { brandId_name: { brandId: vw.id, name: 'Golf' } }, update: {}, create: { brandId: vw.id, name: 'Golf' } });
  const passat = await prisma.carModel.upsert({ where: { brandId_name: { brandId: vw.id, name: 'Passat' } }, update: {}, create: { brandId: vw.id, name: 'Passat' } });
  const polo = await prisma.carModel.upsert({ where: { brandId_name: { brandId: vw.id, name: 'Polo' } }, update: {}, create: { brandId: vw.id, name: 'Polo' } });
  const vesta = await prisma.carModel.upsert({ where: { brandId_name: { brandId: lada.id, name: 'Vesta' } }, update: {}, create: { brandId: lada.id, name: 'Vesta' } });
  const granta = await prisma.carModel.upsert({ where: { brandId_name: { brandId: lada.id, name: 'Granta' } }, update: {}, create: { brandId: lada.id, name: 'Granta' } });
  const kalina = await prisma.carModel.upsert({ where: { brandId_name: { brandId: lada.id, name: 'Kalina' } }, update: {}, create: { brandId: lada.id, name: 'Kalina' } });
  const solaris = await prisma.carModel.upsert({ where: { brandId_name: { brandId: hyundai.id, name: 'Solaris' } }, update: {}, create: { brandId: hyundai.id, name: 'Solaris' } });
  const Tucson = await prisma.carModel.upsert({ where: { brandId_name: { brandId: hyundai.id, name: 'Tucson' } }, update: {}, create: { brandId: hyundai.id, name: 'Tucson' } });
  const santaFe = await prisma.carModel.upsert({ where: { brandId_name: { brandId: hyundai.id, name: 'Santa Fe' } }, update: {}, create: { brandId: hyundai.id, name: 'Santa Fe' } });
  const w211 = await prisma.carModel.upsert({ where: { brandId_name: { brandId: mercedes.id, name: 'E-Class W211' } }, update: {}, create: { brandId: mercedes.id, name: 'E-Class W211' } });
  const w164 = await prisma.carModel.upsert({ where: { brandId_name: { brandId: mercedes.id, name: 'ML W164' } }, update: {}, create: { brandId: mercedes.id, name: 'ML W164' } });
  const a4 = await prisma.carModel.upsert({ where: { brandId_name: { brandId: audi.id, name: 'A4' } }, update: {}, create: { brandId: audi.id, name: 'A4' } });
  const a6 = await prisma.carModel.upsert({ where: { brandId_name: { brandId: audi.id, name: 'A6' } }, update: {}, create: { brandId: audi.id, name: 'A6' } });
  const rio = await prisma.carModel.upsert({ where: { brandId_name: { brandId: kia.id, name: 'Rio' } }, update: {}, create: { brandId: kia.id, name: 'Rio' } });
  const ceed = await prisma.carModel.upsert({ where: { brandId_name: { brandId: kia.id, name: 'Ceed' } }, update: {}, create: { brandId: kia.id, name: 'Ceed' } });
  const sportage = await prisma.carModel.upsert({ where: { brandId_name: { brandId: kia.id, name: 'Sportage' } }, update: {}, create: { brandId: kia.id, name: 'Sportage' } });
  const qashqai = await prisma.carModel.upsert({ where: { brandId_name: { brandId: nissan.id, name: 'Qashqai' } }, update: {}, create: { brandId: nissan.id, name: 'Qashqai' } });
  const xTrail = await prisma.carModel.upsert({ where: { brandId_name: { brandId: nissan.id, name: 'X-Trail' } }, update: {}, create: { brandId: nissan.id, name: 'X-Trail' } });
  const outlander = await prisma.carModel.upsert({ where: { brandId_name: { brandId: mitsubishi.id, name: 'Outlander' } }, update: {}, create: { brandId: mitsubishi.id, name: 'Outlander' } });
  const lancer = await prisma.carModel.upsert({ where: { brandId_name: { brandId: mitsubishi.id, name: 'Lancer' } }, update: {}, create: { brandId: mitsubishi.id, name: 'Lancer' } });
  const civic = await prisma.carModel.upsert({ where: { brandId_name: { brandId: honda.id, name: 'Civic' } }, update: {}, create: { brandId: honda.id, name: 'Civic' } });
  const crv = await prisma.carModel.upsert({ where: { brandId_name: { brandId: honda.id, name: 'CR-V' } }, update: {}, create: { brandId: honda.id, name: 'CR-V' } });
  const duster = await prisma.carModel.upsert({ where: { brandId_name: { brandId: renault.id, name: 'Duster' } }, update: {}, create: { brandId: renault.id, name: 'Duster' } });
  const logan = await prisma.carModel.upsert({ where: { brandId_name: { brandId: renault.id, name: 'Logan' } }, update: {}, create: { brandId: renault.id, name: 'Logan' } });
  const octavia = await prisma.carModel.upsert({ where: { brandId_name: { brandId: skoda.id, name: 'Octavia' } }, update: {}, create: { brandId: skoda.id, name: 'Octavia' } });
  const fabia = await prisma.carModel.upsert({ where: { brandId_name: { brandId: skoda.id, name: 'Fabia' } }, update: {}, create: { brandId: skoda.id, name: 'Fabia' } });
  const focus = await prisma.carModel.upsert({ where: { brandId_name: { brandId: ford.id, name: 'Focus' } }, update: {}, create: { brandId: ford.id, name: 'Focus' } });
  const mondeo = await prisma.carModel.upsert({ where: { brandId_name: { brandId: ford.id, name: 'Mondeo' } }, update: {}, create: { brandId: ford.id, name: 'Mondeo' } });
  const astra = await prisma.carModel.upsert({ where: { brandId_name: { brandId: opel.id, name: 'Astra' } }, update: {}, create: { brandId: opel.id, name: 'Astra' } });
  const corsa = await prisma.carModel.upsert({ where: { brandId_name: { brandId: opel.id, name: 'Corsa' } }, update: {}, create: { brandId: opel.id, name: 'Corsa' } });

  const mods: Record<string, any> = {};

  const modDefs = [
    { model: camry, yearFrom: 2018, yearTo: 2023, engineType: '2.5L' },
    { model: camry, yearFrom: 2023, yearTo: 2025, engineType: '2.5L Hybrid' },
    { model: corolla, yearFrom: 2019, yearTo: 2024, engineType: '2.0L' },
    { model: corolla, yearFrom: 2018, yearTo: 2023, engineType: '1.8L' },
    { model: landCruiser, yearFrom: 2020, yearTo: 2025, engineType: '3.5L Twin-Turbo' },
    { model: x5, yearFrom: 2019, yearTo: 2024, engineType: '3.0L Diesel' },
    { model: x5, yearFrom: 2020, yearTo: 2025, engineType: '4.4L V8' },
    { model: x3, yearFrom: 2021, yearTo: 2025, engineType: '2.0L Turbo' },
    { model: golf, yearFrom: 2019, yearTo: 2024, engineType: '1.4L TSI' },
    { model: golf, yearFrom: 2020, yearTo: 2025, engineType: '2.0L GTI' },
    { model: passat, yearFrom: 2018, yearTo: 2023, engineType: '1.8L TSI' },
    { model: passat, yearFrom: 2019, yearTo: 2024, engineType: '2.0L TSI' },
    { model: polo, yearFrom: 2017, yearTo: 2022, engineType: '1.6L' },
    { model: vesta, yearFrom: 2018, yearTo: 2024, engineType: '1.6L' },
    { model: vesta, yearFrom: 2020, yearTo: 2025, engineType: '1.8L' },
    { model: granta, yearFrom: 2016, yearTo: 2023, engineType: '1.6L' },
    { model: kalina, yearFrom: 2013, yearTo: 2018, engineType: '1.6L' },
    { model: solaris, yearFrom: 2017, yearTo: 2023, engineType: '1.6L' },
    { model: solaris, yearFrom: 2020, yearTo: 2024, engineType: '1.6L' },
    { model: Tucson, yearFrom: 2020, yearTo: 2025, engineType: '2.0L' },
    { model: santaFe, yearFrom: 2019, yearTo: 2024, engineType: '2.4L' },
    { model: w211, yearFrom: 2005, yearTo: 2010, engineType: '3.0L CDI' },
    { model: w164, yearFrom: 2007, yearTo: 2012, engineType: '3.5L' },
    { model: a4, yearFrom: 2016, yearTo: 2022, engineType: '2.0L TFSI' },
    { model: a6, yearFrom: 2018, yearTo: 2024, engineType: '3.0L V6' },
    { model: rio, yearFrom: 2017, yearTo: 2022, engineType: '1.6L' },
    { model: ceed, yearFrom: 2018, yearTo: 2024, engineType: '1.6L' },
    { model: sportage, yearFrom: 2019, yearTo: 2025, engineType: '2.0L' },
    { model: qashqai, yearFrom: 2017, yearTo: 2023, engineType: '2.0L' },
    { model: xTrail, yearFrom: 2018, yearTo: 2024, engineType: '2.5L' },
    { model: outlander, yearFrom: 2019, yearTo: 2024, engineType: '2.4L' },
    { model: lancer, yearFrom: 2010, yearTo: 2017, engineType: '2.0L' },
    { model: civic, yearFrom: 2017, yearTo: 2023, engineType: '1.5L Turbo' },
    { model: crv, yearFrom: 2018, yearTo: 2024, engineType: '2.0L Hybrid' },
    { model: duster, yearFrom: 2018, yearTo: 2024, engineType: '1.5L dCi' },
    { model: logan, yearFrom: 2014, yearTo: 2022, engineType: '1.6L' },
    { model: octavia, yearFrom: 2019, yearTo: 2024, engineType: '1.4L TSI' },
    { model: fabia, yearFrom: 2018, yearTo: 2023, engineType: '1.0L TSI' },
    { model: focus, yearFrom: 2018, yearTo: 2024, engineType: '1.5L EcoBoost' },
    { model: mondeo, yearFrom: 2015, yearTo: 2022, engineType: '2.0L' },
    { model: astra, yearFrom: 2016, yearTo: 2022, engineType: '1.4L Turbo' },
    { model: corsa, yearFrom: 2015, yearTo: 2021, engineType: '1.2L' },
  ];

  for (const m of modDefs) {
    const key = `${m.model.name}-${m.yearFrom}-${m.engineType}`;
    const mod = await prisma.carModification.upsert({
      where: { modelId_yearFrom_yearTo_engineType: { modelId: m.model.id, yearFrom: m.yearFrom, yearTo: m.yearTo, engineType: m.engineType } },
      update: {},
      create: { modelId: m.model.id, yearFrom: m.yearFrom, yearTo: m.yearTo, engineType: m.engineType },
    });
    mods[key] = mod;
  }

  const engineCat = await prisma.category.upsert({ where: { name: 'Двигатель' }, update: {}, create: { name: 'Двигатель', description: 'Запчасти для двигателя' } });
  const brakeCat = await prisma.category.upsert({ where: { name: 'Тормоза' }, update: {}, create: { name: 'Тормоза', description: 'Тормозные системы' } });
  const suspensionCat = await prisma.category.upsert({ where: { name: 'Подвеска' }, update: {}, create: { name: 'Подвеска', description: 'Подвеска и ходовая часть' } });
  const opticsCat = await prisma.category.upsert({ where: { name: 'Оптика' }, update: {}, create: { name: 'Оптика', description: 'Фары, фонари, линзы' } });
  const electroCat = await prisma.category.upsert({ where: { name: 'Электрика' }, update: {}, create: { name: 'Электрика', description: 'Электрооборудование' } });
  const filtersCat = await prisma.category.upsert({ where: { name: 'Фильтры' }, update: {}, create: { name: 'Фильтры', description: 'Все виды фильтров' } });
  const coolingCat = await prisma.category.upsert({ where: { name: 'Охлаждение' }, update: {}, create: { name: 'Охлаждение', description: 'Система охлаждения' } });
  const transmissionCat = await prisma.category.upsert({ where: { name: 'Трансмиссия' }, update: {}, create: { name: 'Трансмиссия', description: 'Сцепление, КПП, привод' } });
  const bodyCat = await prisma.category.upsert({ where: { name: 'Кузов' }, update: {}, create: { name: 'Кузов', description: 'Кузовные детали' } });
  const interiorCat = await prisma.category.upsert({ where: { name: 'Интерьер' }, update: {}, create: { name: 'Интерьер', description: 'Салон и внутренние элементы' } });
  const exhaustCat = await prisma.category.upsert({ where: { name: 'Выхлопная система' }, update: {}, create: { name: 'Выхлопная система', description: 'Глушители, катализаторы' } });
  const steeringCat = await prisma.category.upsert({ where: { name: 'Рулевое управление' }, update: {}, create: { name: 'Рулевое управление', description: 'Рулевые рейки, тяги' } });

  const bosch = await prisma.manufacturer.upsert({ where: { name: 'Bosch' }, update: {}, create: { name: 'Bosch', country: 'Germany' } });
  const ngk = await prisma.manufacturer.upsert({ where: { name: 'NGK' }, update: {}, create: { name: 'NGK', country: 'Japan' } });
  const denso = await prisma.manufacturer.upsert({ where: { name: 'Denso' }, update: {}, create: { name: 'Denso', country: 'Japan' } });
  const korea = await prisma.manufacturer.upsert({ where: { name: 'Korea' }, update: {}, create: { name: 'Korea', country: 'South Korea' } });
  const dean = await prisma.manufacturer.upsert({ where: { name: 'Dean' }, update: {}, create: { name: 'Dean', country: 'Taiwan' } });
  const valent = await prisma.manufacturer.upsert({ where: { name: 'Valeo' }, update: {}, create: { name: 'Valeo', country: 'France' } });
  const Sachs = await prisma.manufacturer.upsert({ where: { name: 'Sachs' }, update: {}, create: { name: 'Sachs', country: 'Germany' } });
  const monroe = await prisma.manufacturer.upsert({ where: { name: 'Monroe' }, update: {}, create: { name: 'Monroe', country: 'USA' } });
  const brembo = await prisma.manufacturer.upsert({ where: { name: 'Brembo' }, update: {}, create: { name: 'Brembo', country: 'Italy' } });
  const ferodo = await prisma.manufacturer.upsert({ where: { name: 'Ferodo' }, update: {}, create: { name: 'Ferodo', country: 'UK' } });
  const mann = await prisma.manufacturer.upsert({ where: { name: 'Mann-Filter' }, update: {}, create: { name: 'Mann-Filter', country: 'Germany' } });
  const mahle = await prisma.manufacturer.upsert({ where: { name: 'Mahle' }, update: {}, create: { name: 'Mahle', country: 'Germany' } });
  const gates = await prisma.manufacturer.upsert({ where: { name: 'Gates' }, update: {}, create: { name: 'Gates', country: 'USA' } });
  const skf = await prisma.manufacturer.upsert({ where: { name: 'SKF' }, update: {}, create: { name: 'SKF', country: 'Sweden' } });
  const nipparts = await prisma.manufacturer.upsert({ where: { name: 'Nipparts' }, update: {}, create: { name: 'Nipparts', country: 'Japan' } });
  const mapco = await prisma.manufacturer.upsert({ where: { name: 'Mapco' }, update: {}, create: { name: 'Mapco', country: 'Germany' } });
  const reinforcement = await prisma.manufacturer.upsert({ where: { name: 'Reinforcement' }, update: {}, create: { name: 'Reinforcement', country: 'South Korea' } });
  const partslon = await prisma.manufacturer.upsert({ where: { name: 'Parts-Lon' }, update: {}, create: { name: 'Parts-Lon', country: 'China' } });
  const tdk = await prisma.manufacturer.upsert({ where: { name: 'TDK' }, update: {}, create: { name: 'TDK', country: 'Japan' } });
  const gen = await prisma.manufacturer.upsert({ where: { name: 'General Motors' }, update: {}, create: { name: 'General Motors', country: 'USA' } });
  const febi = await prisma.manufacturer.upsert({ where: { name: 'Febi' }, update: {}, create: { name: 'Febi', country: 'Germany' } });
  const nk = await prisma.manufacturer.upsert({ where: { name: 'NK' }, update: {}, create: { name: 'NK', country: 'Germany' } });
  const optimal = await prisma.manufacturer.upsert({ where: { name: 'Optimal' }, update: {}, create: { name: 'Optimal', country: 'Germany' } });
  const ruville = await prisma.manufacturer.upsert({ where: { name: 'Ruville' }, update: {}, create: { name: 'Ruville', country: 'Germany' } });

  const products: Record<string, any> = {};

  const productDefs = [
    { name: 'Свеча зажигания NGK BKR6E', article: 'NGK-BKR6E', price: 450, stock: 100, cat: engineCat, mfr: ngk },
    { name: 'Свеча зажигания NGK IFR6F11', article: 'NGK-IFR6F11', price: 520, stock: 80, cat: engineCat, mfr: ngk },
    { name: 'Катушка зажигания Bosch 0221504468', article: 'BOSCH-0221504468', price: 3200, stock: 25, cat: engineCat, mfr: bosch },
    { name: 'Датчик положения коленвала Delphi TS10043', article: 'DELPHI-TS10043', price: 1800, stock: 40, cat: engineCat, mfr: bosch },
    { name: 'Ремень ГРМ Gates K015587XS', article: 'GATES-K015587XS', price: 2400, stock: 35, cat: engineCat, mfr: gates },
    { name: 'Комплект ГРМ Gates K015587XS', article: 'GATES-GKTK015587XS', price: 4800, stock: 20, cat: engineCat, mfr: gates },
    { name: 'Ремень привода вспомогательных агрегатов Gates K060842', article: 'GATES-K060842', price: 1600, stock: 45, cat: engineCat, mfr: gates },
    { name: 'Помпа водяная SKF VKBA 3644', article: 'SKF-VKBA3644', price: 3500, stock: 30, cat: coolingCat, mfr: skf },
    { name: 'Термостат Mahle TX 91 91D', article: 'MAHLE-TX9191D', price: 1100, stock: 60, cat: coolingCat, mfr: mahle },
    { name: 'Радиатор охлаждения Valeo 232609', article: 'VALEO-232609', price: 8500, stock: 15, cat: coolingCat, mfr: valent },
    { name: 'Вентилятор радиатора Bosch 0983214519', article: 'BOSCH-0983214519', price: 4200, stock: 20, cat: coolingCat, mfr: bosch },
    { name: 'Тормозные колодки передние Bosch 0986TB2191', article: 'BOSCH-0986TB2191', price: 2500, stock: 50, cat: brakeCat, mfr: bosch },
    { name: 'Тормозные колодки задние Bosch 0986TB1191', article: 'BOSCH-0986TB1191', price: 2200, stock: 55, cat: brakeCat, mfr: bosch },
    { name: 'Диск тормозной передний Brembo W08 905 20', article: 'BREMBO-W0890520', price: 3800, stock: 40, cat: brakeCat, mfr: brembo },
    { name: 'Диск тормозной задний Brembo W08 905 21', article: 'BREMBO-W0890521', price: 3400, stock: 40, cat: brakeCat, mfr: brembo },
    { name: 'Суппорт тормозной передний TRW DB4034', article: 'TRW-DB4034', price: 6800, stock: 20, cat: brakeCat, mfr: bosch },
    { name: 'Тормозные колодки Ferodo DS4 2504', article: 'FERODO-2504', price: 2800, stock: 45, cat: brakeCat, mfr: ferodo },
    { name: 'Жидкость тормозная DOT 4 Bosch 098612B010', article: 'BOSCH-DOT4', price: 450, stock: 120, cat: brakeCat, mfr: bosch },
    { name: 'Амортизатор передний Sachs 313 683', article: 'SACHS-313683', price: 4500, stock: 30, cat: suspensionCat, mfr: Sachs },
    { name: 'Амортизатор задний Sachs 313 684', article: 'SACHS-313684', price: 3800, stock: 35, cat: suspensionCat, mfr: Sachs },
    { name: 'Амортизатор передний Monroe G1679', article: 'MONROE-G1679', price: 4200, stock: 30, cat: suspensionCat, mfr: monroe },
    { name: 'Стойка передняя в сборе Monroe 172167', article: 'MONROE-172167', price: 6200, stock: 20, cat: suspensionCat, mfr: monroe },
    { name: 'Пружина подвески передней Mapco 18961', article: 'MAPCO-18961', price: 1800, stock: 50, cat: suspensionCat, mfr: mapco },
    { name: 'Рычаг передней подвески NK 5014718', article: 'NK-5014718', price: 2400, stock: 40, cat: suspensionCat, mfr: nk },
    { name: 'Шаровая опора верхняя Febi 27251', article: 'FEBI-27251', price: 1200, stock: 60, cat: suspensionCat, mfr: febi },
    { name: 'Сайлентблок рычага Ruville 916901', article: 'RUVILLE-916901', price: 600, stock: 80, cat: suspensionCat, mfr: ruville },
    { name: 'Втулка стабилизатора переднего Optimal AB3556S', article: 'OPTIMAL-AB3556S', price: 350, stock: 100, cat: suspensionCat, mfr: optimal },
    { name: 'Фара передняя левая Dean HL-2114L', article: 'DEAN-HL2114L', price: 3200, stock: 25, cat: opticsCat, mfr: dean },
    { name: 'Фара передняя правая Dean HL-2114R', article: 'DEAN-HL2114R', price: 3200, stock: 25, cat: opticsCat, mfr: dean },
    { name: 'Фара противотуманная левая Parts-Lon PF0050L', article: 'PARTSLON-PF0050L', price: 1400, stock: 35, cat: opticsCat, mfr: partslon },
    { name: 'Фонарь задний левый Dean TL-2114L', article: 'DEAN-TL2114L', price: 2100, stock: 30, cat: opticsCat, mfr: dean },
    { name: 'Фонарь задний правый Dean TL-2114R', article: 'DEAN-TL2114R', price: 2100, stock: 30, cat: opticsCat, mfr: dean },
    { name: 'Фара головного света Xenon 5000K Bosсh D3S', article: 'BOSCH-D3S-5000K', price: 8500, stock: 15, cat: opticsCat, mfr: bosch },
    { name: 'Линза фары ближнего света TDK LNS-HID-001', article: 'TDK-LNS-HID-001', price: 5600, stock: 20, cat: opticsCat, mfr: tdk },
    { name: 'Стартер Bosch 0001108204', article: 'BOSCH-0001108204', price: 12000, stock: 10, cat: electroCat, mfr: bosch },
    { name: 'Генератор Bosch 0124515092', article: 'BOSCH-0124515092', price: 15000, stock: 8, cat: electroCat, mfr: bosch },
    { name: 'Датчик ABS передний TRW GBS2095', article: 'TRW-GBS2095', price: 2200, stock: 40, cat: electroCat, mfr: bosch },
    { name: 'Датчик скорости вращения колеса NK 291003', article: 'NK-291003', price: 900, stock: 60, cat: electroCat, mfr: nk },
    { name: 'Катушка зажигания NGK U5013', article: 'NGK-U5013', price: 2800, stock: 35, cat: electroCat, mfr: ngk },
    { name: 'Модуль зажигания Denso 029600-0710', article: 'DENSO-0296000710', price: 4500, stock: 20, cat: electroCat, mfr: denso },
    { name: 'Реле стартера Bosch 0332201155', article: 'BOSCH-0332201155', price: 800, stock: 70, cat: electroCat, mfr: bosch },
    { name: 'Выключатель стоп-сигнала Febi 11851', article: 'FEBI-11851', price: 400, stock: 90, cat: electroCat, mfr: febi },
    { name: 'Датчик температуры охлаждающей жидкости TDK TMP-001', article: 'TDK-TMP-001', price: 650, stock: 75, cat: electroCat, mfr: tdk },
    { name: 'Масляный фильтр Mann-Filter W 712/82', article: 'MANN-W71282', price: 320, stock: 150, cat: filtersCat, mfr: mann },
    { name: 'Воздушный фильтр Mann-Filter C 25 114', article: 'MANN-C25114', price: 450, stock: 120, cat: filtersCat, mfr: mann },
    { name: 'Салонный фильтр Mann-Filter CU 26 708', article: 'MANN-CU26708', price: 380, stock: 130, cat: filtersCat, mfr: mann },
    { name: 'Топливный фильтр Mahle KL 71', article: 'MAHLE-KL71', price: 550, stock: 80, cat: filtersCat, mfr: mahle },
    { name: 'Комплект фильтров Mann-Filter KIT 712/82', article: 'MANN-KIT71282', price: 1200, stock: 60, cat: filtersCat, mfr: mann },
    { name: 'Фильтр АКПП Mahle 72783105', article: 'MAHLE-72783105', price: 1800, stock: 40, cat: filtersCat, mfr: mahle },
    { name: 'Сцепление комплект Sachs 3000 951 005', article: 'SACHS-3000951005', price: 8500, stock: 20, cat: transmissionCat, mfr: Sachs },
    { name: 'Диск сцепления LUK 322 0609 00', article: 'LUK-322060900', price: 5200, stock: 25, cat: transmissionCat, mfr: Sachs },
    { name: 'Корзина сцепления Valeo 826725', article: 'VALEO-826725', price: 4800, stock: 20, cat: transmissionCat, mfr: valent },
    { name: 'Радиатор масляный AKF NK 20360036', article: 'NK-20360036', price: 3200, stock: 25, cat: transmissionCat, mfr: nk },
    { name: 'ШРУС наружный NK 303R1', article: 'NK-303R1', price: 1800, stock: 45, cat: transmissionCat, mfr: nk },
    { name: 'ШРУС внутренний NK 302R1', article: 'NK-302R1', price: 2100, stock: 40, cat: transmissionCat, mfr: nk },
    { name: 'Пыльник ШРУСа Reinforcement RD-1105', article: 'REINFORCEMENT-RD1105', price: 350, stock: 100, cat: transmissionCat, mfr: reinforcement },
    { name: 'Рулевая рейка гидравлическая 333M-34-12345', article: '333M-3412345', price: 18000, stock: 5, cat: steeringCat, mfr: korea },
    { name: 'Наконечник рулевой тяги NK 346601', article: 'NK-346601', price: 650, stock: 80, cat: steeringCat, mfr: nk },
    { name: 'Тяга рулевая продольная NK 346602', article: 'NK-346602', price: 1200, stock: 50, cat: steeringCat, mfr: nk },
    { name: 'Ремень гидроусилителя Gates 6PK2120', article: 'GATES-6PK2120', price: 900, stock: 70, cat: steeringCat, mfr: gates },
    { name: 'Радиатор отопителя салона Valeo 812071', article: 'VALEO-812071', price: 4800, stock: 20, cat: coolingCat, mfr: valent },
    { name: 'Крыло переднее левое General Motors 20908888', article: 'GM-20908888', price: 5600, stock: 15, cat: bodyCat, mfr: gen },
    { name: 'Крыло переднее правое General Motors 20908889', article: 'GM-20908889', price: 5600, stock: 15, cat: bodyCat, mfr: gen },
    { name: 'Капот General Motors 20908890', article: 'GM-20908890', price: 12000, stock: 8, cat: bodyCat, mfr: gen },
    { name: 'Бампер передний Parts-Lon PB-001', article: 'PARTSLON-PB001', price: 7500, stock: 12, cat: bodyCat, mfr: partslon },
    { name: 'Решетка радиатора Dean GR-2114', article: 'DEAN-GR2114', price: 2100, stock: 25, cat: bodyCat, mfr: dean },
    { name: 'Зеркало боковое левое Valeo 604632', article: 'VALEO-604632', price: 3400, stock: 30, cat: bodyCat, mfr: valent },
    { name: 'Зеркало боковое правое Valeo 604633', article: 'VALEO-604633', price: 3400, stock: 30, cat: bodyCat, mfr: valent },
    { name: 'Молдинг двери передней левой NK 8503118', article: 'NK-8503118', price: 800, stock: 50, cat: bodyCat, mfr: nk },
    { name: 'Уплотнитель двери Febi 21678', article: 'FEBI-21678', price: 450, stock: 80, cat: bodyCat, mfr: febi },
    { name: 'Коврик резиновый салона General Motors 19349521', article: 'GM-19349521', price: 1200, stock: 60, cat: interiorCat, mfr: gen },
    { name: 'Чехол руля General Motors 19349522', article: 'GM-19349522', price: 1800, stock: 40, cat: interiorCat, mfr: gen },
    { name: 'Облицовка потолка General Motors 20908891', article: 'GM-20908891', price: 2800, stock: 20, cat: interiorCat, mfr: gen },
    { name: 'Подушка безопасности водителя Bosch 0986324130', article: 'BOSCH-0986324130', price: 15000, stock: 8, cat: interiorCat, mfr: bosch },
    { name: 'Глушитель основной Bosal 278-549', article: 'BOSAL-278549', price: 8500, stock: 15, cat: exhaustCat, mfr: bosch },
    { name: 'Глушитель задний Bosal 213-549', article: 'BOSAL-213549', price: 6200, stock: 18, cat: exhaustCat, mfr: bosch },
    { name: 'Катализатор универсальный Parts-Lon CAT-001', article: 'PARTSLON-CAT001', price: 12000, stock: 10, cat: exhaustCat, mfr: partslon },
    { name: 'Прокладка приемной трубы Febi 23256', article: 'FEBI-23256', price: 250, stock: 100, cat: exhaustCat, mfr: febi },
    { name: 'Крепление глушителя NK 711500', article: 'NK-711500', price: 180, stock: 120, cat: exhaustCat, mfr: nk },
    { name: 'Комплект сцепления Valeo 826726', article: 'VALEO-826726', price: 9200, stock: 15, cat: transmissionCat, mfr: valent },
    { name: 'Шаровая опора нижняя Febi 27252', article: 'FEBI-27252', price: 1400, stock: 55, cat: suspensionCat, mfr: febi },
    { name: 'Подшипник ступицы передней SKF VKBA 3645', article: 'SKF-VKBA3645', price: 2100, stock: 50, cat: suspensionCat, mfr: skf },
    { name: 'Подшипник ступицы задней SKF VKBA 3646', article: 'SKF-VKBA3646', price: 1900, stock: 50, cat: suspensionCat, mfr: skf },
    { name: 'Комплект прокладок двигателя Mahle 0297252000', article: 'MAHLE-0297252000', price: 3500, stock: 30, cat: engineCat, mfr: mahle },
    { name: 'Поршневые кольца Mahle 0313060000', article: 'MAHLE-0313060000', price: 4200, stock: 25, cat: engineCat, mfr: mahle },
    { name: 'Прокладка ГБЦ Febi 23656', article: 'FEBI-23656', price: 2800, stock: 35, cat: engineCat, mfr: febi },
    { name: 'Водяной насос SKF VKMA 01234', article: 'SKF-VKMA01234', price: 3200, stock: 30, cat: coolingCat, mfr: skf },
    { name: 'Компрессор кондиционера Valeo 813717', article: 'VALEO-813717', price: 18000, stock: 8, cat: electroCat, mfr: valent },
    { name: 'Датчик расхода воздуха Bosch 0280218067', article: 'BOSCH-0280218067', price: 3500, stock: 30, cat: electroCat, mfr: bosch },
    { name: 'Кислородный датчик Bosch 0258006027', article: 'BOSCH-0258006027', price: 4200, stock: 35, cat: electroCat, mfr: bosch },
    { name: 'Клапан EGR Mahle 0875015000', article: 'MAHLE-0875015000', price: 5600, stock: 20, cat: engineCat, mfr: mahle },
  ];

  for (const p of productDefs) {
    const prod = await prisma.product.upsert({
      where: { articleNumber: p.article },
      update: {},
      create: {
        name: p.name,
        description: `Качественная ${p.name.toLowerCase()} от производителя ${p.mfr.name}. Подходит для широкого ряда автомобилей.`,
        manufacturerId: p.mfr.id,
        categoryId: p.cat.id,
        articleNumber: p.article,
        price: p.price,
        stockQuantity: p.stock,
      },
    });
    products[p.article] = prod;
  }

  const aiConclusions = [
    'Отличный выбор! Покупатели отмечают высокое качество и надежность этой детали. Соотношение цена-качество одно из лучших на рынке. Рекомендуем к покупке.',
    'Хороший товар с проверенной репутацией. Большинство отзывов положительные. Незначительные замечания касаются сложности установки без опыта.',
    'Надежная деталь от известного бренда. Стабильно работает в различных условиях эксплуатации. Слегка завышена цена относительно аналогов.',
    'Отличное качество изготовления. Устанавливается без доработок. Пользователи особенно ценят долгий срок службы.',
    'Хороший бюджетный вариант. Для своей ценовой категории — достойное качество. Подходит для нечастых поездок.',
    'Проверенный временем продукт. Много положительных отзывов от профессиональных механиков. Рекомендуем для замены на станции.',
    'Качественная деталь с отличными характеристиками. Недостатков практически нет. Идеально для замены оригинальной.',
    'Средний вариант по соотношению цена/качество. Подходит для стандартной эксплуатации. Не рекомендуется для экстремальных условий.',
  ];

  for (let i = 0; i < productDefs.length; i++) {
    const article = productDefs[i].article;
    if (products[article]) {
      await prisma.productAiSummary.upsert({
        where: { productId: products[article].id },
        update: {},
        create: {
          productId: products[article].id,
          averageSentiment: (0.6 + Math.random() * 0.4).toFixed(2),
          positiveRatio: (0.5 + Math.random() * 0.5).toFixed(2),
          negativeRatio: (0.05 + Math.random() * 0.25).toFixed(2),
          aiConclusion: aiConclusions[i % aiConclusions.length],
        },
      });
    }
  }

  const allMods = Object.values(mods);
  for (const article of Object.keys(products)) {
    const count = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const mod = allMods[Math.floor(Math.random() * allMods.length)];
      if (mod) {
        await prisma.productCompatibility.upsert({
          where: { productId_modificationId: { productId: products[article].id, modificationId: mod.id } },
          update: {},
          create: { productId: products[article].id, modificationId: mod.id },
        }).catch(() => {});
      }
    }
  }

  const users = [buyer1, buyer2, buyer3, buyer4, buyer5];

  const userAddressIds: Record<number, number[]> = {};

  for (const user of users) {
    const addr1Id = user.id * 10 + 1;
    await prisma.userAddress.upsert({
      where: { id: addr1Id },
      update: {},
      create: {
        id: addr1Id,
        userId: user.id,
        city: 'Москва',
        street: 'ул. Примерная',
        house: String(Math.floor(Math.random() * 200) + 1),
        apartment: String(Math.floor(Math.random() * 200) + 1),
        postalCode: String(100000 + Math.floor(Math.random() * 90000)),
        isDefault: true,
      },
    });
    userAddressIds[user.id] = [addr1Id];

    const addr2Id = user.id * 10 + 2;
    await prisma.userAddress.upsert({
      where: { id: addr2Id },
      update: {},
      create: {
        id: addr2Id,
        userId: user.id,
        city: 'Санкт-Петербург',
        street: 'Невский проспект',
        house: String(Math.floor(Math.random() * 100) + 1),
        apartment: String(Math.floor(Math.random() * 100) + 1),
        postalCode: String(190000 + Math.floor(Math.random() * 9000)),
        isDefault: false,
      },
    });
    userAddressIds[user.id].push(addr2Id);
  }

  const orderStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
  const paymentStatuses = ['unpaid', 'paid', 'refunded'];

  for (let i = 0; i < 25; i++) {
    const user = users[Math.floor(Math.random() * users.length)];
    const addresses = userAddressIds[user.id] || [user.id * 10 + 1];
    const addressId = addresses[Math.floor(Math.random() * addresses.length)];
    const itemsCount = 1 + Math.floor(Math.random() * 4);
    const orderItems: Array<{ article: string; quantity: number; priceAtTime: number }> = [];
    let totalAmount = 0;

    for (let j = 0; j < itemsCount; j++) {
      const prod = productDefs[Math.floor(Math.random() * productDefs.length)];
      const quantity = 1 + Math.floor(Math.random() * 3);
      const priceAtTime = prod.price;
      totalAmount += priceAtTime * quantity;
      orderItems.push({ article: prod.article, quantity, priceAtTime });
    }

    const statusIdx = Math.floor(Math.random() * orderStatuses.length);
    const order = await prisma.order.create({
      data: {
        userId: user.id,
        addressId,
        status: orderStatuses[statusIdx],
        totalAmount,
        paymentStatus: paymentStatuses[Math.floor(Math.random() * paymentStatuses.length)],
        orderDate: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000),
      },
    });

    await prisma.orderStatusHistory.create({
      data: {
        orderId: order.id,
        oldStatus: null,
        newStatus: 'pending',
        changedAt: order.orderDate,
      },
    });

    if (statusIdx > 0) {
      await prisma.orderStatusHistory.create({
        data: {
          orderId: order.id,
          oldStatus: 'pending',
          newStatus: orderStatuses[statusIdx],
          changedAt: new Date(order.orderDate.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000),
        },
      });
    }

    for (const item of orderItems) {
      if (products[item.article]) {
        await prisma.orderItem.create({
          data: {
            orderId: order.id,
            productId: products[item.article].id,
            quantity: item.quantity,
            priceAtTime: item.priceAtTime,
          },
        });
      }
    }
  }

  const commentsByRating: Record<number, string[]> = {
    5: [
      'Отличное качество! Установил сам, всё подошло идеально. Рекомендую!',
      'Превосходная деталь, работает без нареканий уже полгода.',
      'Оригинал как и было заявлено. Цена ниже чем в официальном сервисе.',
      'Заказал, пришло быстро. Упаковка отличная.',
      'Механик сказал — качество оригинальное. Очень доволен.',
      'Замена прошла гладко. Деталь работает отлично.',
    ],
    4: [
      'Хорошая деталь, немного плуталился с установкой.',
      'Качество отличное, но цену бы чуть ниже.',
      'Всё подошло, работает. Небольшой люфт при установке, но это мелочь.',
      'Неплохо для своей цены. Стандартное качество.',
      'Сойдёт для замены. Упаковка целая.',
    ],
    3: [
      'Среднее качество. Видно что китайская сборка, но работает.',
      'За эти деньги сойдёт. Не идеал, но и не плохо.',
      'Пришлось подгонять при установке. Ожидал лучшего.',
      'Нормальная деталь. Ничего особенного.',
      'Ожидал большего от этого производителя.',
    ],
    2: [
      'Качество оставляет желать лучшего. Не советую.',
      'После установки через месяц появился люфт.',
      'Не оригинал, хотя продавец уверял обратное.',
      'Разочарован. Деталь сломалась через два месяца.',
    ],
    1: [
      'Полный брак. Деньги на ветер.',
      'Не подошло по креплению. Пришлось возвращать.',
      'Ужасное качество. Не покупайте.',
    ],
  };

  const ratingArticles = Object.keys(products);
  for (let i = 0; i < 50; i++) {
    const user = users[Math.floor(Math.random() * users.length)];
    const article = ratingArticles[Math.floor(Math.random() * ratingArticles.length)];
    const prod = products[article];
    if (!prod) continue;

    const rating = Math.floor(Math.random() * 5) + 1;
    const comments = commentsByRating[rating];
    const comment = comments[Math.floor(Math.random() * comments.length)];

    const review = await prisma.review.create({
      data: {
        productId: prod.id,
        userId: user.id,
        rating,
        comment,
        createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000),
      },
    });

    await prisma.reviewAnalysisTask.create({
      data: {
        reviewId: review.id,
        status: 'completed',
        processedAt: new Date(),
      },
    });

    const sentimentLabel = rating >= 4 ? 'positive' : rating === 3 ? 'neutral' : 'negative';
    const sentimentScore = (rating / 5).toFixed(2);

    await prisma.reviewAiAnalysis.create({
      data: {
        reviewId: review.id,
        sentimentLabel,
        sentimentScore: parseFloat(sentimentScore),
        keywords: ['качество', 'установка', 'цена'],
        summary: comment.substring(0, 100),
        recommendation: rating >= 4 ? 'Рекомендуется' : 'К покупке не рекомендуется',
      },
    });
  }

  const ticketSubjects = [
    'Не пришёл заказ',
    'Повреждён товар при доставке',
    'Неверный артикул',
    'Возврат товара',
    'Вопрос по совместимости',
    'Задержка доставки',
    'Не могу отследить заказ',
    'Необходима консультация',
    'Товар не подошёл',
    'Ошибка в документации',
  ];

  const ticketMessages = [
    'Уже прошло 10 дней, а заказ так и не пришёл. Когда ожидать?',
    'При получении обнаружил, что упаковка повреждена и деталь сломана.',
    'Заказал по артикулу, но прислали не ту деталь. Как быть?',
    'Хочу вернуть товар. Он не подошёл по размеру.',
    'Подскажите, подойдёт ли эта деталь на Toyota Camry 2020 года?',
    'Заказ должен был прийти 5 дней назад, но никакой информации нет.',
    'Отслеживание показывает "в пути", но уже месяц прошёл.',
    'Какие способы оплаты доступны? Можно ли оплатить при получении?',
    'Товар не подошёл по креплению. Можно обменять или вернуть?',
    'В инструкции указаны неверные размеры. Прошу исправить.',
  ];

  for (let i = 0; i < 15; i++) {
    const user = users[Math.floor(Math.random() * users.length)];
    const subjIdx = Math.floor(Math.random() * ticketSubjects.length);

    await prisma.supportTicket.create({
      data: {
        userId: user.id,
        subject: ticketSubjects[subjIdx],
        message: ticketMessages[subjIdx],
        status: i < 8 ? 'open' : i < 12 ? 'in_progress' : 'closed',
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        closedAt: i >= 12 ? new Date(Date.now() - Math.random() * 10 * 24 * 60 * 60 * 1000) : null,
      },
    });
  }

  for (const user of users) {
    const wishlistCount = 2 + Math.floor(Math.random() * 4);
    const shuffled = [...productDefs].sort(() => Math.random() - 0.5).slice(0, wishlistCount);
    for (const p of shuffled) {
      if (products[p.article]) {
        await prisma.wishlistItem.upsert({
          where: { userId_productId: { userId: user.id, productId: products[p.article].id } },
          update: {},
          create: { userId: user.id, productId: products[p.article].id },
        });
      }
    }

    const cartCount = 1 + Math.floor(Math.random() * 3);
    const cartItems = [...productDefs].sort(() => Math.random() - 0.5).slice(0, cartCount);
    for (const p of cartItems) {
      if (products[p.article]) {
        await prisma.cartItem.upsert({
          where: { userId_productId: { userId: user.id, productId: products[p.article].id } },
          update: {},
          create: { userId: user.id, productId: products[p.article].id, quantity: 1 + Math.floor(Math.random() * 2) },
        });
      }
    }
  }

  const supplier1 = await prisma.supplier.upsert({
    where: { name: 'AutoParts Supplier' },
    update: {},
    create: { name: 'AutoParts Supplier', apiUrl: 'https://api.autoparts-supplier.com', contactInfo: 'orders@autoparts-supplier.com' },
  });

  const supplier2 = await prisma.supplier.upsert({
    where: { name: 'Global Auto Parts' },
    update: {},
    create: { name: 'Global Auto Parts', apiUrl: 'https://api.globalautoparts.com', contactInfo: 'sales@globalautoparts.com' },
  });

  const supplier3 = await prisma.supplier.upsert({
    where: { name: 'PartsExpress' },
    update: {},
    create: { name: 'PartsExpress', apiUrl: 'https://api.partsexpress.net', contactInfo: 'support@partsexpress.net' },
  });

  const suppliers = [supplier1, supplier2, supplier3];
  for (const article of ratingArticles.slice(0, 20)) {
    const prod = products[article];
    if (!prod) continue;
    const supplier = suppliers[Math.floor(Math.random() * suppliers.length)];
    await prisma.supplierProduct.upsert({
      where: { id: prod.id * 100 + supplier.id },
      update: {},
      create: {
        id: prod.id * 100 + supplier.id,
        supplierId: supplier.id,
        productId: prod.id,
        externalProductId: `EXT-${prod.articleNumber}`,
        price: prod.price * (0.7 + Math.random() * 0.3),
        stockQuantity: 50 + Math.floor(Math.random() * 200),
        lastSyncDate: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      },
    });
  }

  for (const user of users) {
    const actCount = 5 + Math.floor(Math.random() * 10);
    for (let i = 0; i < actCount; i++) {
      const actionTypes = ['login', 'view_product', 'add_to_cart', 'place_order', 'update_profile'];
      const actionType = actionTypes[Math.floor(Math.random() * actionTypes.length)];
      await prisma.userActivity.create({
        data: {
          userId: user.id,
          actionType,
          entityType: actionType === 'view_product' || actionType === 'add_to_cart' ? 'product' : null,
          entityId: actionType === 'view_product' || actionType === 'add_to_cart' ? (products[ratingArticles[Math.floor(Math.random() * ratingArticles.length)]]?.id || null) : null,
          actionData: JSON.stringify({ ip: '192.168.1.' + Math.floor(Math.random() * 255), userAgent: 'Mozilla/5.0' }),
          createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        },
      });
    }
  }

  await prisma.aiConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      provider: 'ollama',
      model: 'qwen3.5:9b',
      apiUrl: 'http://host.docker.internal:11434',
      updatedBy: 1,
    },
  });

  console.log('Seed data created successfully!');
  console.log(`- Users: 1 admin + 5 buyers + 1 operator`);
  console.log(`- Car brands: 15`);
  console.log(`- Car models: ${Object.keys({ camry:1, corolla:1, landCruiser:1, x5:1, x3:1, golf:1, passat:1, polo:1, vesta:1, granta:1, kalina:1, solaris:1, Tucson:1, santaFe:1, w211:1, w164:1, a4:1, a6:1, rio:1, ceed:1, sportage:1, qashqai:1, xTrail:1, outlander:1, lancer:1, civic:1, crv:1, duster:1, logan:1, octavia:1, fabia:1, focus:1, mondeo:1, astra:1, corsa:1 }).length}`);
  console.log(`- Car modifications: ${modDefs.length}`);
  console.log(`- Categories: 12`);
  console.log(`- Manufacturers: 24`);
  console.log(`- Products: ${productDefs.length}`);
  console.log(`- AI summaries: all products`);
  console.log(`- Compatibilities: many-to-many`);
  console.log(`- Users addresses: ${users.length * 2} addresses`);
  console.log(`- Orders: 25 orders`);
  console.log(`- Reviews: 50 reviews with AI analysis`);
  console.log(`- Support tickets: 15 tickets`);
  console.log(`- Wishlist items: per user (2-6 items)`);
  console.log(`- Cart items: per user (1-4 items)`);
  console.log(`- Suppliers: 3`);
  console.log(`- Supplier products: 20 entries`);
  console.log(`- User activity: per user (5-15 events)`);
  console.log(`- AI config: 1 entry`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
