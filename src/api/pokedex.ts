import { State } from "../state.js";

export async function pokedex(state: State): Promise<void> {
    console.log("Pokedex function ... \n");

    console.log("Caught Pokemon: ", state.globalVariables.caughtPokemon.join(", "));
    console.log("\n --- \n");
} 