// Thin wrapper around RevenueCat. Everything is a no-op on the web build:
// purchases only exist inside the native iOS app.
import { Capacitor } from '@capacitor/core'
import {
  Purchases,
  PACKAGE_TYPE,
  type CustomerInfo,
  type PurchasesPackage,
} from '@revenuecat/purchases-capacitor'
import { ENTITLEMENT_ID, REVENUECAT_IOS_API_KEY } from './config'

export { PACKAGE_TYPE, type PurchasesPackage }

export const isNativeApp = Capacitor.isNativePlatform()
export const purchasesSupported = isNativeApp && REVENUECAT_IOS_API_KEY !== ''

let configured: Promise<void> | null = null

function ensureConfigured(): Promise<void> {
  if (!purchasesSupported) return Promise.reject(new Error('Purchases are only available in the iOS app.'))
  configured ??= Purchases.configure({ apiKey: REVENUECAT_IOS_API_KEY })
  return configured
}

export function hasEntitlement(info: CustomerInfo | null | undefined): boolean {
  return !!info?.entitlements.active[ENTITLEMENT_ID]
}

/** Customer info for whoever is current (anonymous before sign-up). */
export async function getCustomerInfo(): Promise<CustomerInfo | null> {
  if (!purchasesSupported) return null
  await ensureConfigured()
  const { customerInfo } = await Purchases.getCustomerInfo()
  return customerInfo
}

/**
 * Ties RevenueCat to the Supabase user. A purchase made anonymously before
 * the account existed is carried over to this user by RevenueCat.
 */
export async function logInPurchases(userId: string): Promise<CustomerInfo | null> {
  if (!purchasesSupported) return null
  await ensureConfigured()
  const { customerInfo } = await Purchases.logIn({ appUserID: userId })
  return customerInfo
}

export async function logOutPurchases(): Promise<void> {
  if (!purchasesSupported) return
  await ensureConfigured()
  const { customerInfo } = await Purchases.getCustomerInfo()
  // logOut throws for anonymous users, so only call it for identified ones.
  if (!customerInfo.originalAppUserId.startsWith('$RCAnonymousID')) await Purchases.logOut()
}

/** Monthly (with free trial) and lifetime packages of the current offering. */
export async function getPackages(): Promise<{ monthly?: PurchasesPackage; lifetime?: PurchasesPackage }> {
  await ensureConfigured()
  const offerings = await Purchases.getOfferings()
  const pkgs = offerings.current?.availablePackages ?? []
  return {
    monthly: pkgs.find((p) => p.packageType === PACKAGE_TYPE.MONTHLY),
    lifetime: pkgs.find((p) => p.packageType === PACKAGE_TYPE.LIFETIME),
  }
}

/** Resolves to null when the user cancelled the App Store sheet. */
export async function purchase(pkg: PurchasesPackage): Promise<CustomerInfo | null> {
  await ensureConfigured()
  try {
    const { customerInfo } = await Purchases.purchasePackage({ aPackage: pkg })
    return customerInfo
  } catch (e) {
    if ((e as { userCancelled?: boolean }).userCancelled) return null
    throw e
  }
}

export async function restore(): Promise<CustomerInfo> {
  await ensureConfigured()
  const { customerInfo } = await Purchases.restorePurchases()
  return customerInfo
}
