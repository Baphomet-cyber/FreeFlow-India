import {
  FASTagRecord,
  VehicleRecord,
  TollRate,
  TransactionRecord,
  ExceptionRecord,
  TestCase,
  SystemUser
} from '../types';

export const INITIAL_USERS: SystemUser[] = [
  {
    id: 'USR-ADMIN-01',
    username: 'admin',
    name: 'Dr. Rajesh Sharma (NHAI Chief Tech Officer)',
    role: 'ADMIN',
    badgeId: 'NHAI-TECH-789',
    lastLogin: 'Today, 10:45 AM'
  },
  {
    id: 'USR-OPR-02',
    username: 'operator',
    name: 'Sunil Verma (Lane Operations Supervisor)',
    role: 'OPERATOR',
    badgeId: 'PLAZA-OPR-441',
    lastLogin: 'Today, 11:15 AM'
  }
];

export const INITIAL_TOLL_RATES: TollRate[] = [
  {
    id: 'RATE-CAR',
    category: 'CAR_JEEP_VAN',
    categoryName: 'Car / Jeep / Van',
    standardRate: 100,
    returnTripRate: 150,
    monthlyPassRate: 3300,
    commercialMultiplier: 1.0,
    isExempt: false
  },
  {
    id: 'RATE-LCV',
    category: 'LCV',
    categoryName: 'Light Commercial Vehicle (LCV/Mini-Bus)',
    standardRate: 160,
    returnTripRate: 240,
    monthlyPassRate: 5330,
    commercialMultiplier: 1.0,
    isExempt: false
  },
  {
    id: 'RATE-BUS',
    category: 'BUS',
    categoryName: 'Bus / Heavy Passenger Vehicle',
    standardRate: 330,
    returnTripRate: 495,
    monthlyPassRate: 11000,
    commercialMultiplier: 1.0,
    isExempt: false
  },
  {
    id: 'RATE-TRUCK-3AXLE',
    category: 'TRUCK_3_AXLE',
    categoryName: '3-Axle Commercial Vehicle',
    standardRate: 360,
    returnTripRate: 540,
    monthlyPassRate: 12000,
    commercialMultiplier: 1.1,
    isExempt: false
  },
  {
    id: 'RATE-TRUCK-MULTI',
    category: 'TRUCK_MULTI_AXLE',
    categoryName: '4 to 6 Axle Heavy Truck (MAV)',
    standardRate: 520,
    returnTripRate: 780,
    monthlyPassRate: 17330,
    commercialMultiplier: 1.2,
    isExempt: false
  },
  {
    id: 'RATE-HEAVY',
    category: 'HEAVY_MACHINERY',
    categoryName: 'Oversized / Earth Moving Equipment',
    standardRate: 815,
    returnTripRate: 1220,
    monthlyPassRate: 27165,
    commercialMultiplier: 1.3,
    isExempt: false
  },
  {
    id: 'RATE-MOTO',
    category: 'MOTORCYCLE',
    categoryName: 'Two Wheeler / Motorcycle',
    standardRate: 50,
    returnTripRate: 75,
    monthlyPassRate: 1500,
    commercialMultiplier: 1.0,
    isExempt: true // Typically exempt on Indian National Highways
  }
];

