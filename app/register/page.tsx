"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Building2, Mail, Lock, User, Loader2 } from "lucide-react";
import { signIn } from "next-auth/react";
import { AuthShell, AuthField, AuthError } from "@/components/AuthShell";
import { Button } from "@/components/ui/button";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, organizationName }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Erreur lors de l'inscription.");
        setIsLoading(false);
        return;
      }

      // Connexion automatique après l'inscription
      const signInRes = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (signInRes?.error) {
        router.push("/login");
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Une erreur inattendue est survenue.");
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      title="Créer un compte"
      subtitle={<>Déjà inscrit ? <Link href="/login" className="font-semibold text-primary hover:underline">Se connecter</Link></>}
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        {error && <AuthError message={error} />}
        <AuthField
          id="name" label="Nom complet" icon={User} required autoComplete="name"
          value={name} onChange={(e) => setName(e.target.value)} placeholder="Jean Kamga"
        />
        <AuthField
          id="organizationName" label="Nom de l'organisation" icon={Building2} required autoComplete="organization"
          value={organizationName} onChange={(e) => setOrganizationName(e.target.value)} placeholder="Université, entreprise…"
        />
        <AuthField
          id="email" label="Adresse email" icon={Mail} type="email" required autoComplete="email"
          value={email} onChange={(e) => setEmail(e.target.value)} placeholder="vous@organisation.com"
        />
        <AuthField
          id="password" label="Mot de passe" icon={Lock} type="password" required autoComplete="new-password" minLength={8}
          value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
          hint="8 caractères minimum."
        />
        <Button type="submit" size="lg" disabled={isLoading} className="h-11 w-full">
          {isLoading && <Loader2 className="animate-spin" aria-hidden />}
          {isLoading ? "Création du compte…" : "Créer mon compte"}
        </Button>
      </form>
    </AuthShell>
  );
}
