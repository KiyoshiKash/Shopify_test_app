import prisma from "./db.server";

/**
 * Check if a shop has consented to PII access
 * @param {string} shop - The shop domain
 * @returns {Promise<Object|null>} Consent record or null
 */
export async function getConsentStatus(shop) {
  try {
    const consent = await prisma.consentRecord.findUnique({
      where: { shop },
    });
    return consent;
  } catch (error) {
    console.error("Error fetching consent status:", error);
    return null;
  }
}

/**
 * Create or update consent record for a shop
 * @param {string} shop - The shop domain
 * @param {string} userEmail - Email of user consenting
 * @param {string} scopes - Scopes being consented to
 * @returns {Promise<Object>} Updated consent record
 */
export async function recordConsent(shop, userEmail, scopes) {
  try {
    const consent = await prisma.consentRecord.upsert({
      where: { shop },
      update: {
        hasConsented: true,
        consentedAt: new Date(),
        consentedBy: userEmail,
        scopesConsented: scopes,
        updatedAt: new Date(),
      },
      create: {
        shop,
        hasConsented: true,
        consentedAt: new Date(),
        consentedBy: userEmail,
        scopesConsented: scopes,
        consentVersion: "1.0",
      },
    });
    return consent;
  } catch (error) {
    console.error("Error recording consent:", error);
    throw error;
  }
}

/**
 * Revoke consent for a shop
 * @param {string} shop - The shop domain
 * @returns {Promise<Object>} Updated consent record
 */
export async function revokeConsent(shop) {
  try {
    const consent = await prisma.consentRecord.update({
      where: { shop },
      data: {
        hasConsented: false,
        updatedAt: new Date(),
      },
    });
    return consent;
  } catch (error) {
    console.error("Error revoking consent:", error);
    throw error;
  }
}

/**
 * Check if shop has consented - returns boolean
 * @param {string} shop - The shop domain
 * @returns {Promise<boolean>}
 */
export async function hasConsented(shop) {
  const consent = await getConsentStatus(shop);
  return consent?.hasConsented || false;
}

/**
 * Get the scopes that require consent
 * @returns {Array<Object>} Array of scope objects with descriptions
 */
export function getRequiredScopes() {
  return [
    {
      scope: "read_customers",
      title: "Read Customer Information",
      description:
        "Access to view customer names, email addresses, phone numbers, and order history",
      reason:
        "We need this to provide personalized insights and analytics for your customers",
    },
    {
      scope: "read_orders",
      title: "Read Order Information",
      description:
        "Access to view order details, products purchased, and transaction data",
      reason:
        "We need this to analyze purchase patterns and provide revenue insights",
    },
  ];
}