export const INITIAL_VEHICLES: VehicleRecord[] = [
  {
    vehicleNumber: 'PB10AB1234',
    ownerName: 'Amanpreet Singh',
    vehicleCategory: 'CAR_JEEP_VAN',
    makeModel: 'Hyundai Creta 1.5 SX',
    color: 'Polar White',
    fuelType: 'DIESEL',
    fastagId: 'FT001',
    registeredState: 'Punjab (Ludhiana)',
    chassisNumber: 'MALC141EALM829103',
    engineNumber: 'D4FAKJ782911',
    insuranceValidTill: '2027-05-14',
    fitnessValidTill: '2036-04-10',
    isBlacklisted: false
  },
  {
    vehicleNumber: 'PB10CD5678',
    ownerName: 'Vikramaditya Rao',
    vehicleCategory: 'CAR_JEEP_VAN',
    makeModel: 'Tata Nexon EV Max',
    color: 'Daytona Grey',
    fuelType: 'ELECTRIC',
    fastagId: 'FT002',
    registeredState: 'Punjab (Ludhiana)',
    chassisNumber: 'MAT623455PLN98210',
    engineNumber: '3PHASE-IND-8812',
    insuranceValidTill: '2026-11-20',
    fitnessValidTill: '2037-01-15',
    isBlacklisted: false
  },
  {
    vehicleNumber: 'PB10EF9012',
    ownerName: 'Jasmeet Kaur',
    vehicleCategory: 'CAR_JEEP_VAN',
    makeModel: 'Maruti Suzuki Swift ZXi',
    color: 'Solid Fire Red',
    fuelType: 'PETROL',
    fastagId: undefined, // Tag missing
    registeredState: 'Punjab (Ludhiana)',
    chassisNumber: 'MA3FBEB1S00918234',
    engineNumber: 'K12MN88291',
    insuranceValidTill: '2026-09-30',
    fitnessValidTill: '2035-08-22',
    isBlacklisted: false,
    notes: 'FASTag RFID tag damaged/unregistered'
  },
  {
    vehicleNumber: 'PB10GH3456',
    ownerName: 'Golden Punjab Freight Logistics',
    vehicleCategory: 'TRUCK_3_AXLE',
    makeModel: 'Tata Signa 2823.K',
    color: 'Commercial Yellow/Blue',
    fuelType: 'DIESEL',
    fastagId: 'FT004',
    registeredState: 'Punjab (Ludhiana)',
    chassisNumber: 'MAT443211RLM77312',
    engineNumber: 'CUMMINS-ISBE-67',
    insuranceValidTill: '2027-01-10',
    fitnessValidTill: '2028-03-01',
    isBlacklisted: false
  },
  {
    vehicleNumber: 'PB10IJ7890',
    ownerName: 'Harbhajan Logistics',
    vehicleCategory: 'CAR_JEEP_VAN',
    makeModel: 'Toyota Innova Crysta',
    color: 'Silver Metallic',
    fuelType: 'DIESEL',
    fastagId: 'FT005', // Linked to a different vehicle in tag registry (Mismatch demo)
    registeredState: 'Punjab (Ludhiana)',
    chassisNumber: 'MBJ114422KLA55431',
    engineNumber: '2GD-FTV-88910',
    insuranceValidTill: '2026-12-12',
    fitnessValidTill: '2034-06-30',
    isBlacklisted: false,
    notes: 'Used for tag fraud/cloning test scenario'
  },
  {
    vehicleNumber: 'DL01CZ8890',
    ownerName: 'Sanjay Malhotra',
    vehicleCategory: 'CAR_JEEP_VAN',
    makeModel: 'Mahindra XUV700 AX7L',
    color: 'Midnight Black',
    fuelType: 'PETROL',
    fastagId: 'FT006',
    registeredState: 'Delhi (Mall Road)',
    chassisNumber: 'MA1TA2WKKN2891024',
    engineNumber: 'mStallion-2.0L-TGDi',
    insuranceValidTill: '2027-08-19',
    fitnessValidTill: '2036-12-05',
    isBlacklisted: false
  },
  {
    vehicleNumber: 'MH12DE4321',
    ownerName: 'Rohan Deshmukh',
    vehicleCategory: 'CAR_JEEP_VAN',
    makeModel: 'Honda City ZX',
    color: 'Platinum White Pearl',
    fuelType: 'PETROL',
    fastagId: 'FT007',
    registeredState: 'Maharashtra (Pune)',
    chassisNumber: 'MAKGM6680LN112233',
    engineNumber: 'L15Z199281',
    insuranceValidTill: '2026-07-25',
    fitnessValidTill: '2035-10-18',
    isBlacklisted: false
  },
  {
    vehicleNumber: 'KA03MN7766',
    ownerName: 'Karnataka State Road Transport (KSRTC)',
    vehicleCategory: 'BUS',
    makeModel: 'Volvo 9600 Multi-Axle Intercity',
    color: 'Royal White/Maroon',
    fuelType: 'DIESEL',
    fastagId: 'FT008',
    registeredState: 'Karnataka (Bangalore)',
    chassisNumber: 'YV2R44200M1882910',
    engineNumber: 'D8K-EURO6-892',
    insuranceValidTill: '2027-03-31',
    fitnessValidTill: '2028-09-15',
    isBlacklisted: false
  },
  {
    vehicleNumber: 'HR26DQ5511',
    ownerName: 'Anil Tyagi',
    vehicleCategory: 'LCV',
    makeModel: 'Mahindra Bolero Maxi Truck Plus',
    color: 'Diamond White',
    fuelType: 'DIESEL',
    fastagId: 'FT009',
    registeredState: 'Haryana (Gurugram)',
    chassisNumber: 'MA1WJ2GHBN288190',
    engineNumber: 'm2DiCR-75hp',
    insuranceValidTill: '2026-10-05',
    fitnessValidTill: '2029-04-12',
    isBlacklisted: false
  },
  {
    vehicleNumber: 'UP32BL9900',
    ownerName: 'Rameshwar Builders Ltd',
    vehicleCategory: 'TRUCK_MULTI_AXLE',
    makeModel: 'BharatBenz 3528C Heavy Hauler',
    color: 'Granite Grey',
    fuelType: 'DIESEL',
    fastagId: 'FT010',
    registeredState: 'Uttar Pradesh (Lucknow)',
    chassisNumber: 'MBL992144PLK88291',
    engineNumber: 'OM926-280HP',
    insuranceValidTill: '2026-11-15',
    fitnessValidTill: '2027-08-20',
    isBlacklisted: false
  },
  {
    vehicleNumber: 'RJ14XY0007',
    ownerName: 'Rajputana Expressways Corp',
    vehicleCategory: 'HEAVY_MACHINERY',
    makeModel: 'JCB 3DX Super Backhoe',
    color: 'JCB Industrial Yellow',
    fuelType: 'DIESEL',
    fastagId: 'FT011',
    registeredState: 'Rajasthan (Jaipur)',
    chassisNumber: 'JCB3DX99218844112',
    engineNumber: 'ecoMAX-448',
    insuranceValidTill: '2027-02-28',
    fitnessValidTill: '2030-01-10',
    isBlacklisted: false
  },
  {
    vehicleNumber: 'CH01AB9999',
    ownerName: 'Devender Singh Sandhu',
    vehicleCategory: 'CAR_JEEP_VAN',
    makeModel: 'BMW 530d M Sport',
    color: 'Carbon Black',
    fuelType: 'DIESEL',
    fastagId: 'FT012',
    registeredState: 'Chandigarh',
    chassisNumber: 'WBA553311NL882910',
    engineNumber: 'B57D30-3.0L',
    insuranceValidTill: '2027-04-11',
    fitnessValidTill: '2036-09-18',
    isBlacklisted: true,
    notes: 'Flagged for multiple unpaid traffic e-challans'
  }
];

