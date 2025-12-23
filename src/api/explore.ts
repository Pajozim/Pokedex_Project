import { State } from "../state.js";
import { askYesNo } from "./cache_related.js";
import { cache } from "./cache_related.js";

// fetching id or name
async function fetchIDorName(idORname: string | number) {
  const response = await fetch(`https://pokeapi.co/api/v2/location-area/${idORname}`);
    if (!response.ok) {
      throw new Error(`API Error: ${response.status} - ${await response.text()}`);
    }
    const data = await response.json();
    return data;
}

// ----------------------------------------------------------------------------------------------------------------------------------
// lists all details on that area
export async function explore(state: State, idORname: string): Promise<void> {
  console.log("ListsAreaDetails function ...\n");

  const numORstr = /\d+/.test(idORname) ? parseInt(idORname) : idORname;
  let AreaID, AreaName;
  if (typeof numORstr === "number") {
    AreaID = numORstr;
    const data = await fetchIDorName(AreaID);
    AreaName = data.name;
  }
  else {
    AreaName = numORstr;
    const data = await fetchIDorName(AreaName);
    AreaID = data.id;
  }

  if (!state.cache[`${AreaName}`]) { // if no exist, initialization
    state.cache[`${AreaName}`] = {
      idORname: "id:" + AreaID + ", name:" + AreaName,
      timestamp: Date.now(),
      data: new Map<string, any>(),
    };
  }
  const sclad = state.cache[`${AreaName}`]; // state cache location area details

  if (state.cache[`${AreaName}`].data && state.cache[`${AreaName}`].timestamp - (Date.now() - state.globalVariables.tFc_MEM) <= 0) {
    const yes = await askYesNo(state.readline, "Cache is almost 2 days old. \n Refreshing cache? [y / n (and ask me again in 2 days)]");
    if (yes) {
      state.cache[`${AreaName}`].data.clear();
    }
    else state.cache[`${AreaName}`].timestamp = Date.now();
  }

  const laDData = !sclad.data.size ? await cache("location-area", state, AreaName) : sclad.data; // location area details data

  if (!laDData || !sclad || !sclad.data || !sclad.timestamp) {
    console.log("status (500): No data found, something went wrong (possible candidates: network error, accidental cache deletion, etc.)");
    return;
  }

  if (!laDData.pokemon_encounters) { // It won't show
    console.log("No Pokemons found in this area.");
    return;
  }

  const pe = laDData.pokemon_encounters;

  for (const idx of pe) {
   console.log(idx.pokemon.name);
  }
  console.log("\n --- \n");

  //console.log("\n\n state cache data:", state.cache[`${AreaName}`].data);

  state.cache[`${AreaName}`] = {
    ...state.cache[`${AreaName}`],
    data: laDData,
  };

  state.globalVariables.isinArea = AreaName;

  return;

}