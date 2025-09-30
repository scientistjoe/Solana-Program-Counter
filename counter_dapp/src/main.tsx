// src/index.tsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

//  Wallet imports
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-wallets";


import "@solana/wallet-adapter-react-ui/styles.css";

const root = ReactDOM.createRoot(document.getElementById("root") as HTMLElement);


const endpoint = "https://api.devnet.solana.com";

const wallets = [new PhantomWalletAdapter()];

root.render(
  <React.StrictMode>
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <App />
        </WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  </React.StrictMode>
);
