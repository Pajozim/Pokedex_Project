import { State } from "../state.js";
import { cache, askYesNo } from "./cache_related.js";

// ----------------------------------------------------------------------------------------------------------------------------------
// map core function
export async function map(state: State, count?: string ): Promise<void> {
  console.log("ListsAreas function ... \n");

  if (!state.cache["location-area"]) { // if no exist, initialization
    state.cache["location-area"] = {
      timestamp: Date.now(),
      data: new Map<string, any>(),
    };
  }
  const scla = state.cache["location-area"]; // state cache location area

  if (state.cache["location-area"] && state.cache["location-area"].timestamp - (Date.now() - state.globalVariables.tFc_MEM) <= 0) {
    const yes = await askYesNo(state.readline, "Cache is almost 2 days old. \n Refreshing cache? [y / n (and ask me again in 2 days)]");
    if (yes) {
      state.cache["location-area"].data.clear();
    }
    else state.cache["location-area"].timestamp = Date.now();
  }

  const laData = !scla.data.size ? await cache("location-area", state) : scla.data; // location area data

  if (!laData || !scla || !scla.data || !scla.timestamp) {
    console.log("status (500): No data found, something went wrong (possible candidates: network error, accidental cache deletion, etc.)");
    return;
  }

  const listCount = count && /\d+/.test(count) ? parseInt(count) : 20;

  let offset: number = scla?.offset !== undefined ? scla.offset : 0;
  let limit: number = (scla?.limit ?? 0) + listCount;

  if (offset < 0) {
    limit = listCount; 
    offset = 0;
  }
  else if (offset + listCount > laData.count) {
    limit = laData.count;
    offset = laData.count - listCount;
  }
  else if (limit > laData.count) { // laData.count is 1089
    limit = laData.count;
    offset = 1089 - listCount;
  }

  if (offset === 0 ) {
      console.log("\nBeginning of list\n");
    }

  for (let i = offset; i < limit; i++) {
    console.log(laData.results[i].name, "--- id:", laData.results[i].url.split("/")[6]);
  }
  
  if (limit === laData.count) {
    console.log("\nlimit:", limit, "\noffset:", offset, "\nEnd of list");  
  }
  else console.log("\nlimit:", limit, "\noffset:", offset);

  console.log("\n --- \n");
  
  state.cache["location-area"] = { ...state.cache["location-area"], offset: offset + listCount, limit: limit, data: laData }; // updating State cache

  //console.log("\n state cache data:", state.cache["location-area"].data);

  return;

}

// ----------------------------------------------------------------------------------------------------------------------------------