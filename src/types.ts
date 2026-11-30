/**
 * FreeFlow India – Intelligent Barrier-Free Toll Collection System
 * Core TypeScript Definitions and Interfaces
 */

export type UserRole = 'ADMIN' | 'OPERATOR';

export interface SystemUser {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  badgeId: string;
  lastLogin: string;
}

export type VehicleCategory =
  | 'CAR_JEEP_VAN'
  | 'LCV'
  | 'BUS'
  | 'TRUCK_3_AXLE'
  | 'TRUCK_MULTI_AXLE'
  | 'HEAVY_MACHINERY'
  | 'MOTORCYCLE';

export type TagStatus = 'ACTIVE' | 'LOW_BALANCE' | 'BLACKLISTED' | 'SUSPENDED' | 'EXPIRED';

export type VerificationResult = 'MATCH' | 'MISMATCH' | 'TAG_MISSING' | 'OCR_FAILED' | 'UNKNOWN_VEHICLE';

export type PaymentStatus =
  | 'SUCCESS'
  | 'FAILED'
  | 'INSUFFICIENT_BALANCE'
  | 'PENDING'
  | 'EXCEPTION'
  | 'EXEMPTED';

export type ExceptionType =
  | 'FASTAG_MISSING'
  | 'FASTAG_ANPR_MISMATCH'
  | 'INSUFFICIENT_BALANCE'
  | 'UNREADABLE_NUMBER_PLATE'
  | 'OCR_FAILURE'
  | 'UNKNOWN_VEHICLE'
  | 'INACTIVE_FASTAG'
  | 'PAYMENT_FAILURE'
  | 'LOW_ANPR_CONFIDENCE'
  | 'SPEED_VIOLATION';

export type ExceptionStatus = 'Pending' | 'Under Review' | 'Approved' | 'Rejected' | 'Resolved';

export interface FASTagRecord {
  fastagId: string;
  vehicleNumber: string;
  vehicleCategory: VehicleCategory;
  ownerName: string;
  bankIssuer: string;
  balance: number;
  status: TagStatus;
  issuedDate: string;
  rfidChipId: string;
}

export interface VehicleRecord {
  vehicleNumber: string;
  ownerName: string;
  vehicleCategory: VehicleCategory;
  makeModel: string;
  color: string;
  fuelType: 'PETROL' | 'DIESEL' | 'CNG' | 'ELECTRIC' | 'HYBRID';
  fastagId?: string;
  registeredState: string;
  chassisNumber: string;
  engineNumber: string;
  insuranceValidTill: string;
  fitnessValidTill: string;
  isBlacklisted: boolean;
  notes?: string;
}

export interface TollRate {
  id: string;
  category: VehicleCategory;
  categoryName: string;
  standardRate: number; // in INR (₹)
  returnTripRate: number;
  monthlyPassRate: number;
  commercialMultiplier: number;
  isExempt: boolean;
}

export interface AnprResult {
  detectedNumber: string;
  rawConfidence: number; // 0 to 100
  plateBoundingBox?: { x: number; y: number; width: number; height: number };
  processingTimeMs: number;
  environmentalCondition: string;
  isManualOverride?: boolean;
  originalOcrText?: string;
}

export interface VehicleDetectionResult {
  vehicleDetected: boolean;
  detectedCategory: VehicleCategory;
  confidenceScore: number;
  speedKmh: number;
  laneNumber: number;
  timestamp: string;
  boundingBox?: { x: number; y: number; width: number; height: number };
}

export interface TransactionRecord {
  transactionId: string;
  timestamp: string;
  dateIst?: string; // Canonical IST calendar date 'YYYY-MM-DD'
  vehicleNumber: string;
  fastagId: string;
  vehicleCategory: VehicleCategory;
  anprResult: string;
  anprConfidence?: number;
  fastagResult: string;
  verificationResult: VerificationResult;
  tollAmount: number;
  deductedAmount: number;
  paymentStatus: PaymentStatus;
  exceptionStatus?: ExceptionStatus;
  exceptionId?: string;
  laneId: string;
  speedKmh: number;
  processingTimeMs: number;
  operatorId?: string;
  paymentRefId?: string;
}

export interface ExceptionRecord {
  exceptionId: string;
  transactionId?: string;
  vehicleNumber: string;
  fastagId?: string;
  exceptionType: ExceptionType;
  timestamp: string;
  dateIst?: string; // Canonical IST calendar date 'YYYY-MM-DD'
  status: ExceptionStatus;
  description: string;
  laneId: string;
  anprConfidence: number;
  vehicleCategory: VehicleCategory;
  suggestedAction: string;
  operatorAction?: string;
  operatorId?: string;
  resolvedAt?: string;
  resolutionNotes?: string;
  capturedImageUrl?: string;
  plateImageUrl?: string;
}

export interface SpeedRecord {
  recordId: string;
  vehicleNumber: string;
  speedKmh: number;
  speedLimitKmh: number;
  isOverspeed: boolean;
  laneId: string;
  timestamp: string;
  dateIst?: string;
  status: 'Normal Speed' | 'Speed Alert' | 'Critical Overspeed';
}

export type DateFilterPreset =
  | 'today'
  | 'yesterday'
  | 'last7'
  | 'last30'
  | 'custom_date'
  | 'custom_range';

export interface DateFilterState {
  preset: DateFilterPreset;
  startDate: string; // 'YYYY-MM-DD' in IST
  endDate: string;   // 'YYYY-MM-DD' in IST
}

export interface TestCase {
  id: number;
  name: string;
  category: string;
  description: string;
  input: {
    vrn: string;
    fastagId?: string;
    vehicleCategory: VehicleCategory;
    environmentalCondition: string;
    walletBalance: number;
    tagStatus: TagStatus;
    speedKmh: number;
    tamperedOcr?: string;
  };
  expected: {
    verification: VerificationResult;
    paymentStatus: PaymentStatus;
    isException: boolean;
    expectedToll: number;
    expectedExceptionType?: ExceptionType;
  };
  actual?: {
    verification: VerificationResult;
    paymentStatus: PaymentStatus;
    isException: boolean;
    calculatedToll: number;
    exceptionType?: ExceptionType;
    latencyMs: number;
    passed: boolean;
    details: string;
  };
}

export interface SystemMetrics {
  totalVehiclesProcessed: number;
  successfulTransactions: number;
  failedTransactions: number;
  totalExceptions: number;
  fastagMatches: number;
  fastagMismatches: number;
  anprDetections: number;
  totalTollCollected: number;
  avgProcessingTimeMs: number;
  anprAccuracyPct: number;
  fastagDetectionRatePct: number;
  transactionSuccessRatePct: number;
  exceptionRatePct: number;
}
