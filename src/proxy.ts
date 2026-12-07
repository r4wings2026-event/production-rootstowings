import type { NextRequest } from "next/server";
import { updateAdminSession } from "@/lib/supabase/session";

export async function proxy(request: NextRequest) {
  return updateAdminSession(request);
}

export const config = {
  matcher: ["/admin/:path*"],
};
