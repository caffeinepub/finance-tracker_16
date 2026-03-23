import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface UtilityService {
    owner: Principal;
    monthlyAmount: number;
    name: string;
    dueDayOfMonth: bigint;
    isActive: boolean;
}
export interface UtilityPayment {
    month: bigint;
    owner: Principal;
    year: bigint;
    paymentDate: bigint;
    serviceId: bigint;
    amount: number;
}
export interface Deposit {
    endDate: bigint;
    owner: Principal;
    bankName: string;
    interestRate: number;
    notes?: string;
    amount: number;
    startDate: bigint;
}
export interface UserProfile {
    username: string;
}
export interface Credit {
    endDate: bigint;
    owner: Principal;
    name: string;
    bankName: string;
    paymentDayOfMonth: bigint;
    totalAmount: number;
    notes?: string;
    monthlyPayment: number;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCredit(credit: Credit): Promise<void>;
    createDeposit(deposit: Deposit): Promise<void>;
    createUtilityService(service: UtilityService): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUpcomingPayments(): Promise<Array<string>>;
    getUserCredits(): Promise<Array<Credit>>;
    getUserDeposits(): Promise<Array<Deposit>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getUserUtilityPayments(): Promise<Array<UtilityPayment>>;
    getUserUtilityServices(): Promise<Array<UtilityService>>;
    isCallerAdmin(): Promise<boolean>;
    recordUtilityPayment(payment: UtilityPayment): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
