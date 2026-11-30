/* ────────── money is stored as whole paisa; receipts retain method snapshots ────────── */
export type MethodKind="cash"|"mobile"|"bank"|"platform";
export interface CashMethod {id:string;name:string;kind:MethodKind;active:boolean;version:number;deleted?:boolean;}
export interface Allocation {methodId:string;name:string;kind:MethodKind;cents:number;}
export interface BillPayment {correction?:{from:Omit<Allocation,"cents">;to:Omit<Allocation,"cents">;cents:number};refund?:boolean;reason?:string;id:string;at:string;by:string;byName:string;allocations:Allocation[];totalCents:number;tenderedCashCents?:number;changeCents?:number;}
export interface CashMovement {id:string;no:string;kind:"in"|"out";cents:number;party:string;purpose:string;note:string;at:string;by:string;byName:string;balanceAfterCents:number;}
export interface CashHandover {id:string;no:string;fromId:string;fromName:string;toId:string;toName:string;expectedCents:number;countedCents:number;differenceCents:number;reason:string;at:string;acceptedAt?:string;cancelledAt?:string;cancelledBy?:string;}
export interface CashCommandRecord {id:string;hash:string;kind:string;ref:string;at:string;}
export interface CashCounter {closingReceiptPrint?:boolean;id:string;code:string;name:string;active:boolean;version:number;deleted?:boolean;assignedCashierId?:string;assignedCashierName?:string;floor?:string;fallbackCounterId?:string;}
export type ClosingCashDetails={closingDenominations?:{valueCents:number;count:number}[];closingLooseCents?:number;closingIncludeBreakdown?:boolean;closingNote?:string};
export interface CashDay extends ClosingCashDetails {reopenings?:{at:string;by:string;byName:string;reason:string;previousClosedAt:string;previousClosedBy:string;previousCountedCents:number;previousDifferenceCents:number;previousReport:ReturnType<typeof import('../utils/simpleCash').dayReport>}[];counterId?:string;counterCode?:string;counterName?:string;id:string;openedAt:string;openedBy:string;openingCents:number;openingCustodianId?:string;openingCustodianName?:string;custodianId:string;custodianName:string;sequence:number;orderSequence:number;movements:CashMovement[];handovers:CashHandover[];pending?:CashHandover;commands:CashCommandRecord[];closedAt?:string;closedBy?:string;countedCents?:number;differenceCents?:number;closeReason?:string;}
export interface SimpleCash {counters?:CashCounter[];days?:CashDay[];methods:CashMethod[];day?:CashDay;archiveOutbox?:CashArchive[];}
export interface CashArchive {_id:string;day:CashDay;orders:import("./workspace").Order[];requests:import("./kot").MobileRequest[];}
