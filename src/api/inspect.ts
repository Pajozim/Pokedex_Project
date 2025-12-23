import { State } from "../state.js";

export async function inspectP(state: State, pokemon: string): Promise<void> {
    console.log("Inspecting ", pokemon, " ...");

    if (state.globalVariables.caughtPokemon.includes(pokemon)) {
        const pokemonData = state.cache[pokemon].data.get(pokemon);
        console.log(
            `Name: ${pokemonData.name} \n` +
            `ID: ${pokemonData.base_experience} \n` +
            `Height: ${pokemonData.height} \n` +
            `Weight: ${pokemonData.weight} \n` +
            `Abilites: ${pokemonData.abilities.map((idx: any) => "   \n- " + idx.ability.name)} \n` +
            `Stats: ${pokemonData.stats.map((idx: any) => "   \n- " + idx.stat.name + ": " + idx.base_stat)} \n` +
            "\n --- \n"

        );
    }
    else console.log("You do not have this pokemon. \n --- \n");
}