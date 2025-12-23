import { State } from "../state";
import { cache } from "./cache_related.js";
import { intTOfloatW0 } from "../auxiliares.js";
import { stat } from "node:fs";

export async function catchP(state: State, pokemon: string): Promise<void> {
    console.log("Catch function ...\n");

    if (!state.cache[pokemon]) { // if no exist, initialization
        state.cache[pokemon] = {
            timestamp: Date.now(),
            idORname: pokemon, // for now it is only the name
            data: new Map<string, any>(),
        };
    }

    if (state.cache[pokemon] && !state.cache[pokemon].data.size) {
        try {
            state.cache[pokemon].data.set(pokemon, await cache("pokemon", state, pokemon));
        } catch (error) {
            console.log("status (500): No data found, something went wrong (possible candidates: network error, accidental cache deletion, etc.)");
            return;
        }
    }

    // pokemon/encounters set (for checking whether player were in the area or not)
    const combo = pokemon + "/encounters";
    if (!state.cache[combo]) { // if no exist, initialization
        state.cache[combo] = {
            timestamp: Date.now(),
            data: new Map<string, any>(),
        };
    }

    // pokemon/encounters check
    if (state.cache[combo] && !state.cache[combo].data.size) {
        try {
            state.cache[combo].data.set(combo, await cache("pokemon", state, combo));
        } catch (error) {
            console.log("status (500): No data found, something went wrong (possible candidates: network error, accidental cache deletion, etc.)");
            return;
        }
    }
    const isinArea = state.globalVariables.isinArea;
    let isinAreaBool = false;
    for (const locArea of state.cache[combo].data.get(combo)) {
        if (isinArea === locArea.location_area.name) {
            isinAreaBool = true;
            break;
        }
    }
    if (!isinAreaBool) return console.log(`Pokemon is not in your area. The area you are in is: ${isinArea ?? "unknown"}`);

    // catching pokemon
    const pokemonData = state.cache[pokemon].data.get(pokemon);

    console.log("Throwing a Pokeball at " + pokemon + "...");

    const BEtoFloat = pokemonData.base_experience; // base experience to float
    if ( Math.random() < intTOfloatW0(BEtoFloat) ) {
        state.globalVariables.caughtPokemon.push(pokemon);
        console.log("You caught a " + pokemon + "!\n --- \n");
        return;
    }
    else {
        console.log("You failed to catch a " + pokemon + ". Try again or try in another area.\n --- \n");
        return;
    }
}