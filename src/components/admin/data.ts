"use client";

// Session-backed copies of the mock records, so changes made on one admin
// page show up on the others during the browser session.

import {
  ADMIN_APPLICATIONS,
  ADMIN_CLAIMS,
  ADMIN_POLICIES,
  ADMIN_QUOTE_REQUESTS,
  CONSENT_VERSIONS,
  CUSTOMERS,
  DISBURSEMENT_APPROVALS,
  FAILED_ACCOUNTS,
  KYC_SUBMISSIONS,
  PAYMENTS,
  PENDING_ALLOCATIONS,
  REFUND_REQUESTS,
  REMITTANCES,
  REMINDER_INTERVALS,
  REQUIRED_DOCS,
  ROLE_CHANGE_REQUESTS,
  SETTLEMENT_INSTRUCTIONS,
  TEMPLATES,
  THRESHOLDS,
  VIRTUAL_ACCOUNTS,
} from "@/lib/mock/admin";
import { INSURERS, LENDERS, PRODUCTS } from "@/lib/mock/catalogue";
import { STAFF_DIRECTORY } from "@/lib/staff-auth";
import { useSessionState } from "./store";

export const useCustomers = () => useSessionState("customers", CUSTOMERS);
export const useKyc = () => useSessionState("kyc", KYC_SUBMISSIONS);
export const useApplications = () => useSessionState("applications", ADMIN_APPLICATIONS);
export const useLenders = () => useSessionState("lenders", LENDERS);
export const useProducts = () => useSessionState("products", PRODUCTS);
export const useInsurers = () => useSessionState("insurers", INSURERS);
export const useQuotes = () => useSessionState("quotes", ADMIN_QUOTE_REQUESTS);
export const usePolicies = () => useSessionState("policies", ADMIN_POLICIES);
export const useClaims = () => useSessionState("claims", ADMIN_CLAIMS);
export const useAccounts = () => useSessionState("accounts", VIRTUAL_ACCOUNTS);
export const useFailedAccounts = () => useSessionState("failed-accounts", FAILED_ACCOUNTS);
export const usePayments = () => useSessionState("payments", PAYMENTS);
export const useRefunds = () => useSessionState("refunds", REFUND_REQUESTS);
export const useDisbursements = () => useSessionState("disbursements", DISBURSEMENT_APPROVALS);
export const useAllocations = () => useSessionState("allocations", PENDING_ALLOCATIONS);
export const useRemittances = () => useSessionState("remittances", REMITTANCES);
export const useRoleRequests = () => useSessionState("role-requests", ROLE_CHANGE_REQUESTS);
export type StaffStatus = "Active" | "Deactivated" | "Pending approval";
const STAFF_INITIAL = STAFF_DIRECTORY.map((s) => ({ ...s, status: "Active" as StaffStatus }));
export const useStaffList = () => useSessionState("staff", STAFF_INITIAL);
export const useTemplates = () => useSessionState("templates", TEMPLATES);
export const useThresholds = () => useSessionState("thresholds", THRESHOLDS);
export const useReminders = () => useSessionState("reminders", REMINDER_INTERVALS);
export const useRequiredDocs = () => useSessionState("required-docs", REQUIRED_DOCS);
export const useConsents = () => useSessionState("consents", CONSENT_VERSIONS);
export const useSettlement = () => useSessionState("settlement", SETTLEMENT_INSTRUCTIONS);
