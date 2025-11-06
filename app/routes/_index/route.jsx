import { redirect } from "react-router";

export const loader = async ({ request }) => {
  const url = new URL(request.url);
  
  // This is an embedded-only app, always redirect to /app
  throw redirect(`/app?${url.searchParams.toString()}`);
};

// No component needed since we always redirect
export default function Index() {
  return null;
}
