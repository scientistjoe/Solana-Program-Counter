import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { CounterProject } from "../target/types/counter_project";
import { PublicKey } from "@solana/web3.js";
import {assert} from "chai";

describe("counter_project", () => {
  // Configure the client to use the local cluster.
 const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.CounterProject as Program<CounterProject>;

  const counterAccount = anchor.web3.Keypair.generate();

  it("Is initialized!", async () => {
    // Add your test here.
    const tx = await program.methods
    .initialize()
    .accounts({
      counterProject:counterAccount.publicKey,
    user:provider.wallet.publicKey,
    systemProgram:anchor.web3.SystemProgram.programId,})
    .signers([counterAccount])
   .rpc()

    ;
    console.log("Your transaction signature", tx);

    const account = await program.account.counterProject.fetch(counterAccount.publicKey);
    assert.equal(account.count.toNumber(),0,"counter should start at 0");
    console.log('Counter value after installation',account.count.toString())
    });

    //for increment data
    it("increments the counter", async () => {
      // Add your test here.
      const tx = await program.methods
      .increment()
      .accounts({
        counterProject:counterAccount.publicKey,
        systemProgram:anchor.web3.SystemProgram.programId,
      })
     .rpc()

      const tx2 = await program.methods
      .increment()
      .accounts({
        counterProject:counterAccount.publicKey,
        systemProgram:anchor.web3.SystemProgram.programId,
      })
     .rpc()


     const account = await program.account.counterProject.fetch(counterAccount.publicKey);
    assert.equal(account.count.toNumber(), 2, "counter should increment to 2");
    console.log("Counter value after increment", account.count.toString());
  });

  it("decrements the counter", async () => {
    const tx = await program.methods
    .decrement()
    .accounts({counterProject:counterAccount.publicKey,
        systemProgram:anchor.web3.SystemProgram.programId,
      }).rpc()

      
      const account = await program.account.counterProject.fetch(counterAccount.publicKey);
      assert.equal(account.count.toNumber(),1, "counter should decrement to 1")


    
    
  });

})