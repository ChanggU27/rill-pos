import { revalidatePath } from "next/cache";

export function revalidateDashboard() {
  revalidatePath("/dashboard", "layout");
}
export function verifyAdminPin(pin: string): boolean {
  const adminPin = process.env.ADMIN_PIN;
  return Boolean(adminPin && pin && pin.trim() === adminPin.trim());
}