export const INITIAL_FASTAGS: FASTagRecord[] = [
  {
    fastagId: 'FT001',
    vehicleNumber: 'PB10AB1234',
    vehicleCategory: 'CAR_JEEP_VAN',
    ownerName: 'Amanpreet Singh',
    bankIssuer: 'State Bank of India (NETC)',
    balance: 850.0,
    status: 'ACTIVE',
    issuedDate: '2023-04-10',
    rfidChipId: 'EPC-96-E28011606000021'
  },
  {
    fastagId: 'FT002',
    vehicleNumber: 'PB10CD5678',
    vehicleCategory: 'CAR_JEEP_VAN',
    ownerName: 'Vikramaditya Rao',
    bankIssuer: 'HDFC Bank NETC FASTag',
    balance: 1420.0,
    status: 'ACTIVE',
    issuedDate: '2023-08-15',
    rfidChipId: 'EPC-96-E28011606000022'
  },
  {
    fastagId: 'FT004',
    vehicleNumber: 'PB10GH3456',
    vehicleCategory: 'TRUCK_3_AXLE',
    ownerName: 'Golden Punjab Freight',
    bankIssuer: 'ICICI Bank FASTag Corp',
    balance: 4500.0,
    status: 'ACTIVE',
    issuedDate: '2022-11-20',
    rfidChipId: 'EPC-96-E28011606000024'
  },
  {
    fastagId: 'FT005',
    vehicleNumber: 'PB10XY9999', // Notice mismatch with actual vehicle PB10IJ7890!
    vehicleCategory: 'CAR_JEEP_VAN',
    ownerName: 'Harbhajan Logistics',
    bankIssuer: 'Paytm Payments Bank / IndusInd',
    balance: 620.0,
    status: 'ACTIVE',
    issuedDate: '2023-01-10',
    rfidChipId: 'EPC-96-E28011606000025'
  },
  {
    fastagId: 'FT006',
    vehicleNumber: 'DL01CZ8890',
    vehicleCategory: 'CAR_JEEP_VAN',
    ownerName: 'Sanjay Malhotra',
    bankIssuer: 'Axis Bank NETC',
    balance: 35.0, // Insufficient balance demo! (Toll is ₹100)
    status: 'LOW_BALANCE',
    issuedDate: '2023-06-25',
    rfidChipId: 'EPC-96-E28011606000026'
  },
  {
    fastagId: 'FT007',
    vehicleNumber: 'MH12DE4321',
    vehicleCategory: 'CAR_JEEP_VAN',
    ownerName: 'Rohan Deshmukh',
    bankIssuer: 'Kotak Mahindra Bank',
    balance: 0.0,
    status: 'SUSPENDED', // Inactive/Suspended tag demo
    issuedDate: '2022-03-12',
    rfidChipId: 'EPC-96-E28011606000027'
  },
  {
    fastagId: 'FT008',
    vehicleNumber: 'KA03MN7766',
    vehicleCategory: 'BUS',
    ownerName: 'KSRTC Public Transport',
    bankIssuer: 'Canara Bank Commercial',
    balance: 8500.0,
    status: 'ACTIVE',
    issuedDate: '2021-09-01',
    rfidChipId: 'EPC-96-E28011606000028'
  },
  {
    fastagId: 'FT009',
    vehicleNumber: 'HR26DQ5511',
    vehicleCategory: 'LCV',
    ownerName: 'Anil Tyagi',
    bankIssuer: 'Punjab National Bank',
    balance: 950.0,
    status: 'ACTIVE',
    issuedDate: '2023-09-18',
    rfidChipId: 'EPC-96-E28011606000029'
  },
  {
    fastagId: 'FT010',
    vehicleNumber: 'UP32BL9900',
    vehicleCategory: 'TRUCK_MULTI_AXLE',
    ownerName: 'Rameshwar Builders Ltd',
    bankIssuer: 'Union Bank of India',
    balance: 6200.0,
    status: 'ACTIVE',
    issuedDate: '2022-12-05',
    rfidChipId: 'EPC-96-E28011606000030'
  },
  {
    fastagId: 'FT011',
    vehicleNumber: 'RJ14XY0007',
    vehicleCategory: 'HEAVY_MACHINERY',
    ownerName: 'Rajputana Expressways',
    bankIssuer: 'Bank of Baroda NETC',
    balance: 2400.0,
    status: 'ACTIVE',
    issuedDate: '2023-03-30',
    rfidChipId: 'EPC-96-E28011606000031'
  },
  {
    fastagId: 'FT012',
    vehicleNumber: 'CH01AB9999',
    vehicleCategory: 'CAR_JEEP_VAN',
    ownerName: 'Devender Singh Sandhu',
    bankIssuer: 'IDFC First Bank',
    balance: 5000.0,
    status: 'BLACKLISTED',
    issuedDate: '2022-05-19',
    rfidChipId: 'EPC-96-E28011606000032'
  }
];

