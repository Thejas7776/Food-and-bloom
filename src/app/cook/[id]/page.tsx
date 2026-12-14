import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { CookRecipePage } from "@/components/cook-recipe-page";

export default function CookPage() {
  return <Suspense fallback={<div className="empty-note">Opening your recipe...</div>}><AppShell><CookRecipePage /></AppShell></Suspense>;
}