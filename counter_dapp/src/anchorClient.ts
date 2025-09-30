// src/anchorClient.ts
import * as anchor from "@coral-xyz/anchor";
import type { Idl, Program, AnchorProvider, Wallet } from "@coral-xyz/anchor";
import idl from "./idl/counter_project.json";
import { PublicKey, Connection } from "@solana/web3.js";

export const PROGRAM_ID = new PublicKey("CHhmJcQ7hSxYnaaF9wVzerttzuyEvhieys99zQ7hc138");

export function getProvider(connection: Connection, wallet: Wallet): AnchorProvider {
  return new anchor.AnchorProvider(connection, wallet, {
    preflightCommitment: "processed",
  });
}

export function getProgram(connection: Connection, wallet: Wallet): Program {
  const provider = getProvider(connection, wallet);

  // ✅ Correct: pass idl, programId, and provider
  return new anchor.Program(idl as Idl, provider);
}
