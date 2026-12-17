import { z } from "zod";

// "HH:mm" vindo do <input type="time">; vazio = sem horário definido
const time = z.preprocess(
  (value) => (value === "" ? null : value),
  z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use o formato HH:mm").nullable().optional(),
);

export const CreateUnitSchema = z.object({
  categoryId: z.string().uuid(),
  name: z.string().min(3),
  description: z.string().nullable(),
  address: z.string().min(5),
  city: z.string().min(2),
  state: z.string().length(2),
  pricePerHour: z.coerce.number().min(0, "O preço deve ser maior que 0"),
  bailValue: z.coerce.number().min(0).nullable().optional(),
  requiresConfirmation: z.boolean().default(false),
  openTime: time,
  closeTime: time,
}).superRefine((unit, ctx) => {
  if (!unit.openTime && !unit.closeTime) return;
  if (!unit.openTime || !unit.closeTime) {
    ctx.addIssue({
      code: "custom",
      path: [unit.openTime ? "closeTime" : "openTime"],
      message: "Informe abertura e fechamento",
    });
  } else if (unit.closeTime !== "00:00" && unit.closeTime <= unit.openTime) {
    // "HH:mm" com zero à esquerda: comparar texto = comparar horário; "00:00" no fechamento = meia-noite
    ctx.addIssue({ code: "custom", path: ["closeTime"], message: "O fechamento deve ser depois da abertura" });
  }
});

export type CreateUnitDTO = z.infer<typeof CreateUnitSchema>;

export interface Unit extends CreateUnitDTO {
  id: string;
  createdAt: string;
  updatedAt: string;
}