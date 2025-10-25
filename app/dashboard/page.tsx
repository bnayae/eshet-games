import { requireAuth, isParent } from "@/lib/auth-utils";
import { redirect } from "next/navigation";

const DashboardPage = async () => {
  const session = await requireAuth();

  // Route based on user role
  if (isParent(session.user.role)) {
    redirect("/dashboard/parent");
  } else {
    redirect("/dashboard/child");
  }
};

export default DashboardPage;
