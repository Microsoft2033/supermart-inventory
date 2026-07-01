import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type {
  Product, Category, Supplier, Customer, Sale, SaleItem,
  Purchase, StockMovement, User, StoreSettings, PageType,
  PermissionKey, AllRolePermissions
} from '../types';


const genBarcode = () => {
  const prefix = '890';
  const digits = Array.from({ length: 10 }, () => Math.floor(Math.random() * 10)).join('');
  return prefix + digits;
};

const genSKU = (cat: string) => {
  const prefix = cat.substring(0, 3).toUpperCase();
  return `${prefix}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
};

const genReceiptNo = () => `RCP-${Date.now().toString(36).toUpperCase()}`;
const genRef = () => `PO-${Date.now().toString(36).toUpperCase()}`;


const seedCategories: Category[] = [
  { id: 'cat-1', name: 'Beverages', description: 'Drinks and beverages' },
  { id: 'cat-2', name: 'Dairy', description: 'Milk, cheese, yogurt' },
  { id: 'cat-3', name: 'Snacks', description: 'Chips, cookies, crackers' },
  { id: 'cat-4', name: 'Household', description: 'Cleaning and household items' },
  { id: 'cat-5', name: 'Grains & Cereals', description: 'Rice, pasta, cereals' },
  { id: 'cat-6', name: 'Canned Goods', description: 'Canned foods and preserves' },
  { id: 'cat-7', name: 'Personal Care', description: 'Soap, toothpaste, shampoo' },
  { id: 'cat-8', name: 'Frozen Foods', description: 'Frozen meals and ice cream' },
];

const d = '2025-01-15';
const P = (id:number,name:string,sku:string,bc:string,cat:string,brand:string,cp:number,sp:number,qty:number,rl:number,unit:string,desc:string):Product=>({id:`prod-${id}`,name,sku,barcode:bc,category:cat,brand,costPrice:cp,sellingPrice:sp,quantity:qty,reorderLevel:rl,unit,description:desc,createdAt:d,updatedAt:d});
const seedProducts: Product[] = [
  
  P(1,'Coca-Cola 500ml','BEV-CC500','8901000000001','Beverages','Coca-Cola',120,200,150,30,'pcs','Coca-Cola soft drink 500ml'),
  P(2,'Pepsi 500ml','BEV-PP500','8901000000002','Beverages','Pepsi',120,200,200,40,'pcs','Pepsi cola 500ml'),
  P(3,'Fanta Orange 500ml','BEV-FO500','8901000000003','Beverages','Coca-Cola',120,200,180,30,'pcs','Fanta orange 500ml'),
  P(4,'Sprite 500ml','BEV-SP500','8901000000004','Beverages','Coca-Cola',120,200,160,30,'pcs','Sprite lemon-lime 500ml'),
  P(5,'Maltina 330ml','BEV-MA330','8901000000005','Beverages','Nigerian Breweries',150,250,100,25,'pcs','Maltina malt drink 330ml'),
  P(6,'Amstel Malta 330ml','BEV-AM330','8901000000006','Beverages','Nigerian Breweries',160,280,90,20,'pcs','Amstel Malta malt drink 330ml'),
  P(7,'Hollandia Yoghurt 500ml','BEV-HY500','8901000000007','Beverages','CHI Ltd',300,500,75,20,'pcs','Hollandia yoghurt drink 500ml'),
  P(8,'5 Alive Juice 1L','BEV-5A1L','8901000000008','Beverages','CHI Ltd',500,800,60,15,'pcs','5 Alive fruit juice 1 litre'),
  P(9,'Eva Water 1.5L','BEV-EW15','8901000000009','Beverages','NBL',80,150,250,50,'pcs','Eva premium table water 1.5L'),
  P(10,'Lucozade Boost 500ml','BEV-LB500','8901000000010','Beverages','Suntory',250,400,85,20,'pcs','Lucozade boost energy drink 500ml'),
  P(11,'Ribena 1L','BEV-RB1L','8901000000011','Beverages','Suntory',800,1200,40,10,'pcs','Ribena blackcurrant juice 1L'),
  P(12,'Fearless Energy Drink 500ml','BEV-FE500','8901000000012','Beverages','Rite Foods',150,250,120,30,'pcs','Fearless energy drink 500ml'),
  P(13,'Bigi Cola 600ml','BEV-BC600','8901000000013','Beverages','Rite Foods',100,170,200,40,'pcs','Bigi cola soft drink 600ml'),
  P(14,'Milo Beverage 500g','BEV-MI500','8901000000014','Beverages','Nestlé',1800,2600,55,15,'pcs','Milo chocolate malt drink 500g tin'),
  P(15,'Nescafé Classic 200g','BEV-NC200','8901000000015','Beverages','Nestlé',2000,3000,40,10,'pcs','Nescafé classic instant coffee 200g'),

  
  P(16,'Peak Milk 400g','DAI-PM400','8901000000016','Dairy','Peak',950,1400,80,20,'pcs','Peak powdered milk 400g'),
  P(17,'Peak Milk Sachet 15g','DAI-PM15','8901000000017','Dairy','Peak',50,80,500,100,'pcs','Peak powdered milk sachet 15g'),
  P(18,'Three Crowns Milk 400g','DAI-TC400','8901000000018','Dairy','FrieslandCampina',900,1300,70,15,'pcs','Three Crowns evaporated milk 400g'),
  P(19,'Dano Milk 400g','DAI-DN400','8901000000019','Dairy','Arla',880,1250,60,15,'pcs','Dano full cream milk powder 400g'),
  P(20,'Loya Milk 400g','DAI-LY400','8901000000020','Dairy','Promasidor',800,1200,65,15,'pcs','Loya instant full cream milk 400g'),
  P(21,'Cowbell Milk Sachet 26g','DAI-CB26','8901000000021','Dairy','Promasidor',70,120,400,80,'pcs','Cowbell milk sachet 26g'),
  P(22,'Hollandia Evap Milk 160g','DAI-HE160','8901000000022','Dairy','CHI Ltd',200,350,100,25,'pcs','Hollandia evaporated milk 160g'),
  P(23,'Blue Band Margarine 450g','DAI-BB450','8901000000023','Dairy','Upfield',700,1050,55,15,'pcs','Blue Band original margarine 450g'),

  
  P(24,'Indomie Noodles 70g','SNK-IN70','8901000000024','Snacks','Indomie',100,180,300,50,'pcs','Indomie instant noodles chicken 70g'),
  P(25,'Indomie Noodles Onion Chicken 70g','SNK-INOC','8901000000025','Snacks','Indomie',100,180,250,50,'pcs','Indomie onion chicken flavour 70g'),
  P(26,'Minimie Chinchin 50g','SNK-MC50','8901000000026','Snacks','UAC Foods',80,150,180,40,'pcs','Minimie chinchin snack 50g'),
  P(27,'Gala Sausage Roll','SNK-GSR1','8901000000027','Snacks','UAC Foods',150,250,200,40,'pcs','Gala sausage roll original'),
  P(28,'Digestive Biscuit 200g','SNK-DB200','8901000000028','Snacks','Beloxxi',200,350,120,25,'pcs','Beloxxi digestive biscuit 200g'),
  P(29,'Cabin Biscuit 65g','SNK-CB65','8901000000029','Snacks','Beloxxi',50,100,300,60,'pcs','Cabin biscuit 65g'),
  P(30,'Pringles Original 40g','SNK-PR40','8901000000030','Snacks','Kelloggs',400,650,60,15,'pcs','Pringles original potato crisps 40g'),
  P(31,'Okin Biscuit 50g','SNK-OB50','8901000000031','Snacks','Okin',40,70,350,70,'pcs','Okin cracker biscuit 50g'),
  P(32,'Nasco Cornflakes 350g','SNK-NC350','8901000000032','Snacks','NASCO',500,800,80,20,'pcs','Nasco cornflakes 350g'),
  P(33,'Golden Morn 500g','SNK-GM500','8901000000033','Snacks','Nestlé',900,1400,70,20,'pcs','Golden Morn cereal 500g'),

  
  P(34,'Hypo Bleach 1L','HHD-HB1L','8901000000034','Household','Hypo',300,500,60,15,'pcs','Hypo bleach 1 litre'),
  P(35,'Morning Fresh Dishwash 450ml','HHD-MF450','8901000000035','Household','PZ Cussons',350,550,80,20,'pcs','Morning Fresh dish wash liquid 450ml'),
  P(36,'Harpic Toilet Cleaner 500ml','HHD-HT500','8901000000036','Household','Reckitt',600,950,50,10,'pcs','Harpic power plus toilet cleaner 500ml'),
  P(37,'Ariel Detergent 900g','HHD-AR900','8901000000037','Household','P&G',600,900,90,20,'pcs','Ariel washing powder 900g'),
  P(38,'Omo Detergent 900g','HHD-OM900','8901000000038','Household','Unilever',550,850,100,20,'pcs','Omo multi-active detergent 900g'),
  P(39,'Mama Lemon 500ml','HHD-ML500','8901000000039','Household','Lion Corp',250,400,70,15,'pcs','Mama Lemon dish wash 500ml'),
  P(40,'Sunlight Soap Bar','HHD-SL1','8901000000040','Household','Unilever',150,250,200,40,'pcs','Sunlight laundry bar soap'),
  P(41,'Air Freshener Glade 300ml','HHD-AG300','8901000000041','Household','SC Johnson',500,800,45,10,'pcs','Glade air freshener spray 300ml'),

  
  P(42,'Golden Penny Rice 5kg','GRN-GPR5','8901000000042','Grains & Cereals','Golden Penny',4500,6500,45,10,'bags','Golden Penny long grain rice 5kg'),
  P(43,'Mama Gold Rice 5kg','GRN-MG5','8901000000043','Grains & Cereals','Mama Gold',4200,6000,50,10,'bags','Mama Gold premium parboiled rice 5kg'),
  P(44,'Dangote Sugar 1kg','GRN-DS1K','8901000000044','Grains & Cereals','Dangote',900,1350,65,15,'pcs','Dangote refined sugar 1kg'),
  P(45,'Dangote Spaghetti 500g','GRN-DG500','8901000000045','Grains & Cereals','Dangote',300,500,120,30,'pcs','Dangote spaghetti pasta 500g'),
  P(46,'Golden Penny Spaghetti 500g','GRN-GPS500','8901000000046','Grains & Cereals','Golden Penny',280,480,130,30,'pcs','Golden Penny spaghetti 500g'),
  P(47,'Honeywell Flour 2kg','GRN-HF2K','8901000000047','Grains & Cereals','Honeywell',800,1200,60,15,'bags','Honeywell wheat flour 2kg'),
  P(48,'Quaker Oats 500g','GRN-QO500','8901000000048','Grains & Cereals','PepsiCo',700,1100,55,15,'pcs','Quaker oats 500g'),
  P(49,'Dangote Semovita 1kg','GRN-SM1K','8901000000049','Grains & Cereals','Dangote',500,800,80,20,'pcs','Dangote semolina 1kg'),
  P(50,'Ijebu Garri 1kg','GRN-IG1K','8901000000050','Grains & Cereals','Local',200,350,150,30,'pcs','Ijebu garri white 1kg'),
  P(51,'Poundo Yam 900g','GRN-PY900','8901000000051','Grains & Cereals','NASCO',600,900,70,15,'pcs','Poundo yam flour 900g'),

  
  P(52,'Geisha Sardine 155g','CAN-GS155','8901000000052','Canned Goods','Geisha',600,900,5,20,'pcs','Geisha mackerel sardine 155g'),
  P(53,'Titus Sardine 125g','CAN-TS125','8901000000053','Canned Goods','Titus',700,1050,50,15,'pcs','Titus sardine in vegetable oil 125g'),
  P(54,'Baked Beans Heinz 415g','CAN-BH415','8901000000054','Canned Goods','Heinz',600,950,40,10,'pcs','Heinz baked beans 415g'),
  P(55,'Sweet Corn Del Monte 340g','CAN-DM340','8901000000055','Canned Goods','Del Monte',500,800,45,10,'pcs','Del Monte sweet corn 340g'),
  P(56,'Tomato Paste Gino 400g','CAN-GP400','8901000000056','Canned Goods','Gino',450,700,110,25,'pcs','Gino tomato paste 400g'),
  P(57,'Tomato Paste Sonia 400g','CAN-SP400','8901000000057','Canned Goods','Sonia',400,650,100,25,'pcs','Sonia tomato paste 400g'),
  P(58,'Corned Beef Exeter 340g','CAN-EX340','8901000000058','Canned Goods','Exeter',1200,1800,30,8,'pcs','Exeter corned beef 340g'),
  P(59,'Green Peas Freshly 400g','CAN-FP400','8901000000059','Canned Goods','Freshly',350,550,35,10,'pcs','Freshly green peas 400g'),

  
  P(60,'Dettol Soap 65g','PCA-DS65','8901000000060','Personal Care','Dettol',200,350,120,25,'pcs','Dettol antiseptic soap 65g'),
  P(61,'Closeup Toothpaste 140g','PCA-CT140','8901000000061','Personal Care','Closeup',350,550,90,20,'pcs','Closeup deep action toothpaste 140g'),
  P(62,'Oral-B Toothbrush','PCA-OB1','8901000000062','Personal Care','Oral-B',150,280,150,30,'pcs','Oral-B classic toothbrush medium'),
  P(63,'Nivea Body Lotion 400ml','PCA-NV400','8901000000063','Personal Care','Nivea',1000,1600,60,15,'pcs','Nivea nourishing body lotion 400ml'),
  P(64,'Vaseline Jelly 250ml','PCA-VJ250','8901000000064','Personal Care','Unilever',400,650,80,20,'pcs','Vaseline petroleum jelly 250ml'),
  P(65,'Joy Body Wash 750ml','PCA-JB750','8901000000065','Personal Care','PZ Cussons',600,950,50,12,'pcs','Joy body wash 750ml'),
  P(66,'Sunsilk Shampoo 200ml','PCA-SS200','8901000000066','Personal Care','Unilever',500,800,65,15,'pcs','Sunsilk shampoo smooth & manageable 200ml'),
  P(67,'Always Sanitary Pad (10s)','PCA-AP10','8901000000067','Personal Care','P&G',300,500,100,25,'packs','Always ultra thin sanitary pad 10s'),
  P(68,'Rexona Deodorant 150ml','PCA-RX150','8901000000068','Personal Care','Unilever',700,1100,45,10,'pcs','Rexona deodorant spray 150ml'),
  P(69,'Premier Cool Soap 175g','PCA-PC175','8901000000069','Personal Care','PZ Cussons',250,400,110,25,'pcs','Premier cool mentholated soap 175g'),
  P(70,'Cussons Baby Soap 75g','PCA-CBS75','8901000000070','Personal Care','PZ Cussons',200,350,130,30,'pcs','Cussons baby mild & gentle soap 75g'),
  P(71,'Colgate Toothpaste 75ml','PCA-CG75','8901000000071','Personal Care','Colgate',200,350,140,30,'pcs','Colgate maximum cavity protection 75ml'),

  
  P(72,'Chi Ice Cream Vanilla 500ml','FRZ-CI500','8901000000072','Frozen Foods','CHI Ltd',800,1200,3,10,'pcs','Chi exotic vanilla ice cream 500ml'),
  P(73,'Fan Ice Cup 120ml','FRZ-FI120','8901000000073','Frozen Foods','Fan Milk',100,180,100,30,'pcs','Fan Ice cup ice cream 120ml'),
  P(74,'FanYogo Yoghurt 80ml','FRZ-FY80','8901000000074','Frozen Foods','Fan Milk',80,150,120,30,'pcs','FanYogo frozen yoghurt 80ml'),
  P(75,'Frozen Chicken 1kg','FRZ-FC1K','8901000000075','Frozen Foods','Various',2500,3800,25,8,'pcs','Frozen whole chicken 1kg'),
  P(76,'Orobo Frozen Fish 1kg','FRZ-FF1K','8901000000076','Frozen Foods','Various',2000,3200,20,5,'pcs','Frozen croaker fish 1kg'),

  
  P(77,'Kings Vegetable Oil 1L','GRN-KV1L','8901000000077','Grains & Cereals','Kings',800,1200,70,15,'pcs','Kings vegetable cooking oil 1 litre'),
  P(78,'Devon Kings Oil 1.5L','GRN-DK15','8901000000078','Grains & Cereals','Devon Kings',1100,1700,55,12,'pcs','Devon Kings cooking oil 1.5L'),
  P(79,'Maggi Cube (50 cubes)','SNK-MG50','8901000000079','Snacks','Nestlé',250,400,200,40,'packs','Maggi seasoning cubes pack of 50'),
  P(80,'Knorr Cube (50 cubes)','SNK-KN50','8901000000080','Snacks','Unilever',250,400,180,40,'packs','Knorr chicken seasoning cubes pack of 50'),
  P(81,'Dangote Salt 500g','GRN-DAS500','8901000000081','Grains & Cereals','Dangote',100,180,250,50,'pcs','Dangote refined salt 500g'),
  P(82,'Bama Mayonnaise 500ml','CAN-BM500','8901000000082','Canned Goods','Bama',600,900,55,12,'pcs','Bama mayonnaise 500ml'),
  P(83,'Heinz Ketchup 400g','CAN-HK400','8901000000083','Canned Goods','Heinz',700,1100,40,10,'pcs','Heinz tomato ketchup 400g'),
  P(84,'Power Oil 1L','GRN-PO1L','8901000000084','Grains & Cereals','Power Oil',750,1150,65,15,'pcs','Power oil vegetable cooking oil 1L'),

  
  P(85,'Baygon Insecticide 300ml','HHD-BG300','8901000000085','Household','SC Johnson',600,950,55,12,'pcs','Baygon insect killer spray 300ml'),
  P(86,'Mortein Insecticide 300ml','HHD-MT300','8901000000086','Household','Reckitt',650,1000,50,12,'pcs','Mortein insect killer spray 300ml'),
  P(87,'Candle White (pack of 10)','HHD-CW10','8901000000087','Household','Various',200,350,100,20,'packs','White candle pack of 10'),
  P(88,'Matches Box (10 boxes)','HHD-MB10','8901000000088','Household','Various',50,100,300,50,'packs','Safety matches 10 boxes'),
  P(89,'Toilet Paper (4 rolls)','HHD-TP4','8901000000089','Household','Various',300,500,120,25,'packs','Toilet tissue paper 4 rolls'),

  
  P(90,'Lipton Yellow Label Tea (50 bags)','BEV-LT50','8901000000090','Beverages','Unilever',500,800,60,15,'packs','Lipton yellow label tea bags 50s'),
  P(91,'Peak Chocolate Drink 400g','BEV-PC400','8901000000091','Beverages','Peak',900,1400,50,12,'pcs','Peak chocolate flavoured drink 400g'),
  P(92,'Bournvita 400g','BEV-BV400','8901000000092','Beverages','Cadbury',850,1300,55,15,'pcs','Bournvita chocolate malt drink 400g'),

  
  P(93,'Loya Milk Sachet 14g','DAI-LY14','8901000000093','Dairy','Promasidor',50,80,600,100,'pcs','Loya milk sachet 14g'),
  P(94,'Nunu Milk 500ml','DAI-NN500','8901000000094','Dairy','FrieslandCampina',300,500,80,20,'pcs','Nunu evaporated milk 500ml'),

  
  P(95,'Chivita 100% Juice 1L','SNK-CV1L','8901000000095','Snacks','CHI Ltd',700,1100,45,10,'pcs','Chivita 100% fruit juice 1L'),
  P(96,'Super Yogo Sachet 80ml','SNK-SY80','8901000000096','Snacks','Fan Milk',50,80,200,50,'pcs','Super Yogo yoghurt drink 80ml'),
  P(97,'Nutri Milk 500ml','SNK-NM500','8901000000097','Snacks','CHI Ltd',250,400,70,15,'pcs','Nutri Milk flavoured drink 500ml'),

  
  P(98,'Pampers Diapers Size 3 (28s)','PCA-PD328','8901000000098','Personal Care','P&G',2500,3800,35,8,'packs','Pampers active baby diapers size 3 (28 count)'),
  P(99,'Cussons Baby Powder 400g','PCA-CBP400','8901000000099','Personal Care','PZ Cussons',500,800,60,15,'pcs','Cussons baby powder 400g'),
  P(100,'Cerelac Wheat 400g','SNK-CW400','8901000000100','Snacks','Nestlé',1200,1800,40,10,'pcs','Nestlé Cerelac wheat with milk 400g'),
];

const seedSuppliers: Supplier[] = [
  { id: 'sup-1', name: 'ABC Distributors', email: 'abc@distributors.com', phone: '08012345678', address: '15 Market Road, Lagos', contactPerson: 'John Doe', createdAt: '2025-01-01' },
  { id: 'sup-2', name: 'XYZ Beverages Ltd', email: 'info@xyzbev.com', phone: '08098765432', address: '22 Industrial Ave, Ibadan', contactPerson: 'Jane Smith', createdAt: '2025-01-05' },
  { id: 'sup-3', name: 'Fresh Foods Supply', email: 'sales@freshfoods.com', phone: '08055667788', address: '8 Warehouse Rd, Abuja', contactPerson: 'Mike Johnson', createdAt: '2025-01-10' },
];

const seedCustomers: Customer[] = [
  { id: 'cust-1', name: 'Walk-in Customer', email: '', phone: '', address: '', balance: 0, createdAt: '2025-01-01' },
  { id: 'cust-2', name: 'Mrs. Adebayo', email: 'adebayo@email.com', phone: '08033445566', address: '10 Lekki Phase 1', balance: 0, createdAt: '2025-01-10' },
  { id: 'cust-3', name: 'Mr. Ibrahim', email: 'ibrahim@email.com', phone: '08099887766', address: '5 Wuse Zone 3, Abuja', balance: 2500, createdAt: '2025-01-15' },
];

const today = new Date().toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
const twoDaysAgo = new Date(Date.now() - 172800000).toISOString().split('T')[0];

const seedSales: Sale[] = [
  {
    id: 'sale-1', receiptNo: 'RCP-001', items: [
      { productId: 'prod-1', productName: 'Coca-Cola 500ml', quantity: 5, unitPrice: 200, discount: 0, total: 1000 },
      { productId: 'prod-24', productName: 'Indomie Noodles 70g', quantity: 10, unitPrice: 180, discount: 0, total: 1800 },
    ], subtotal: 2800, tax: 210, discount: 0, total: 3010, paymentMethod: 'cash', customerId: 'cust-1', customerName: 'Walk-in Customer', cashierId: 'user-1', cashierName: 'Admin', createdAt: today
  },
  {
    id: 'sale-2', receiptNo: 'RCP-002', items: [
      { productId: 'prod-42', productName: 'Golden Penny Rice 5kg', quantity: 2, unitPrice: 6500, discount: 0, total: 13000 },
      { productId: 'prod-16', productName: 'Peak Milk 400g', quantity: 3, unitPrice: 1400, discount: 0, total: 4200 },
    ], subtotal: 17200, tax: 1290, discount: 500, total: 17990, paymentMethod: 'card', customerId: 'cust-2', customerName: 'Mrs. Adebayo', cashierId: 'user-1', cashierName: 'Admin', createdAt: today
  },
  {
    id: 'sale-3', receiptNo: 'RCP-003', items: [
      { productId: 'prod-60', productName: 'Dettol Soap 65g', quantity: 2, unitPrice: 350, discount: 0, total: 700 },
      { productId: 'prod-61', productName: 'Closeup Toothpaste 140g', quantity: 1, unitPrice: 550, discount: 0, total: 550 },
      { productId: 'prod-2', productName: 'Pepsi 500ml', quantity: 4, unitPrice: 200, discount: 0, total: 800 },
    ], subtotal: 2050, tax: 153.75, discount: 0, total: 2203.75, paymentMethod: 'cash', customerId: 'cust-1', customerName: 'Walk-in Customer', cashierId: 'user-1', cashierName: 'Admin', createdAt: yesterday
  },
  {
    id: 'sale-4', receiptNo: 'RCP-004', items: [
      { productId: 'prod-34', productName: 'Hypo Bleach 1L', quantity: 3, unitPrice: 500, discount: 0, total: 1500 },
      { productId: 'prod-44', productName: 'Dangote Sugar 1kg', quantity: 2, unitPrice: 1350, discount: 100, total: 2600 },
    ], subtotal: 4100, tax: 307.5, discount: 100, total: 4307.5, paymentMethod: 'transfer', customerId: 'cust-3', customerName: 'Mr. Ibrahim', cashierId: 'user-1', cashierName: 'Admin', createdAt: yesterday
  },
  {
    id: 'sale-5', receiptNo: 'RCP-005', items: [
      { productId: 'prod-3', productName: 'Fanta Orange 500ml', quantity: 6, unitPrice: 200, discount: 0, total: 1200 },
      { productId: 'prod-52', productName: 'Geisha Sardine 155g', quantity: 4, unitPrice: 900, discount: 0, total: 3600 },
    ], subtotal: 4800, tax: 360, discount: 0, total: 5160, paymentMethod: 'cash', customerId: 'cust-1', customerName: 'Walk-in Customer', cashierId: 'user-1', cashierName: 'Admin', createdAt: twoDaysAgo
  },
  {
    id: 'sale-6', receiptNo: 'RCP-006', items: [
      { productId: 'prod-14', productName: 'Milo Beverage 500g', quantity: 1, unitPrice: 2600, discount: 0, total: 2600 },
      { productId: 'prod-33', productName: 'Golden Morn 500g', quantity: 2, unitPrice: 1400, discount: 0, total: 2800 },
      { productId: 'prod-9', productName: 'Eva Water 1.5L', quantity: 6, unitPrice: 150, discount: 0, total: 900 },
      { productId: 'prod-27', productName: 'Gala Sausage Roll', quantity: 4, unitPrice: 250, discount: 0, total: 1000 },
    ], subtotal: 7300, tax: 547.5, discount: 0, total: 7847.5, paymentMethod: 'cash', customerId: 'cust-1', customerName: 'Walk-in Customer', cashierId: 'user-1', cashierName: 'Admin', createdAt: today
  },
  {
    id: 'sale-7', receiptNo: 'RCP-007', items: [
      { productId: 'prod-37', productName: 'Ariel Detergent 900g', quantity: 2, unitPrice: 900, discount: 0, total: 1800 },
      { productId: 'prod-89', productName: 'Toilet Paper (4 rolls)', quantity: 3, unitPrice: 500, discount: 0, total: 1500 },
      { productId: 'prod-63', productName: 'Nivea Body Lotion 400ml', quantity: 1, unitPrice: 1600, discount: 0, total: 1600 },
    ], subtotal: 4900, tax: 367.5, discount: 200, total: 5067.5, paymentMethod: 'card', customerId: 'cust-2', customerName: 'Mrs. Adebayo', cashierId: 'user-1', cashierName: 'Admin', createdAt: yesterday
  },
  {
    id: 'sale-8', receiptNo: 'RCP-008', items: [
      { productId: 'prod-56', productName: 'Tomato Paste Gino 400g', quantity: 5, unitPrice: 700, discount: 0, total: 3500 },
      { productId: 'prod-77', productName: 'Kings Vegetable Oil 1L', quantity: 2, unitPrice: 1200, discount: 0, total: 2400 },
      { productId: 'prod-81', productName: 'Dangote Salt 500g', quantity: 3, unitPrice: 180, discount: 0, total: 540 },
      { productId: 'prod-79', productName: 'Maggi Cube (50 cubes)', quantity: 2, unitPrice: 400, discount: 0, total: 800 },
    ], subtotal: 7240, tax: 543, discount: 0, total: 7783, paymentMethod: 'transfer', customerId: 'cust-3', customerName: 'Mr. Ibrahim', cashierId: 'user-1', cashierName: 'Admin', createdAt: twoDaysAgo
  },
];

const seedPurchases: Purchase[] = [
  {
    id: 'pur-1', supplierId: 'sup-2', supplierName: 'XYZ Beverages Ltd', reference: 'PO-001',
    items: [
      { productId: 'prod-1', productName: 'Coca-Cola 500ml', quantity: 100, unitCost: 120, total: 12000 },
      { productId: 'prod-2', productName: 'Pepsi 500ml', quantity: 100, unitCost: 120, total: 12000 },
      { productId: 'prod-5', productName: 'Maltina 330ml', quantity: 50, unitCost: 150, total: 7500 },
    ], totalAmount: 31500, status: 'received', notes: 'Monthly beverage restock', createdAt: twoDaysAgo
  },
  {
    id: 'pur-2', supplierId: 'sup-1', supplierName: 'ABC Distributors', reference: 'PO-002',
    items: [
      { productId: 'prod-42', productName: 'Golden Penny Rice 5kg', quantity: 30, unitCost: 4500, total: 135000 },
      { productId: 'prod-44', productName: 'Dangote Sugar 1kg', quantity: 50, unitCost: 900, total: 45000 },
    ], totalAmount: 180000, status: 'received', notes: 'Grain stock replenishment', createdAt: yesterday
  },
  {
    id: 'pur-3', supplierId: 'sup-3', supplierName: 'Fresh Foods Supply', reference: 'PO-003',
    items: [
      { productId: 'prod-56', productName: 'Tomato Paste Gino 400g', quantity: 100, unitCost: 450, total: 45000 },
      { productId: 'prod-24', productName: 'Indomie Noodles 70g', quantity: 200, unitCost: 100, total: 20000 },
      { productId: 'prod-27', productName: 'Gala Sausage Roll', quantity: 100, unitCost: 150, total: 15000 },
    ], totalAmount: 80000, status: 'received', notes: 'Weekly FMCG restock', createdAt: today
  },
];

const seedUsers: User[] = [
  { id: 'user-1', name: 'Admin', email: 'admin@supermart.com', role: 'admin', isActive: true, createdAt: '2025-01-01' },
  { id: 'user-2', name: 'Sarah Manager', email: 'sarah@supermart.com', role: 'manager', isActive: true, createdAt: '2025-01-05' },
  { id: 'user-3', name: 'Ahmed Cashier', email: 'ahmed@supermart.com', role: 'cashier', isActive: true, createdAt: '2025-01-10' },
];

const seedMovements: StockMovement[] = [
  { id: 'mov-1', productId: 'prod-1', productName: 'Coca-Cola 500ml', type: 'in', quantity: 100, previousQty: 50, newQty: 150, reason: 'Purchase PO-001', createdAt: twoDaysAgo },
  { id: 'mov-2', productId: 'prod-2', productName: 'Pepsi 500ml', type: 'in', quantity: 100, previousQty: 100, newQty: 200, reason: 'Purchase PO-001', createdAt: twoDaysAgo },
  { id: 'mov-3', productId: 'prod-1', productName: 'Coca-Cola 500ml', type: 'out', quantity: 5, previousQty: 155, newQty: 150, reason: 'Sale RCP-001', createdAt: today },
  { id: 'mov-4', productId: 'prod-42', productName: 'Golden Penny Rice 5kg', type: 'in', quantity: 30, previousQty: 15, newQty: 45, reason: 'Purchase PO-002', createdAt: yesterday },
  { id: 'mov-5', productId: 'prod-52', productName: 'Geisha Sardine 155g', type: 'out', quantity: 4, previousQty: 9, newQty: 5, reason: 'Sale RCP-005', createdAt: twoDaysAgo },
  { id: 'mov-6', productId: 'prod-56', productName: 'Tomato Paste Gino 400g', type: 'in', quantity: 100, previousQty: 10, newQty: 110, reason: 'Purchase PO-003', createdAt: today },
  { id: 'mov-7', productId: 'prod-24', productName: 'Indomie Noodles 70g', type: 'in', quantity: 200, previousQty: 100, newQty: 300, reason: 'Purchase PO-003', createdAt: today },
];

const defaultPermissions: AllRolePermissions = {
  admin: {
    dashboard: true,
    pos: true,
    view_products: true,
    add_edit_products: true,
    delete_products: true,
    inventory: true,
    view_sales: true,
    purchases: true,
    suppliers: true,
    customers: true,
    reports: true,
    manage_users: true,
    settings: true,
  },
  manager: {
    dashboard: true,
    pos: true,
    view_products: true,
    add_edit_products: true,
    delete_products: false,
    inventory: true,
    view_sales: true,
    purchases: true,
    suppliers: true,
    customers: true,
    reports: true,
    manage_users: false,
    settings: false,
  },
  cashier: {
    dashboard: true,
    pos: true,
    view_products: true,
    add_edit_products: false,
    delete_products: false,
    inventory: false,
    view_sales: false,
    purchases: false,
    suppliers: false,
    customers: false,
    reports: false,
    manage_users: false,
    settings: false,
  },
};

interface AppState {
  
  currentPage: PageType;
  setCurrentPage: (page: PageType) => void;
  sidebarOpen: boolean;
  toggleSidebar: () => void;

  
  currentUser: User;
  isLoggedIn: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;
  setCurrentUser: (user: User) => void;
  setIsLoggedIn: (value: boolean) => void;

  
  rolePermissions: AllRolePermissions;
  setRolePermission: (role: 'admin' | 'manager' | 'cashier', key: PermissionKey, value: boolean) => void;
  hasPermission: (key: PermissionKey) => boolean;

  
  products: Product[];
  addProduct: (p: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { barcode?: string; sku?: string }) => void;
  updateProduct: (id: string, p: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  
  categories: Category[];
  addCategory: (c: Omit<Category, 'id'>) => void;
  deleteCategory: (id: string) => void;

 
  suppliers: Supplier[];
  addSupplier: (s: Omit<Supplier, 'id' | 'createdAt'>) => void;
  updateSupplier: (id: string, s: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;

  
  customers: Customer[];
  addCustomer: (c: Omit<Customer, 'id' | 'createdAt'>) => void;
  updateCustomer: (id: string, c: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;

  
  sales: Sale[];
  addSale: (s: Omit<Sale, 'id' | 'receiptNo' | 'createdAt'>) => void;

  
  purchases: Purchase[];
  addPurchase: (p: Omit<Purchase, 'id' | 'reference' | 'createdAt'>) => void;
  updatePurchaseStatus: (id: string, status: Purchase['status']) => void;

 
  stockMovements: StockMovement[];
  addStockMovement: (m: Omit<StockMovement, 'id' | 'createdAt'>) => void;

  
  users: User[];
  addUser: (u: Omit<User, 'id' | 'createdAt'>) => void;
  updateUser: (id: string, u: Partial<User>) => void;
  deleteUser: (id: string) => void;

  
  settings: StoreSettings;
  updateSettings: (s: Partial<StoreSettings>) => void;

  
  cart: SaleItem[];
  addToCart: (product: Product, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartItemQty: (productId: string, qty: number) => void;
  updateCartItemDiscount: (productId: string, discount: number) => void;
  clearCart: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  currentPage: 'dashboard',
  setCurrentPage: (page) => set({ currentPage: page }),
  sidebarOpen: true,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  currentUser: seedUsers[0],
  isLoggedIn: true,
  login: (email: string, _password: string) => {
    const user = get().users.find(u => u.email === email && u.isActive);
    if (user) {
      set({ currentUser: user, isLoggedIn: true });
      return true;
    }
    return false;
  },
  logout: () => set({ isLoggedIn: false }),
  setCurrentUser: (user) => set({ currentUser: user, isLoggedIn: true }),
  setIsLoggedIn: (value) => set({ isLoggedIn: value }),

  rolePermissions: defaultPermissions,
  setRolePermission: (role, key, value) => set((s) => ({
    rolePermissions: {
      ...s.rolePermissions,
      [role]: {
        ...s.rolePermissions[role],
        [key]: value,
      },
    },
  })),
  hasPermission: (key) => {
    const state = get();
    return state.rolePermissions[state.currentUser.role]?.[key] ?? false;
  },

  products: seedProducts,
  addProduct: (p) => set((s) => ({
    products: [...s.products, {
      ...p,
      id: uuidv4(),
      barcode: p.barcode || genBarcode(),
      sku: p.sku || genSKU(p.category),
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    }]
  })),
  updateProduct: (id, p) => set((s) => ({
    products: s.products.map(prod => prod.id === id ? { ...prod, ...p, updatedAt: new Date().toISOString().split('T')[0] } : prod)
  })),
  deleteProduct: (id) => set((s) => ({
    products: s.products.filter(p => p.id !== id)
  })),

  categories: seedCategories,
  addCategory: (c) => set((s) => ({
    categories: [...s.categories, { ...c, id: uuidv4() }]
  })),
  deleteCategory: (id) => set((s) => ({
    categories: s.categories.filter(c => c.id !== id)
  })),

  suppliers: seedSuppliers,
  addSupplier: (s) => set((st) => ({
    suppliers: [...st.suppliers, { ...s, id: uuidv4(), createdAt: new Date().toISOString().split('T')[0] }]
  })),
  updateSupplier: (id, s) => set((st) => ({
    suppliers: st.suppliers.map(sup => sup.id === id ? { ...sup, ...s } : sup)
  })),
  deleteSupplier: (id) => set((s) => ({
    suppliers: s.suppliers.filter(sup => sup.id !== id)
  })),

  customers: seedCustomers,
  addCustomer: (c) => set((s) => ({
    customers: [...s.customers, { ...c, id: uuidv4(), createdAt: new Date().toISOString().split('T')[0] }]
  })),
  updateCustomer: (id, c) => set((s) => ({
    customers: s.customers.map(cust => cust.id === id ? { ...cust, ...c } : cust)
  })),
  deleteCustomer: (id) => set((s) => ({
    customers: s.customers.filter(c => c.id !== id)
  })),

  sales: seedSales,
  addSale: (s) => {
    const sale: Sale = {
      ...s,
      id: uuidv4(),
      receiptNo: genReceiptNo(),
      createdAt: new Date().toISOString().split('T')[0],
    };
    
    const products = get().products.map(p => {
      const item = sale.items.find(i => i.productId === p.id);
      if (item) {
        return { ...p, quantity: Math.max(0, p.quantity - item.quantity) };
      }
      return p;
    });
    
    const movements: StockMovement[] = sale.items.map(item => ({
      id: uuidv4(),
      productId: item.productId,
      productName: item.productName,
      type: 'out' as const,
      quantity: item.quantity,
      previousQty: get().products.find(p => p.id === item.productId)?.quantity || 0,
      newQty: Math.max(0, (get().products.find(p => p.id === item.productId)?.quantity || 0) - item.quantity),
      reason: `Sale ${sale.receiptNo}`,
      createdAt: new Date().toISOString().split('T')[0],
    }));
    set((state) => ({
      sales: [...state.sales, sale],
      products,
      stockMovements: [...state.stockMovements, ...movements],
    }));
  },

  purchases: seedPurchases,
  addPurchase: (p) => {
    const purchase: Purchase = {
      ...p,
      id: uuidv4(),
      reference: genRef(),
      createdAt: new Date().toISOString().split('T')[0],
    };
    if (purchase.status === 'received') {
      const products = get().products.map(prod => {
        const item = purchase.items.find(i => i.productId === prod.id);
        if (item) {
          return { ...prod, quantity: prod.quantity + item.quantity };
        }
        return prod;
      });
      const movements: StockMovement[] = purchase.items.map(item => ({
        id: uuidv4(),
        productId: item.productId,
        productName: item.productName,
        type: 'in' as const,
        quantity: item.quantity,
        previousQty: get().products.find(pr => pr.id === item.productId)?.quantity || 0,
        newQty: (get().products.find(pr => pr.id === item.productId)?.quantity || 0) + item.quantity,
        reason: `Purchase ${purchase.reference}`,
        createdAt: new Date().toISOString().split('T')[0],
      }));
      set((state) => ({
        purchases: [...state.purchases, purchase],
        products,
        stockMovements: [...state.stockMovements, ...movements],
      }));
    } else {
      set((state) => ({
        purchases: [...state.purchases, purchase],
      }));
    }
  },
  updatePurchaseStatus: (id, status) => set((s) => ({
    purchases: s.purchases.map(p => p.id === id ? { ...p, status } : p)
  })),

  stockMovements: seedMovements,
  addStockMovement: (m) => {
    const movement: StockMovement = {
      ...m,
      id: uuidv4(),
      createdAt: new Date().toISOString().split('T')[0],
    };
    const products = get().products.map(p => {
      if (p.id === movement.productId) {
        return { ...p, quantity: movement.newQty };
      }
      return p;
    });
    set((state) => ({
      stockMovements: [...state.stockMovements, movement],
      products,
    }));
  },

  users: seedUsers,
  addUser: (u) => set((s) => ({
    users: [...s.users, { ...u, id: uuidv4(), createdAt: new Date().toISOString().split('T')[0] }]
  })),
  updateUser: (id, u) => set((s) => ({
    users: s.users.map(user => user.id === id ? { ...user, ...u } : user)
  })),
  deleteUser: (id) => set((s) => ({
    users: s.users.filter(u => u.id !== id)
  })),

  settings: {
    storeName: 'SuperMart',
    storeAddress: '25 Commerce Avenue, Lagos, Nigeria',
    storePhone: '+234 801 234 5678',
    storeEmail: 'info@supermart.com',
    taxRate: 7.5,
    currency: 'NGN',
    currencySymbol: '₦',
    receiptFooter: 'Thank you for shopping with us!',
  },
  updateSettings: (s) => set((st) => ({
    settings: { ...st.settings, ...s }
  })),

  cart: [],
  addToCart: (product, qty = 1) => set((s) => {
    const existing = s.cart.find(i => i.productId === product.id);
    if (existing) {
      return {
        cart: s.cart.map(i =>
          i.productId === product.id
            ? { ...i, quantity: i.quantity + qty, total: (i.quantity + qty) * i.unitPrice - i.discount }
            : i
        )
      };
    }
    return {
      cart: [...s.cart, {
        productId: product.id,
        productName: product.name,
        quantity: qty,
        unitPrice: product.sellingPrice,
        discount: 0,
        total: qty * product.sellingPrice,
      }]
    };
  }),
  removeFromCart: (productId) => set((s) => ({
    cart: s.cart.filter(i => i.productId !== productId)
  })),
  updateCartItemQty: (productId, qty) => set((s) => ({
    cart: s.cart.map(i =>
      i.productId === productId
        ? { ...i, quantity: qty, total: qty * i.unitPrice - i.discount }
        : i
    )
  })),
  updateCartItemDiscount: (productId, discount) => set((s) => ({
    cart: s.cart.map(i =>
      i.productId === productId
        ? { ...i, discount, total: i.quantity * i.unitPrice - discount }
        : i
    )
  })),
  clearCart: () => set({ cart: [] }),
}));
