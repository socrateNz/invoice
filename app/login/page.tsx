"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, Loader2 } from "lucide-react";
import { AuthShell, AuthField, AuthError } from "@/components/AuthShell";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Email ou mot de passe incorrect.");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Une erreur inattendue est survenue.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      title="Bon retour"
      subtitle={<>Pas encore de compte ? <Link href="/register" className="font-semibold text-primary hover:underline">Créer un compte</Link></>}
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        {error && <AuthError message={error} />}
        <AuthField
          id="email" label="Adresse email" icon={Mail} type="email" required autoComplete="email"
          value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@organisation.com"
        />
        <AuthField
          id="password" label="Mot de passe" icon={Lock} type="password" required autoComplete="current-password"
          value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
        />
        <Button type="submit" size="lg" disabled={isLoading} className="h-11 w-full">
          {isLoading && <Loader2 className="animate-spin" aria-hidden />}
          {isLoading ? "Connexion…" : "Se connecter"}
        </Button>
        <p className="text-center text-xs text-muted-foreground">
          Mot de passe oublié ? Contactez l&apos;administrateur de la plateforme.
        </p>
      </form>
    </AuthShell>
  );
}
