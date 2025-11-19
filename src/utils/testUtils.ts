import jwt from "jsonwebtoken";

export const generateTestToken = (id: string, role: string) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET || "testsecret");