export const INITIAL_TRANSACTIONS: TransactionRecord[] = [
  {
    transactionId: 'TXN-20260821-008191',
    timestamp: '2026-08-21 10:14:22',
    vehicleNumber: 'PB10AB1234',
    fastagId: 'FT001',
    vehicleCategory: 'CAR_JEEP_VAN',
    anprResult: 'PB10AB1234',
    fastagResult: 'PB10AB1234',
    verificationResult: 'MATCH',
    tollAmount: 100,
    deductedAmount: 100,
    paymentStatus: 'SUCCESS',
    laneId: 'Lane-01 (Northbound Express)',
    speedKmh: 74.2,
    processingTimeMs: 142,
    paymentRefId: 'NPCI-NETC-9921401'
  },
  {
    transactionId: 'TXN-20260821-008192',
    timestamp: '2026-08-21 10:18:05',
    vehicleNumber: 'PB10CD5678',
    fastagId: 'FT002',
    vehicleCategory: 'CAR_JEEP_VAN',
    anprResult: 'PB10CD5678',
    fastagResult: 'PB10CD5678',
    verificationResult: 'MATCH',
    tollAmount: 100,
    deductedAmount: 100,
    paymentStatus: 'SUCCESS',
    laneId: 'Lane-02 (Northbound Express)',
    speedKmh: 68.5,
    processingTimeMs: 128,
    paymentRefId: 'NPCI-NETC-9921402'
  },
  {
    transactionId: 'TXN-20260821-008193',
    timestamp: '2026-08-21 10:22:40',
    vehicleNumber: 'PB10EF9012',
    fastagId: 'TAG_NOT_FOUND',
    vehicleCategory: 'CAR_JEEP_VAN',
    anprResult: 'PB10EF9012',
    fastagResult: 'N/A',
    verificationResult: 'TAG_MISSING',
    tollAmount: 100,
    deductedAmount: 0,
    paymentStatus: 'EXCEPTION',
    exceptionStatus: 'Pending',
    exceptionId: 'EXC-20260821-001',
    laneId: 'Lane-01 (Northbound Express)',
    speedKmh: 62.1,
    processingTimeMs: 195
  },
  {
    transactionId: 'TXN-20260821-008194',
    timestamp: '2026-08-21 10:29:11',
    vehicleNumber: 'PB10GH3456',
    fastagId: 'FT004',
    vehicleCategory: 'TRUCK_3_AXLE',
    anprResult: 'PB10GH3456',
    fastagResult: 'PB10GH3456',
    verificationResult: 'MATCH',
    tollAmount: 360,
    deductedAmount: 360,
    paymentStatus: 'SUCCESS',
    laneId: 'Lane-03 (Heavy Freight Lane)',
    speedKmh: 54.0,
    processingTimeMs: 165,
    paymentRefId: 'NPCI-NETC-9921404'
  },
  {
    transactionId: 'TXN-20260821-008195',
    timestamp: '2026-08-21 10:35:48',
    vehicleNumber: 'PB10IJ7890',
    fastagId: 'FT005',
    vehicleCategory: 'CAR_JEEP_VAN',
    anprResult: 'PB10IJ7890',
    fastagResult: 'PB10XY9999',
    verificationResult: 'MISMATCH',
    tollAmount: 100,
    deductedAmount: 0,
    paymentStatus: 'EXCEPTION',
    exceptionStatus: 'Pending',
    exceptionId: 'EXC-20260821-002',
    laneId: 'Lane-02 (Northbound Express)',
    speedKmh: 81.3,
    processingTimeMs: 152
  },
  {
    transactionId: 'TXN-20260821-008196',
    timestamp: '2026-08-21 10:41:19',
    vehicleNumber: 'KA03MN7766',
    fastagId: 'FT008',
    vehicleCategory: 'BUS',
    anprResult: 'KA03MN7766',
    fastagResult: 'KA03MN7766',
    verificationResult: 'MATCH',
    tollAmount: 330,
    deductedAmount: 330,
    paymentStatus: 'SUCCESS',
    laneId: 'Lane-03 (Heavy Freight Lane)',
    speedKmh: 65.8,
    processingTimeMs: 139,
    paymentRefId: 'NPCI-NETC-9921408'
  },
  {
    transactionId: 'TXN-20260821-008197',
    timestamp: '2026-08-21 10:48:33',
    vehicleNumber: 'DL01CZ8890',
    fastagId: 'FT006',
    vehicleCategory: 'CAR_JEEP_VAN',
    anprResult: 'DL01CZ8890',
    fastagResult: 'DL01CZ8890',
    verificationResult: 'MATCH',
    tollAmount: 100,
    deductedAmount: 0,
    paymentStatus: 'INSUFFICIENT_BALANCE',
    exceptionStatus: 'Under Review',
    exceptionId: 'EXC-20260821-003',
    laneId: 'Lane-01 (Northbound Express)',
    speedKmh: 71.0,
    processingTimeMs: 160
  }
];

