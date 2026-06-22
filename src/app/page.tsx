import { redirect } from "next/navigation";

export default function HomePage() {
  // Redireciona a raiz do site para o dashboard (que já é protegido)
  redirect("/dashboard");
}
