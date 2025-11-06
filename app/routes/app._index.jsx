import { useLoaderData, redirect } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { hasConsented } from "../consent.server";

export const loader = async ({ request }) => {
  const { session, admin } = await authenticate.admin(request);
  const shop = session.shop;

  // Check if shop has consented to PII access
  const consented = await hasConsented(shop);

  // If not consented, redirect to consent page
  if (!consented) {
    return redirect("/app/consent");
  }

  // Fetch customer data using GraphQL
  let customers = [];
  let stats = {
    totalCustomers: 0,
    totalOrders: 0,
  };

  try {
    const customersResponse = await admin.graphql(
      `#graphql
        query getCustomers {
          customers(first: 10) {
            edges {
              node {
                id
                displayName
                email
                phone
                numberOfOrders
                createdAt
              }
            }
            pageInfo {
              hasNextPage
              hasPreviousPage
            }
          }
        }`,
    );

    const customersData = await customersResponse.json();
    customers = customersData.data?.customers?.edges || [];

    // Calculate stats from customer data
    stats = {
      totalCustomers: customers.length,
      totalOrders: customers.reduce(
        (sum, c) => sum + (c.node.numberOfOrders || 0),
        0,
      ),
    };
  } catch (error) {
    console.error("Error fetching customer data:", error);
  }

  return {
    customers,
    stats,
    shop,
  };
};


export default function Index() {
  const { customers, stats, shop } = useLoaderData();

  return (
    <s-page heading="Customer Insights Dashboard">
      <s-section>
        <s-stack direction="block" gap="large">
          <s-banner tone="success">
            <s-paragraph>
              You have successfully granted permissions to access customer and
              order data. Below is a summary of your store&apos;s customer
              information.
            </s-paragraph>
          </s-banner>

          <s-stack direction="inline" gap="base">
            <s-box
              padding="base"
              borderWidth="base"
              borderRadius="base"
              background="subdued"
              style={{ flex: 1 }}
            >
              <s-stack direction="block" gap="tight">
                <s-text fontWeight="semibold">Total Customers</s-text>
                <s-heading>{stats.totalCustomers}</s-heading>
              </s-stack>
            </s-box>

            <s-box
              padding="base"
              borderWidth="base"
              borderRadius="base"
              background="subdued"
              style={{ flex: 1 }}
            >
              <s-stack direction="block" gap="tight">
                <s-text fontWeight="semibold">Total Orders</s-text>
                <s-heading>{stats.totalOrders}</s-heading>
              </s-stack>
            </s-box>
          </s-stack>

          <s-section heading="Recent Customers">
            {customers.length === 0 ? (
              <s-banner tone="info">
                <s-paragraph>
                  No customers found in your store yet. This data will appear
                  once you have customers.
                </s-paragraph>
              </s-banner>
            ) : (
              <s-stack direction="block" gap="base">
                {customers.map(({ node: customer }) => (
                  <s-box
                    key={customer.id}
                    padding="base"
                    borderWidth="base"
                    borderRadius="base"
                  >
                    <s-stack direction="block" gap="tight">
                      <s-stack direction="inline" gap="base">
                        <s-heading>
                          {customer.displayName || "Anonymous"}
                        </s-heading>
                      </s-stack>
                      <s-stack direction="block" gap="extra-tight">
                        {customer.email && (
                          <s-paragraph>
                            <s-text fontWeight="semibold">Email:</s-text>{" "}
                            {customer.email}
                          </s-paragraph>
                        )}
                        {customer.phone && (
                          <s-paragraph>
                            <s-text fontWeight="semibold">Phone:</s-text>{" "}
                            {customer.phone}
                          </s-paragraph>
                        )}
                        <s-paragraph>
                          <s-text fontWeight="semibold">Orders:</s-text>{" "}
                          {customer.numberOfOrders || 0}
                        </s-paragraph>
                        <s-paragraph>
                          <s-text fontWeight="semibold">Customer since:</s-text>{" "}
                          {new Date(customer.createdAt).toLocaleDateString()}
                        </s-paragraph>
                      </s-stack>
                    </s-stack>
                  </s-box>
                ))}
              </s-stack>
            )}
          </s-section>
        </s-stack>
      </s-section>

      <s-section slot="aside" heading="About This App">
        <s-paragraph>
          This app accesses customer and order data with your explicit consent
          to provide insights and analytics for your store.
        </s-paragraph>
        <s-paragraph>
          <s-text fontWeight="semibold">Store:</s-text> {shop}
        </s-paragraph>
        <s-paragraph>
          <s-link href="/app/consent">View Permissions</s-link>
        </s-paragraph>
      </s-section>

      <s-section slot="aside" heading="Data Privacy">
        <s-paragraph>
          Your customer data is protected and used only for the purposes you
          have authorized. We follow industry best practices for data security.
        </s-paragraph>
      </s-section>
    </s-page>
  );
}

export const headers = (headersArgs) => {
  return boundary.headers(headersArgs);
};
