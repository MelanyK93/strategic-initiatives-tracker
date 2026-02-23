import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { UserPlus, Users, Shield, Mail } from "lucide-react";
import { toast } from "sonner";

export default function ManageUsers() {
  const [email, setEmail] = useState("");
  const queryClient = useQueryClient();

  const { data: currentUser } = useQuery({
    queryKey: ["currentUser"],
    queryFn: () => base44.auth.me(),
  });

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["users"],
    queryFn: () => base44.entities.User.list(),
    enabled: currentUser?.role === "admin",
  });

  const inviteMutation = useMutation({
    mutationFn: async (userEmail) => {
      await base44.users.inviteUser(userEmail, "user");
    },
    onSuccess: () => {
      toast.success("Invitación enviada exitosamente");
      setEmail("");
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => {
      toast.error(error.message || "Error al enviar la invitación");
    },
  });

  const handleInvite = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    inviteMutation.mutate(email.trim());
  };

  if (currentUser && currentUser.role !== "admin") {
    return (
      <div className="min-h-screen bg-slate-50/50 flex items-center justify-center p-6">
        <Card className="p-8 text-center max-w-md">
          <Shield className="w-12 h-12 text-amber-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-800 mb-2">Acceso Restringido</h2>
          <p className="text-sm text-slate-600">Solo los administradores pueden gestionar usuarios.</p>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50/50 p-6">
        <div className="max-w-4xl mx-auto space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
            <Users className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Gestión de Usuarios</h1>
            <p className="text-sm text-slate-500">Invitar y administrar usuarios del sistema</p>
          </div>
        </div>

        {/* Invite Form */}
        <Card className="border-0 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <UserPlus className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-semibold text-slate-800">Invitar Usuario</h2>
          </div>
          <form onSubmit={handleInvite} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email del usuario</Label>
              <Input
                id="email"
                type="email"
                placeholder="usuario@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white"
                required
              />
              <p className="text-xs text-slate-500">
                El usuario recibirá un email de invitación para crear su cuenta.
              </p>
            </div>
            <Button
              type="submit"
              disabled={inviteMutation.isPending || !email.trim()}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              {inviteMutation.isPending ? "Enviando..." : "Enviar Invitación"}
            </Button>
          </form>
        </Card>

        {/* Users List */}
        <Card className="border-0 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-semibold text-slate-800">Usuarios ({users.length})</h2>
          </div>
          <div className="space-y-2">
            {users.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                    <span className="text-sm font-semibold text-indigo-600">
                      {(user.full_name || user.email)[0].toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-800">{user.full_name || "Sin nombre"}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Mail className="w-3 h-3 text-slate-400" />
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </div>
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className={
                    user.role === "admin"
                      ? "bg-violet-50 text-violet-700 border-violet-200"
                      : "bg-slate-50 text-slate-600 border-slate-200"
                  }
                >
                  {user.role === "admin" ? (
                    <>
                      <Shield className="w-3 h-3 mr-1" /> Admin
                    </>
                  ) : (
                    "Usuario"
                  )}
                </Badge>
              </div>
            ))}
            {users.length === 0 && (
              <p className="text-center text-sm text-slate-400 py-8">No hay usuarios aún</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}