export const INITIAL_EXCEPTIONS: ExceptionRecord[] = [
  {
    exceptionId: 'EXC-20260821-001',
    transactionId: 'TXN-20260821-008193',
    vehicleNumber: 'PB10EF9012',
    fastagId: undefined,
    exceptionType: 'FASTAG_MISSING',
    timestamp: '2026-08-21 10:22:40',
    status: 'Pending',
    description: 'Vehicle crossed detection gantry without readable RFID FASTag response. High-confidence ANPR captured.',
    laneId: 'Lane-01 (Northbound Express)',
    anprConfidence: 96.4,
    vehicleCategory: 'CAR_JEEP_VAN',
    suggestedAction: 'Lookup Vahan registry & dispatch electronic toll demand notice to registered owner.',
    capturedImageUrl: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&auto=format&fit=crop&q=80',
    plateImageUrl: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=300&auto=format&fit=crop&q=80'
  },
  {
    exceptionId: 'EXC-20260821-002',
    transactionId: 'TXN-20260821-008195',
    vehicleNumber: 'PB10IJ7890',
    fastagId: 'FT005',
    exceptionType: 'FASTAG_ANPR_MISMATCH',
    timestamp: '2026-08-21 10:35:48',
    status: 'Pending',
    description: 'CRITICAL MISMATCH: RFID tag payload returned VRN PB10XY9999 but ANPR extracted PB10IJ7890. Possible tag swap or fraudulent affixing.',
    laneId: 'Lane-02 (Northbound Express)',
    anprConfidence: 94.2,
    vehicleCategory: 'CAR_JEEP_VAN',
    suggestedAction: 'Halt automated clearing. Verify optical plate image against RFID registration. Issue mismatch penalty challan.',
    capturedImageUrl: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop&q=80',
    plateImageUrl: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=300&auto=format&fit=crop&q=80'
  },
  {
    exceptionId: 'EXC-20260821-003',
    transactionId: 'TXN-20260821-008197',
    vehicleNumber: 'DL01CZ8890',
    fastagId: 'FT006',
    exceptionType: 'INSUFFICIENT_BALANCE',
    timestamp: '2026-08-21 10:48:33',
    status: 'Under Review',
    description: 'FASTag wallet balance (₹35.00) is insufficient to cover standard toll rate of ₹100.00.',
    laneId: 'Lane-01 (Northbound Express)',
    anprConfidence: 98.1,
    vehicleCategory: 'CAR_JEEP_VAN',
    suggestedAction: 'Send SMS top-up alert. If unpaid within 48 hours, levy 2x non-FASTag cash equivalent rate.',
    capturedImageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&auto=format&fit=crop&q=80',
    plateImageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=300&auto=format&fit=crop&q=80'
  }
];

