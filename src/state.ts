import { createInterface, type Interface } from "readline";
import { getCommands } from "./commands.js";

export type CLICommand = {
  name: string;
  description: string;
  call: (state: State, ...args: string[]) => Promise<void>;
};

export type CacheEntry<T> = {
  timestamp: number;
  idORname?: string;
  limit?: number;
  offset?: number;
  data: Map<string, T>;
};

export type GlobalVariables = {
  tFc_HARD: number;
  tFc_MEM: number;
  isinArea: string;
  caughtPokemon: string[];
}

export type State = {
  readline: Interface;
  commands: Record<string, CLICommand>;
  cache: Record<string, CacheEntry<any>>;
  globalVariables: GlobalVariables;
};


export function initState() {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: "\npokedex > ",
  });

  return {
    readline: rl,
    commands: getCommands(),
    cache: {},
    globalVariables: {
      tFc_HARD: 1000 * 60 * 60 * 24 * 30 * 6, // time frame of cache on hard disk: 6 months
      tFc_MEM: 1000 * 60 * 60 * 24 * 2, // time frame of cache in memory: 2 days
      isinArea: "",
      caughtPokemon: [],
    },
  };
}