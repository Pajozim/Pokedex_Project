import { State } from "../state";
import { cache } from "./cache_related.js";
import { intTOfloatW0 } from "../auxiliares.js";
import { stat } from "node:fs";

export async function where(state: State, pokemon: string): Promise<void> {
    console.log("Where to find ", pokemon, " ...");

    const combo = pokemon + "/encounters";
    if (!state.cache[combo]) { // if no exist, initialization
        state.cache[combo] = {
            timestamp: Date.now(),
            data: new Map<string, any>(),
        };
    }

    if (state.cache[combo] && !state.cache[combo].data.size) {
        try {
            state.cache[combo].data.set(combo, await cache("pokemon", state, combo));
        } catch (error) {
            console.log("status (500): No data found, something went wrong (possible candidates: network error, accidental cache deletion, etc.)");
            return;
        }
    }

    const wherePokemon = state.cache[combo].data.get(combo);
    if (!wherePokemon) {
        console.log("status (500): No data found, something went wrong (possible candidates: network error, accidental cache deletion, etc.)");
        return;
    }

    for (const area of wherePokemon) {
        console.log(`Name: ${area.location_area.name} +++ ID: ${area.location_area.url.split("/")[6]}`);
    }
    console.log("\n --- \n");
}
