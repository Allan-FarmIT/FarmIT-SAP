import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const buf = await scryptAsync(password, salt, 64);
  return `${buf.toString("hex")}.${salt}`;
}

async function main() {
  try {
    const password = "admin123";
    const hashed = await hashPassword(password);
    console.log("Hashed password for admin123:", hashed);
  } catch (error) {
    console.error("Error:", error);
  }
}

main();