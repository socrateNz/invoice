"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { KeyRound, Copy, RefreshCw } from "lucide-react";
import { resetUserPassword } from "@/lib/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

function generatePassword(length = 12) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%";
  const values = new Uint32Array(length);
  crypto.getRandomValues(values);
  return Array.from(values, (v) => chars[v % chars.length]).join("");
}

export function ResetPasswordDialog({
  userId,
  userLabel,
}: {
  userId: string;
  userLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      setPassword(generatePassword());
      setError(null);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(password);
      toast.success("Mot de passe copié");
    } catch {
      toast.error("Impossible de copier");
    }
  };

  const submit = () => {
    setError(null);
    startTransition(async () => {
      try {
        const res = await resetUserPassword(userId, password);
        if (!res.ok) {
          setError(res.error);
          return;
        }
        toast.success(`Mot de passe réinitialisé pour ${userLabel}`);
        setOpen(false);
      } catch {
        setError("Une erreur est survenue.");
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <KeyRound />
        Réinitialiser
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Réinitialiser le mot de passe</DialogTitle>
          <DialogDescription>
            Définissez un nouveau mot de passe pour <strong>{userLabel}</strong>.
            Communiquez-le à l&apos;utilisateur de façon sécurisée.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nouveau mot de passe"
              autoComplete="new-password"
              aria-invalid={!!error}
              className="font-mono"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setPassword(generatePassword())}
              title="Générer"
            >
              <RefreshCw />
            </Button>
            <Button type="button" variant="outline" size="icon" onClick={copy} title="Copier">
              <Copy />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">8 caractères minimum.</p>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Annuler</DialogClose>
          <Button onClick={submit} disabled={isPending || password.trim().length < 8}>
            {isPending ? "Enregistrement..." : "Réinitialiser"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
