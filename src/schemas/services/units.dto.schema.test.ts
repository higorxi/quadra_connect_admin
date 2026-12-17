import { describe, expect, it } from "vitest";
import { CreateUnitSchema } from "./units.dto.schema";

const base = {
  categoryId: "756e6974-0000-4000-8000-000000000001",
  name: "Quadra 1",
  description: null,
  address: "Rua das Flores, 10",
  city: "Anápolis",
  state: "GO",
  pricePerHour: 100,
};

describe("CreateUnitSchema - horário de funcionamento", () => {
  it("aceita abertura e fechamento válidos", () => {
    const unit = CreateUnitSchema.parse({ ...base, openTime: "08:00", closeTime: "22:00" });
    expect(unit).toMatchObject({ openTime: "08:00", closeTime: "22:00" });
  });

  it("campos vazios viram null (quadra sem horário)", () => {
    const unit = CreateUnitSchema.parse({ ...base, openTime: "", closeTime: "" });
    expect(unit.openTime).toBeNull();
    expect(unit.closeTime).toBeNull();
  });

  it("recusa só um dos horários", () => {
    expect(CreateUnitSchema.safeParse({ ...base, openTime: "08:00", closeTime: "" }).success).toBe(false);
  });

  it("recusa fechamento antes da abertura", () => {
    const result = CreateUnitSchema.safeParse({ ...base, openTime: "22:00", closeTime: "08:00" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["closeTime"]);
  });

  it("fechamento 00:00 = meia-noite", () => {
    expect(CreateUnitSchema.safeParse({ ...base, openTime: "18:00", closeTime: "00:00" }).success).toBe(true);
  });
});
