import React, { useCallback, useEffect, useState } from "react";
import * as anchor from "@coral-xyz/anchor";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import { useConnection, useAnchorWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { getProgram, PROGRAM_ID } from "./anchorClient";

function App() {
  const [counter, setCounter] = useState<number | null>(null);
  const [counterPda, setCounterPda] = useState<PublicKey | null>(null);

  // Wallet + connection hooks
  const wallet = useAnchorWallet();
  const { connection } = useConnection();

  // Derive PDA
  const getCounterPda = useCallback(async () => {
    if (!wallet) return null;

    const [pda] = PublicKey.findProgramAddressSync(
      [Buffer.from("counter"), wallet.publicKey.toBuffer()],
      PROGRAM_ID
    );

    setCounterPda(pda);
    return pda;
  }, [wallet]);

  // Initialize counter
  const initializeCounter = useCallback(async () => {
    if (!wallet) return;
    const program = getProgram(connection, wallet as anchor.Wallet);

    const pda = await getCounterPda();
    if (!pda) return;

    await program.methods
      .initialize()
      .accounts({
        counter_project: pda,
        user: wallet.publicKey,
        system_program: SystemProgram.programId,
      })
      .rpc();

    const account = await program.account.counterProject.fetch(pda);
    setCounter(account.count.toNumber());
  }, [wallet, connection, getCounterPda]);

  // Increment counter
  const incrementCounter = useCallback(async () => {
    if (!wallet || !counterPda) return;
    const program = getProgram(connection, wallet as anchor.Wallet);

    await program.methods
      .increment()
      .accounts({
        counter_project: counterPda,
        system_program: SystemProgram.programId,
      })
      .rpc();

    const account = await program.account.counterProject.fetch(counterPda);
    setCounter(account.count.toNumber());
  }, [wallet, connection, counterPda]);

  // Decrement counter
  const decrementCounter = useCallback(async () => {
    if (!wallet || !counterPda) return;
    const program = getProgram(connection, wallet as anchor.Wallet);

    await program.methods
      .decrement()
      .accounts({
        counter_project: counterPda,
        system_program: SystemProgram.programId,
      })
      .rpc();

    const account = await program.account.counterProject.fetch(counterPda);
    setCounter(account.count.toNumber());
  }, [wallet, connection, counterPda]);

  // Load existing counter if initialized
  useEffect(() => {
    const loadCounter = async () => {
      if (!wallet) return;
      const program = getProgram(connection, wallet as anchor.Wallet);
      const pda = await getCounterPda();
      if (!pda) return;

      try {
        const account = await program.account.counterProject.fetch(pda);
        setCounter(account.count.toNumber());
      } catch (err) {
        console.log("Counter not initialized yet");
      }
    };

    loadCounter();
  }, [wallet, connection, getCounterPda]);

  return (
    <div style={{ padding: 20 }}>
      <WalletMultiButton />
      {wallet && (
        <div>
          <h2>Counter: {counter !== null ? counter : "Not initialized"}</h2>
          <button onClick={initializeCounter} disabled={counter !== null}>
            Initialize Counter
          </button>
          <button onClick={incrementCounter} disabled={counter === null}>
            Increment Counter
          </button>
          <button onClick={decrementCounter} disabled={counter === null}>
            Decrement Counter
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
