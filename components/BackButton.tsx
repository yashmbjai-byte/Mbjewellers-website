"use client";
import { useRouter } from "next/navigation";
export default function BackButton({ fallback = "/" }: { fallback?: string }) {
  const router = useRouter();
  return <button className="back-btn" onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}>← Back</button>;
}
