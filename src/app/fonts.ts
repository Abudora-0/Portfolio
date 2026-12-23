import { Anek_Latin, Kalam, Lalezar } from "next/font/google";

/** Sign painter's lettering. */
export const lalezar = Lalezar({ weight: "400", subsets: ["latin"], variable: "--font-sign", display: "swap" });

/** Everything that has to be read. The width axis does the condensed board lettering. */
export const anek = Anek_Latin({ subsets: ["latin"], axes: ["wdth"], variable: "--font-text", display: "swap" });

/** Ballpoint on the cash memos. */
export const kalam = Kalam({ weight: "400", subsets: ["latin"], variable: "--font-hand", display: "swap", preload: false });