export const DEMO_PRESETS = [
  {
    id: 'DEMO-V01',
    name: 'V01 | Valid FASTag + Clean ANPR (Ideal Pass)',
    vrn: 'PB10AB1234',
    fastagId: 'FT001',
    category: 'CAR_JEEP_VAN' as const,
    condition: 'Clear Daylight',
    speed: 72.4,
    description: 'Standard car passage with valid RFID tag and clear high-contrast HSRP number plate. Expects instantaneous MATCH and ₹100 deduction.'
  },
  {
    id: 'DEMO-V02',
    name: 'V02 | EV Car + Clean ANPR (Success Pass)',
    vrn: 'PB10CD5678',
    fastagId: 'FT002',
    category: 'CAR_JEEP_VAN' as const,
    condition: 'Clear Daylight',
    speed: 68.0,
    description: 'Green HSRP electric car plate with active tag and ₹1,420 wallet balance. Expects automated MATCH and ₹100 toll.'
  },
  {
    id: 'DEMO-V03',
    name: 'V03 | Missing / Damaged FASTag (Exception)',
    vrn: 'PB10EF9012',
    fastagId: undefined,
    category: 'CAR_JEEP_VAN' as const,
    condition: 'Clear Daylight',
    speed: 61.5,
    description: 'Vehicle has no detectable RFID tag response. ANPR extracts PB10EF9012. Expects FASTAG_MISSING exception and routing to operator triage.'
  },
  {
    id: 'DEMO-V04',
    name: 'V04 | 3-Axle Commercial Truck (Success)',
    vrn: 'PB10GH3456',
    fastagId: 'FT004',
    category: 'TRUCK_3_AXLE' as const,
    condition: 'Clear Daylight',
    speed: 52.8,
    description: 'Heavy 3-axle freight truck with active commercial FASTag. Expects MATCH, ₹360 commercial rate deduction.'
  },
  {
    id: 'DEMO-V05',
    name: 'V05 | Tag / Plate Mismatch (Fraud Alert)',
    vrn: 'PB10IJ7890',
    fastagId: 'FT005',
    category: 'CAR_JEEP_VAN' as const,
    condition: 'Clear Daylight',
    speed: 82.0,
    description: 'FASTag payload reports PB10XY9999 but ANPR optical camera reads PB10IJ7890. Strict security rule triggers immediate MISMATCH exception.'
  },
  {
    id: 'DEMO-V06',
    name: 'V06 | Low FASTag Wallet Balance (₹35 < ₹100)',
    vrn: 'DL01CZ8890',
    fastagId: 'FT006',
    category: 'CAR_JEEP_VAN' as const,
    condition: 'Clear Daylight',
    speed: 69.5,
    description: 'Matching tag and vehicle, but wallet has only ₹35 while toll is ₹100. Triggers INSUFFICIENT_BALANCE exception.'
  },
  {
    id: 'DEMO-V07',
    name: 'V07 | Suspended / Inactive FASTag',
    vrn: 'MH12DE4321',
    fastagId: 'FT007',
    category: 'CAR_JEEP_VAN' as const,
    condition: 'Clear Daylight',
    speed: 75.0,
    description: 'FASTag account is suspended by issuing bank. Triggers INACTIVE_FASTAG exception.'
  },
  {
    id: 'DEMO-V08',
    name: 'V08 | Heavy Rain / Blurry Muddy Plate (Low OCR Conf)',
    vrn: 'PB10AB1234',
    fastagId: 'FT001',
    category: 'CAR_JEEP_VAN' as const,
    condition: 'Heavy Rain & Mud',
    speed: 88.5,
    description: 'Severe weather and dirt distort plate characters below the 70% confidence threshold. Triggers LOW_ANPR_CONFIDENCE review.'
  },
  {
    id: 'DEMO-V09',
    name: 'V09 | Blacklisted Vehicle / Stolen Flag',
    vrn: 'CH01AB9999',
    fastagId: 'FT012',
    category: 'CAR_JEEP_VAN' as const,
    condition: 'Night / Low Light',
    speed: 104.5,
    description: 'Vehicle is flagged in Vahan/police blacklist. Triggers security alert exception.'
  },
  {
    id: 'DEMO-V10',
    name: 'V10 | Multi-Axle Freight Hauler (MAV ₹520)',
    vrn: 'UP32BL9900',
    fastagId: 'FT010',
    category: 'TRUCK_MULTI_AXLE' as const,
    condition: 'Clear Daylight',
    speed: 48.2,
    description: 'High-capacity 4-6 axle commercial truck. Correctly classifies and applies ₹520 multi-axle toll.'
  }
];

