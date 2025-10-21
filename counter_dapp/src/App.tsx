import { useCallback, useEffect, useState } from "react";
import * as anchor from "@coral-xyz/anchor";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import { useConnection, useAnchorWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { getProgram, PROGRAM_ID } from "./anchorClient";

function App() {
  console.log("App component rendered");
  const [counter, setCounter] = useState<number | null>(null);
  const [counterPda, setCounterPda] = useState<PublicKey | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Wallet + connection hooks
  const wallet = useAnchorWallet();
  const { connection } = useConnection();

  console.log("Wallet:", wallet?.publicKey.toBase58()); 

  // Derive PDA
  const getCounterPda = useCallback(async () => {
    if (!wallet) return null;

    const [pda] = PublicKey.findProgramAddressSync(
      [Buffer.from("counter")],
      PROGRAM_ID
    );

    console.log("Derived PDA:", pda.toBase58());

    setCounterPda(pda);
    return pda;
  }, [wallet]);

  // Check if counter is initialized
  const checkCounterExists = useCallback(async (pda: PublicKey) => {
    if (!wallet) return false;
    
    try {
      const program = getProgram(connection, wallet as anchor.Wallet);
      await (program.account as any).counterProject.fetch(pda);
      return true;
    } catch (err) {
      return false;
    }
  }, [wallet, connection]);

  // Initialize counter
  const initializeCounter = useCallback(async () => {
    if (!wallet) return;
    setIsLoading(true);

    try {
      const program = getProgram(connection, wallet as anchor.Wallet);
      const pda = await getCounterPda();
      if (!pda) return;

      // Check if already initialized
      const exists = await checkCounterExists(pda);
      if (exists) {
        console.log("Counter already initialized");
        alert("Counter is already initialized!");
        const account = await (program.account as any).counterProject.fetch(pda);
        setCounter(account.count.toNumber());
        return;
      }

      console.log("Initializing counter...");
      const tx = await program.methods
        .initialize()
        .accounts({
          counterProject: pda,
          user: wallet.publicKey,
          systemProgram: SystemProgram.programId,
        })
        .rpc({
          skipPreflight: false,
          commitment: "confirmed",
        });

      console.log("Initialize transaction signature:", tx);

      // Wait a bit for transaction to be confirmed
      await new Promise(resolve => setTimeout(resolve, 1000));

      const account = await (program.account as any).counterProject.fetch(pda);
      setCounter(account.count.toNumber());
      console.log("Counter initialized successfully");
    } catch (err: any) {
      console.error("Error initializing counter:", err);
      
      // Better error messages
      if (err.message?.includes("already in use")) {
        alert("Counter already exists!");
      } else if (err.message?.includes("insufficient funds")) {
        alert("Insufficient funds to initialize counter");
      } else {
        alert(`Error: ${err.message || "Unknown error occurred"}`);
      }
    } finally {
      setIsLoading(false);
    }
  }, [wallet, connection, getCounterPda, checkCounterExists]);

  // Increment counter
  const incrementCounter = useCallback(async () => {
    if (!wallet || !counterPda) return;
    setIsLoading(true);
      const program = getProgram(connection, wallet as anchor.Wallet);

    try {

      console.log("Incrementing counter...");
      
      // Get a fresh blockhash to ensure unique transaction
      const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed');
      
      const tx = await program.methods
        .increment()
        .accounts({
          counterProject: counterPda,
          systemProgram: SystemProgram.programId,
        })
        .rpc({
          skipPreflight: true, // Skip preflight to avoid simulation errors
          commitment: "confirmed",
        });

      console.log("Increment transaction signature:", tx);

      // Wait for confirmation
      await connection.confirmTransaction({
        signature: tx,
        blockhash,
        lastValidBlockHeight,
      }, 'confirmed');

      const account = await( program.account as any).counterProject.fetch(counterPda);
      setCounter(account.count.toNumber());
    } catch (err: any) {
      console.error("Error incrementing counter:", err);
      
      // Check if transaction actually succeeded despite error
      try {
        const account = await (program.account as any).counterProject.fetch(counterPda);
        setCounter(account.count.toNumber());
        console.log("Transaction may have succeeded, counter updated");
      } catch {
        alert(`Error: ${err.message || "Unknown error occurred"}`);
      }
    } finally {
      setIsLoading(false);
    }
  }, [wallet, connection, counterPda]);

  // Decrement counter
  const decrementCounter = useCallback(async () => {
    if (!wallet || !counterPda) return;
    setIsLoading(true);

    try {
      const program = getProgram(connection, wallet as anchor.Wallet);

      console.log("Decrementing counter...");
      const tx = await program.methods
        .decrement()
        .accounts({
          counterProject: counterPda,
          systemProgram: SystemProgram.programId,
        })
        .rpc({
          skipPreflight: false,
          commitment: "confirmed",
        });

      console.log("Decrement transaction signature:", tx);

      // Wait a bit for transaction to be confirmed
      await new Promise(resolve => setTimeout(resolve, 500));

      const account = await (program.account as any).counterProject.fetch(counterPda);
      setCounter(account.count.toNumber());
    } catch (err: any) {
      console.error("Error decrementing counter:", err);
      alert(`Error: ${err.message || "Unknown error occurred"}`);
    } finally {
      setIsLoading(false);
    }
  }, [wallet, connection, counterPda]);

  // Load existing counter if initialized
  useEffect(() => {
    const loadCounter = async () => {
      if (!wallet) return;

      const program = getProgram(connection, wallet as anchor.Wallet);
      const pda = await getCounterPda();
      if (!pda) return;

      try {
        const account = await (program.account as any).counterProject.fetch(pda);
        setCounter(account.count.toNumber());
        console.log("Counter loaded:", account.count.toNumber());
      } catch (err) {
        console.log("Counter not initialized yet");
        setCounter(null);
      }
    };

    loadCounter();
  }, [wallet, connection, getCounterPda]);

  return (
    <div style={{ padding: 20 }}>
      <WalletMultiButton />
      {wallet && (
        <div style={{ marginTop: 20 }}>
          <h2>Counter: {counter !== null ? counter : "Not initialized"}</h2>
          <div style={{ display: 'flex', gap: 10 }}>
            <button 
              onClick={initializeCounter} 
              disabled={counter !== null || isLoading}
            >
              {isLoading ? "Processing..." : "Initialize Counter"}
            </button>
            <button 
              onClick={incrementCounter} 
              disabled={counter === null || isLoading}
            >
              {isLoading ? "Processing..." : "Increment Counter"}
            </button>
            <button 
              onClick={decrementCounter} 
              disabled={counter === null || isLoading}
            >
              {isLoading ? "Processing..." : "Decrement Counter"}
            </button>
          </div>
          {counterPda && (
            <p style={{ fontSize: '12px', marginTop: 10, color: '#666' }}>
              Counter PDA: {counterPda.toBase58()}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default App;