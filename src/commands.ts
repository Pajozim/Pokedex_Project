import { commandHelp } from "./command_help.js";
import { commandExit } from "./command_exit.js";
import type { CLICommand } from "./state.js";
import { map } from "./api/map.js";
import { explore } from "./api/explore.js";
import { catchP } from "./api/catch.js";
import { where } from "./api/where.js";
import { inspectP } from "./api/inspect.js";
import { pokedex } from "./api/pokedex.js";

//import type { CLICommand } from "./state.js";

export function getCommands(): Record<string, CLICommand> {
  return {
    help: {
      name: "help",
      description: "Displays a help message",
      call: commandHelp,
    },
    exit: {
      name: "exit",
      description: "Exit the Pokedex",
      call: commandExit,
    },
    map: {
      name: "map",
      description: "map <listcount> - if argument is int, lists the next/previous <listcount> areas; if omitted, it lists 20 areas and the next if commanded again",
      call: map,
    },
    explore: {
      name: "explore",
      description: "explore <area> - lists all details on that area (for now, only pokemon encounters)",
      call: explore,
    },
    catch: {
      name: "catch",
      description: "catch <pokemon> - tries to catch a pokemon",
      call: catchP,
    },
    where: {
      name: "where",
      description: "where <pokemon> - lists all areas where a pokemon can be found",
      call: where,
    },
    inspect: {
      name: "inspect",
      description: "inspect <pokemon> - if you have it in your party, it inspects the details of this pokemon",
      call: inspectP,
    },
    pokedex: {
      name: "pokedex",
      description: "pokedex - lists all pokemons in your party",
      call: pokedex,
    },
  }
};