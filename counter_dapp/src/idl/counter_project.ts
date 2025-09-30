import type { Idl } from "@coral-xyz/anchor";
import idl from "./counter_project.json";

export type CounterProject = typeof idl & Idl;
export { idl };
