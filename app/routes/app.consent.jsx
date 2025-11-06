import { redirect } from "react-router";
import { useState } from "react";
import { useFetcher, useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import {
  getConsentStatus,
  recordConsent,
  getRequiredScopes,
} from "../consent.server";
import { boundary } from "@shopify/shopify-app-react-router/server";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  // Get current consent status
  const consentStatus = await getConsentStatus(shop);
  const requiredScopes = getRequiredScopes();

  // Get user info from session
  const userEmail = session.email || "Unknown User";

  return {
    shop,
    userEmail,
    consentStatus,
    requiredScopes,
  };
};

export const action = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;
  const userEmail = session.email || "Unknown User";

  const formData = await request.formData();
  const action = formData.get("action");

  if (action === "accept") {
    // Record consent
    await recordConsent(shop, userEmail, "read_customers, read_orders");

    // Redirect to main app after consent
    return redirect("/app");
  }

  return { error: "Invalid action" };
};

export default function ConsentPage() {
  const { shop, userEmail, consentStatus, requiredScopes } =
    useLoaderData();
  const fetcher = useFetcher();
  const [hasAccepted, setHasAccepted] = useState(false);

  const isSubmitting = fetcher.state === "submitting";
  const alreadyConsented = consentStatus?.hasConsented;

  const handleAccept = () => {
    if (!hasAccepted) {
      return;
    }
    fetcher.submit({ action: "accept" }, { method: "POST" });
  };

  if (alreadyConsented) {
    return (
      <s-page heading="Permissions Granted">
        <s-section>
          <s-stack direction="block" gap="base">
            <s-banner tone="success">
              <s-paragraph>
                You have already granted the required permissions for this app.
              </s-paragraph>
            </s-banner>

            <s-box
              padding="base"
              borderWidth="base"
              borderRadius="base"
              background="subdued"
            >
              <s-stack direction="block" gap="tight">
                <s-paragraph>
                  <s-text fontWeight="semibold">Consented by:</s-text>{" "}
                  {consentStatus.consentedBy}
                </s-paragraph>
                <s-paragraph>
                  <s-text fontWeight="semibold">Consented on:</s-text>{" "}
                  {new Date(consentStatus.consentedAt).toLocaleDateString()}
                </s-paragraph>
                <s-paragraph>
                  <s-text fontWeight="semibold">Version:</s-text>{" "}
                  {consentStatus.consentVersion}
                </s-paragraph>
              </s-stack>
            </s-box>

            <s-button href="/app" variant="primary">
              Go to App
            </s-button>
          </s-stack>
        </s-section>
      </s-page>
    );
  }

  return (
    <s-page heading="App Permission Request">
      <s-section>
        <s-stack direction="block" gap="large">
          <s-banner tone="info">
            <s-paragraph>
              This app requires access to customer and order information to
              provide its services. Please review the permissions below and
              accept to continue.
            </s-paragraph>
          </s-banner>

          <s-box
            padding="base"
            borderWidth="base"
            borderRadius="base"
            background="subdued"
          >
            <s-stack direction="block" gap="tight">
              <s-paragraph>
                <s-text fontWeight="semibold">Store:</s-text> {shop}
              </s-paragraph>
              <s-paragraph>
                <s-text fontWeight="semibold">User:</s-text> {userEmail}
              </s-paragraph>
            </s-stack>
          </s-box>

          <s-section heading="Permissions Required">
            <s-stack direction="block" gap="base">
              {requiredScopes.map((scopeInfo) => (
                <s-box
                  key={scopeInfo.scope}
                  padding="base"
                  borderWidth="base"
                  borderRadius="base"
                >
                  <s-stack direction="block" gap="tight">
                    <s-heading>{scopeInfo.title}</s-heading>
                    <s-paragraph>{scopeInfo.description}</s-paragraph>
                    <s-paragraph>
                      <s-text fontWeight="semibold">Why we need this:</s-text>{" "}
                      {scopeInfo.reason}
                    </s-paragraph>
                  </s-stack>
                </s-box>
              ))}
            </s-stack>
          </s-section>

          <s-section heading="Data Privacy Notice">
            <s-stack direction="block" gap="base">
              <s-paragraph>
                By granting these permissions, you authorize this app to access
                the customer and order data specified above. This data will be
                used solely for the purposes described.
              </s-paragraph>
              <s-paragraph>
                We are committed to protecting your data and will handle it in
                accordance with applicable privacy laws and regulations.
              </s-paragraph>

              <s-checkbox
                checked={hasAccepted}
                onChange={(e) => setHasAccepted(e.target.checked)}
              >
                I understand and accept these permissions and have the authority
                to grant them on behalf of this store
              </s-checkbox>
            </s-stack>
          </s-section>

          <s-stack direction="inline" gap="base">
            <s-button
              onClick={handleAccept}
              variant="primary"
              disabled={!hasAccepted || isSubmitting}
              {...(isSubmitting ? { loading: true } : {})}
            >
              Accept and Continue
            </s-button>
          </s-stack>
        </s-stack>
      </s-section>
    </s-page>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};