export const ACADEMIC_TEST_CASES: TestCase[] = [
  {
    id: 1,
    name: 'TC-01: Valid FASTag + Valid ANPR',
    category: 'Core Flow',
    description: 'Standard highway passage with active FASTag (balance >= toll) and clean ANPR optical match.',
    input: {
      vrn: 'PB10AB1234',
      fastagId: 'FT001',
      vehicleCategory: 'CAR_JEEP_VAN',
      environmentalCondition: 'Clear Daylight',
      walletBalance: 850.0,
      tagStatus: 'ACTIVE',
      speedKmh: 72.0
    },
    expected: {
      verification: 'MATCH',
      paymentStatus: 'SUCCESS',
      isException: false,
      expectedToll: 100
    }
  },
  {
    id: 2,
    name: 'TC-02: Missing FASTag RFID Response',
    category: 'Exception Handling',
    description: 'Vehicle without FASTag passes gantry. ANPR successfully extracts VRN. System routes to exception queue.',
    input: {
      vrn: 'PB10EF9012',
      fastagId: undefined,
      vehicleCategory: 'CAR_JEEP_VAN',
      environmentalCondition: 'Clear Daylight',
      walletBalance: 0,
      tagStatus: 'EXPIRED',
      speedKmh: 65.0
    },
    expected: {
      verification: 'TAG_MISSING',
      paymentStatus: 'EXCEPTION',
      isException: true,
      expectedToll: 100,
      expectedExceptionType: 'FASTAG_MISSING'
    }
  },
  {
    id: 3,
    name: 'TC-03: FASTag / ANPR Registration Mismatch',
    category: 'Fraud & Security',
    description: 'RFID tag contains different registration number than camera ANPR reading. Must reject auto-deduction.',
    input: {
      vrn: 'PB10IJ7890',
      fastagId: 'FT005', // FT005 holds PB10XY9999
      vehicleCategory: 'CAR_JEEP_VAN',
      environmentalCondition: 'Clear Daylight',
      walletBalance: 620.0,
      tagStatus: 'ACTIVE',
      speedKmh: 80.0
    },
    expected: {
      verification: 'MISMATCH',
      paymentStatus: 'EXCEPTION',
      isException: true,
      expectedToll: 100,
      expectedExceptionType: 'FASTAG_ANPR_MISMATCH'
    }
  },
  {
    id: 4,
    name: 'TC-04: Insufficient FASTag Wallet Balance',
    category: 'Payment Simulation',
    description: 'FASTag is valid and matches plate, but wallet balance (₹35) is below vehicle toll amount (₹100).',
    input: {
      vrn: 'DL01CZ8890',
      fastagId: 'FT006',
      vehicleCategory: 'CAR_JEEP_VAN',
      environmentalCondition: 'Clear Daylight',
      walletBalance: 35.0,
      tagStatus: 'LOW_BALANCE',
      speedKmh: 70.0
    },
    expected: {
      verification: 'MATCH',
      paymentStatus: 'INSUFFICIENT_BALANCE',
      isException: true,
      expectedToll: 100,
      expectedExceptionType: 'INSUFFICIENT_BALANCE'
    }
  },
  {
    id: 5,
    name: 'TC-05: Inactive / Suspended FASTag',
    category: 'Tag Management',
    description: 'FASTag has been suspended or blacklisted by issuing bank / NPCI central ledger.',
    input: {
      vrn: 'MH12DE4321',
      fastagId: 'FT007',
      vehicleCategory: 'CAR_JEEP_VAN',
      environmentalCondition: 'Clear Daylight',
      walletBalance: 500.0,
      tagStatus: 'SUSPENDED',
      speedKmh: 76.0
    },
    expected: {
      verification: 'MATCH',
      paymentStatus: 'EXCEPTION',
      isException: true,
      expectedToll: 100,
      expectedExceptionType: 'INACTIVE_FASTAG'
    }
  },
  {
    id: 6,
    name: 'TC-06: OCR Failure / Severe Environmental Blur',
    category: 'ANPR Pipeline',
    description: 'Dense fog and muddy plate reduce OCR character recognition confidence below acceptable 50% limit.',
    input: {
      vrn: 'PB10AB1234',
      fastagId: 'FT001',
      vehicleCategory: 'CAR_JEEP_VAN',
      environmentalCondition: 'Dense Fog & Dirty Plate',
      walletBalance: 850.0,
      tagStatus: 'ACTIVE',
      speedKmh: 95.0,
      tamperedOcr: 'P?10??12??'
    },
    expected: {
      verification: 'OCR_FAILED',
      paymentStatus: 'EXCEPTION',
      isException: true,
      expectedToll: 100,
      expectedExceptionType: 'OCR_FAILURE'
    }
  },
  {
    id: 7,
    name: 'TC-07: Low Confidence ANPR Detection (60-70%)',
    category: 'ANPR Pipeline',
    description: 'Moderate rain/motion blur results in marginal OCR confidence (65%), sending passage for operator verification.',
    input: {
      vrn: 'HR26DQ5511',
      fastagId: 'FT009',
      vehicleCategory: 'LCV',
      environmentalCondition: 'Rain & Motion Blur',
      walletBalance: 950.0,
      tagStatus: 'ACTIVE',
      speedKmh: 85.0,
      tamperedOcr: 'HR26DQ551I' // I instead of 1
    },
    expected: {
      verification: 'MATCH', // Fuzzy match recovers or routes to low confidence
      paymentStatus: 'EXCEPTION',
      isException: true,
      expectedToll: 160,
      expectedExceptionType: 'LOW_ANPR_CONFIDENCE'
    }
  },
  {
    id: 8,
    name: 'TC-08: Successful Payment for Heavy Commercial Truck',
    category: 'Toll Calculation',
    description: '3-Axle freight truck passes through. Rates correctly apply ₹360 and balance is atomically deducted.',
    input: {
      vrn: 'PB10GH3456',
      fastagId: 'FT004',
      vehicleCategory: 'TRUCK_3_AXLE',
      environmentalCondition: 'Clear Daylight',
      walletBalance: 4500.0,
      tagStatus: 'ACTIVE',
      speedKmh: 55.0
    },
    expected: {
      verification: 'MATCH',
      paymentStatus: 'SUCCESS',
      isException: false,
      expectedToll: 360
    }
  },
  {
    id: 9,
    name: 'TC-09: Simulated Payment Gateway / Bank Timeout',
    category: 'Payment Simulation',
    description: 'NPCI NETC switch responds with synthetic timeout/failure code during bank settlement.',
    input: {
      vrn: 'KA03MN7766',
      fastagId: 'FT008',
      vehicleCategory: 'BUS',
      environmentalCondition: 'Clear Daylight',
      walletBalance: 8500.0,
      tagStatus: 'ACTIVE',
      speedKmh: 64.0
    },
    expected: {
      verification: 'MATCH',
      paymentStatus: 'FAILED',
      isException: true,
      expectedToll: 330,
      expectedExceptionType: 'PAYMENT_FAILURE'
    }
  },
  {
    id: 10,
    name: 'TC-10: Unknown / Unregistered Vehicle Plate',
    category: 'Registry & Security',
    description: 'ANPR detects plate not registered in national Vahan repository and with no FASTag.',
    input: {
      vrn: 'XX99ZZ0000',
      fastagId: undefined,
      vehicleCategory: 'CAR_JEEP_VAN',
      environmentalCondition: 'Clear Daylight',
      walletBalance: 0,
      tagStatus: 'EXPIRED',
      speedKmh: 78.0
    },
    expected: {
      verification: 'UNKNOWN_VEHICLE',
      paymentStatus: 'EXCEPTION',
      isException: true,
      expectedToll: 100,
      expectedExceptionType: 'UNKNOWN_VEHICLE'
    }
  },
  {
    id: 11,
    name: 'TC-11: Invalid Login Authentication Check',
    category: 'System Security',
    description: 'System rejects unauthorized or malformed credential attempts and preserves audit log.',
    input: {
      vrn: 'N/A',
      vehicleCategory: 'CAR_JEEP_VAN',
      environmentalCondition: 'N/A',
      walletBalance: 0,
      tagStatus: 'ACTIVE',
      speedKmh: 0
    },
    expected: {
      verification: 'MATCH',
      paymentStatus: 'SUCCESS',
      isException: false,
      expectedToll: 0
    }
  },
  {
    id: 12,
    name: 'TC-12: Operator Role Authorization Boundary (RBAC)',
    category: 'System Security',
    description: 'Ensures Operator role cannot tamper with Toll Rates or delete Audit Logs without Admin privilege.',
    input: {
      vrn: 'N/A',
      vehicleCategory: 'CAR_JEEP_VAN',
      environmentalCondition: 'N/A',
      walletBalance: 0,
      tagStatus: 'ACTIVE',
      speedKmh: 0
    },
    expected: {
      verification: 'MATCH',
      paymentStatus: 'SUCCESS',
      isException: false,
      expectedToll: 0
    }
  }
];
