import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Route Matcher admin và staff
const isAdminRoute = createRouteMatcher(["/admin(.*)"]);
const isStaffRoute = createRouteMatcher(["/staff(.*)"]);

export default clerkMiddleware(async (auth, req) => {
    // lấy thông tin phân quyền hiện tại
    const { userId, sessionClaims } = await auth();

    const metadata = (sessionClaims as any)?.metadata || (sessionClaims as any)?.publicMetadata;
    const role = metadata?.role || "user"; // Mặc định là user

    /*
    //bảo vệ URL Admin
    if (isAdminRoute(req)) {
      if (!userId) {
        const signInUrl = new URL("/sign-in", req.url);
        return NextResponse.redirect(signInUrl);
      }
      if (role !== "admin") {
        return NextResponse.redirect(new URL("/", req.url));
      }
    }
  
    //Staff
    if (isStaffRoute(req)) {
      if (!userId) {
        const signInUrl = new URL("/sign-in", req.url);
        return NextResponse.redirect(signInUrl);
      }
      if (role !== "staff" && role !== "admin") { // Cho phép admin có thể truy cập luôn màn staff
        return NextResponse.redirect(new URL("/", req.url));
      }
    }
    */

    return NextResponse.next();
});

export const config = {
    matcher: [
        // Skip Next.js internals and all static files, unless found in search params
        '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
        // Always run for API routes
        '/(api|trpc)(.*)',
    ],
};
