import type { Metadata } from "next";
import { ForgotForm } from "@/client/account-forms";
import { Gate } from "@/site/frame";
export const metadata: Metadata = { title: "Reset your password" };
export default function Page() { return <Gate title="Reset your password"><ForgotForm /></Gate>; }
