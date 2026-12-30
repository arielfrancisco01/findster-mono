"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LoadError, Loading } from "@/components/documents/list-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { errorMessage, fieldErrors } from "@/lib/api/client";
import { getSettings, resetSettings, saveSettings } from "@/lib/api/manage";
import type { SettingGroup } from "@/lib/api/types";

/** Os campos são gerados a partir do que a API descreve (tipo, unidade e limites). */
export function SettingsTab() {
  const queryClient = useQueryClient();
  const [changes, setChanges] = useState<Record<string, string | boolean>>({});
  const list = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: getSettings,
    staleTime: 0,
  });
  const done = (groups: SettingGroup[]) => {
    queryClient.setQueryData(["admin", "settings"], groups);
    setChanges({});
  };
  const save = useMutation({
    mutationFn: () =>
      saveSettings(
        Object.fromEntries(
          Object.entries(changes).map(([k, v]) => [
            k,
            typeof v === "boolean" ? v : Number(v),
          ]),
        ),
      ),
    onSuccess: done,
  });
  const reset = useMutation({
    mutationFn: (keys?: string[]) => resetSettings(keys),
    onSuccess: done,
  });

  if (list.isPending) return <Loading />;
  if (list.isError)
    return (
      <LoadError
        message={errorMessage(list.error)}
        onRetry={() => list.refetch()}
      />
    );
  const errors = fieldErrors(save.error);
  const dirty = Object.keys(changes).length > 0;

  return (
    <div className="space-y-6">
      {list.data.map((group) => (
        <Card key={group.key}>
          <CardHeader>
            <CardTitle className="text-base">{group.label}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {group.items.map((item) => {
              const value =
                changes[item.key] ??
                (typeof item.value === "boolean"
                  ? item.value
                  : String(item.value));
              const error = errors[`values.${item.key}`];
              return (
                <div
                  key={item.key}
                  className="flex flex-wrap items-start justify-between gap-3"
                >
                  <div className="max-w-md">
                    <label htmlFor={item.key} className="text-sm font-medium">
                      {item.label}
                    </label>
                    <p className="text-xs text-muted-foreground">
                      {item.description}
                    </p>
                    {error && (
                      <p role="alert" className="text-xs text-destructive">
                        {error}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {item.type === "bool" ? (
                      <Switch
                        id={item.key}
                        checked={Boolean(value)}
                        onCheckedChange={(v) =>
                          setChanges((c) => ({ ...c, [item.key]: v }))
                        }
                      />
                    ) : (
                      <Input
                        id={item.key}
                        type="number"
                        className="w-28"
                        min={item.min ?? undefined}
                        max={item.max ?? undefined}
                        step={item.type === "float" ? "any" : 1}
                        value={String(value)}
                        onChange={(e) =>
                          setChanges((c) => ({
                            ...c,
                            [item.key]: e.target.value,
                          }))
                        }
                      />
                    )}
                    {item.unit && (
                      <span className="text-xs text-muted-foreground">
                        {item.unit}
                      </span>
                    )}
                    {!item.is_default && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={reset.isPending}
                        onClick={() => reset.mutate([item.key])}
                      >
                        Repor
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      ))}
      {(save.isError || reset.isError) && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage(save.error ?? reset.error)}
        </p>
      )}
      {save.isSuccess && !dirty && (
        <p role="status" className="text-sm text-emerald-700">
          Definições guardadas.
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button
          disabled={
            !dirty || save.isPending || Object.values(changes).includes("")
          }
          onClick={() => save.mutate()}
        >
          Guardar alterações
        </Button>
        <Button
          variant="outline"
          disabled={reset.isPending}
          onClick={() => reset.mutate(undefined)}
        >
          Repor tudo por omissão
        </Button>
      </div>
    </div>
  );
}
