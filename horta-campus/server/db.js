import { Database } from "bun:sqlite";

export const db = new Database("horta.sqlite", { create: true });

db.run("PRAGMA foreign_keys = ON;");