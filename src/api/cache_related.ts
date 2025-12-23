// Import Node.js core modules
import { promises as fs } from 'fs';
import path from 'node:path';
import { State } from "../../src/state.js";
import { Interface } from "readline";
import { stat } from 'node:fs';

// user input
export function askYesNo(rl: Interface, question: string): Promise<boolean> {
  return new Promise((resolve) => {
    console.log(question);
    rl.prompt();
    rl.once("line", (input) => {
      resolve(input.trim().toLowerCase() === "y");
    });
  });
}

// Function to get Pokemon data, with file-based caching, one parameter
export async function cache(whichCache: string, state: State, cacheName: string = "") {

    // Sanitize name for filename
    const cacheDir = `./poke_cache`; // Your cache folder
    const nameSanitized = cacheName.replace(/\//g, "-"); // Replace any arguments with slashes with hyphens
    const filePath = cacheName ? path.join(cacheDir, `${nameSanitized}.json`) : path.join(cacheDir, `${whichCache}.json`);
    const nameofCache = cacheName ? cacheName : whichCache;

    // 1. ATTEMPT TO READ FROM CACHE FILE
    try {
        const fileData = await fs.readFile(filePath, 'utf8');
        const cacheData = JSON.parse(fileData);

        // Check if cache is older than 6 months
        if ( cacheData && (cacheData.timestamp - (Date.now() - state.globalVariables.tFc_HARD) <= 0)) {
            const yes = await askYesNo( state.readline, "Cache is almost 6 months old. \n Refreshing cache? [y / n (and ask me again in 6 months)]" );

            if (yes) {
                await fs.unlink(filePath);
                delete state.cache[nameofCache];
            }
            else {
                state.cache[nameofCache].timestamp = Date.now();
            }
        }   
        
        console.log(`✓ Loaded ${nameofCache} from local cache.`);

        return cacheData; // Return cached data
        
    } catch (error) {
        // File doesn't exist or is corrupt, so we proceed to network
        console.log(`➤ Cache miss for ${nameofCache}. Fetching from API...`);
    }

    // 2. get query/URL parameters for the first fetch for the cache
    const offset = state.cache[nameofCache]?.offset ?? 0;

    let limit = state.cache[nameofCache]?.limit;
    if (!limit && !cacheName) {
        switch (nameofCache) {
        case "location-area":
            state.cache["location-area"].limit = await fetch("https://pokeapi.co/api/v2/location-area").then(response => response.json()).then(data => data.count);
            break;
        case "pokemon":
            state.cache["pokemon"].limit = await fetch("https://pokeapi.co/api/v2/pokemon").then(response => response.json()).then(data => data.count);
            break;
        default:
            limit = 20;
            break;
        }
    }
    
    // 3. FETCH FROM POKEAPI (Network Call)
    try {
        const response = await fetch(`https://pokeapi.co/api/v2/${whichCache}/${cacheName}?limit=${limit}&offset=${offset}`);
        
        if (!response.ok) {
            throw new Error(`API Error: ${response.status} - ${await response.text()}`);
        }
        
        const pokedexData = await response.json();
        pokedexData.timestamp = Date.now(); // Add timestamp
        
        // 3. SAVE TO CACHE FILE FOR FUTURE
        // Ensure cache directory exists
        await fs.mkdir(cacheDir, { recursive: true });
        // Write data to file
        await fs.writeFile(filePath, JSON.stringify(pokedexData, null, 2), 'utf8'); // null, 2 for pretty formatting
        
        // 5. RETURN DATA
        console.log(`✓ Saved ${nameofCache} data to local cache.`);
        return pokedexData;
        
    } catch (networkError) {
        console.error(`✗ Failed to fetch ${nameofCache}:`, networkError);
        throw networkError; // Re-throw for the caller to handle
    }
}