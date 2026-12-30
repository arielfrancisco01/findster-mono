"use client";

import { EmailsTab } from "@/components/admin/emails-tab";
import { SettingsTab } from "@/components/admin/settings-tab";
import { TypesTab } from "@/components/admin/types-tab";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminConfiguracoesPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold md:text-3xl">Configurações</h1>
        <p className="text-muted-foreground">
          Regras da plataforma, tipos de documento e envio de emails.
        </p>
      </div>
      <Tabs defaultValue="definicoes" className="space-y-4">
        <TabsList>
          <TabsTrigger value="definicoes">Definições</TabsTrigger>
          <TabsTrigger value="tipos">Tipos e perguntas</TabsTrigger>
          <TabsTrigger value="emails">Emails</TabsTrigger>
        </TabsList>
        <TabsContent value="definicoes">
          <SettingsTab />
        </TabsContent>
        <TabsContent value="tipos">
          <TypesTab />
        </TabsContent>
        <TabsContent value="emails">
          <EmailsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
