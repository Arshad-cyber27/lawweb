import { createFileRoute } from "@tanstack/react-router";
import { AccountForm } from "@/components/account-form";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "Sign in or Create an Account — CJ-RCR" },
    { name: "description", content: "Access CJ-RCR legal intelligence with email, Google, or Lovable." },
    { property: "og:title", content: "Account Access — CJ-RCR" },
    { property: "og:description", content: "Sign in or create your CJ-RCR account." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: AccountForm,
});