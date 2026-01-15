"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminContentIndex() {
  const router = useRouter();

  useEffect(() => {
    router.push("/admin/content/hero");
  }, [router]);

  return null;
}
