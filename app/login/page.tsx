/* ────────── imports ────────── */
import LoginForm from "@/components/auth/LoginForm";
import "@/components/owner/owner-login.css";
export default function LoginPage({searchParams}:{searchParams:{next?:string}}) {
  return <LoginForm ownerMode={searchParams.next==="/owner"}/>;
}
