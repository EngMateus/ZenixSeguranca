import { describe, it, expect } from "vitest";
import { validateCPF, validatePhone, validateEmail, validateBirthDate, validateState } from "./validation";

describe("Validation Functions", () => {
  describe("validateCPF", () => {
    it("should validate a correct CPF", () => {
      expect(validateCPF("11144477735")).toBe(true);
    });

    it("should reject an invalid CPF", () => {
      expect(validateCPF("11111111111")).toBe(false);
    });

    it("should reject CPF with wrong length", () => {
      expect(validateCPF("111444777")).toBe(false);
    });

    it("should accept formatted CPF (removes non-numeric)", () => {
      // A função remove caracteres não numéricos, então CPF formatado é aceito
      expect(validateCPF("111.444.777-35")).toBe(validateCPF("11144477735"));
    });
  });

  describe("validatePhone", () => {
    it("should validate a correct phone number with 11 digits", () => {
      expect(validatePhone("11999999999")).toBe(true);
    });

    it("should validate a correct phone number with 10 digits", () => {
      expect(validatePhone("1133333333")).toBe(true);
    });

    it("should reject phone with less than 10 digits", () => {
      expect(validatePhone("119999999")).toBe(false);
    });

    it("should reject phone with more than 11 digits", () => {
      expect(validatePhone("119999999999")).toBe(false);
    });

    it("should accept formatted phone (removes non-numeric)", () => {
      // A função remove caracteres não numéricos, então telefone formatado é aceito
      expect(validatePhone("(11) 99999-9999")).toBe(true);
    });
  });

  describe("validateEmail", () => {
    it("should validate a correct email", () => {
      expect(validateEmail("test@example.com")).toBe(true);
    });

    it("should reject email without @", () => {
      expect(validateEmail("testexample.com")).toBe(false);
    });

    it("should reject email without domain", () => {
      expect(validateEmail("test@")).toBe(false);
    });

    it("should reject empty email", () => {
      expect(validateEmail("")).toBe(false);
    });
  });

  describe("validateBirthDate", () => {
    it("should validate a birth date of someone over 18", () => {
      const date = new Date();
      date.setFullYear(date.getFullYear() - 25);
      expect(validateBirthDate(date)).toBe(true);
    });

    it("should reject a birth date of someone under 18", () => {
      const date = new Date();
      date.setFullYear(date.getFullYear() - 15);
      expect(validateBirthDate(date)).toBe(false);
    });

    it("should reject a future birth date", () => {
      const date = new Date();
      date.setFullYear(date.getFullYear() + 1);
      expect(validateBirthDate(date)).toBe(false);
    });
  });

  describe("validateState", () => {
    it("should validate a correct state code", () => {
      expect(validateState("SP")).toBe(true);
      expect(validateState("RJ")).toBe(true);
      expect(validateState("MG")).toBe(true);
    });

    it("should reject an invalid state code", () => {
      expect(validateState("XX")).toBe(false);
      expect(validateState("ABC")).toBe(false);
    });

    it("should accept lowercase state code (converts to uppercase)", () => {
      // A função converte para uppercase, então lowercase é aceito
      expect(validateState("sp")).toBe(true);
      expect(validateState("rj")).toBe(true);
    });
  });
});
