// You may edit this file, add new files to support this file,
// and/or add new dependencies to the project as you see fit.
// However, you must not change the surface API presented from this file,
// and you should not need to change any other files in the project to complete the challenge

import { useEffect, useState } from "react";

const cache: Record<string, unknown> = {};
const promiseCache: Record<string, Promise<void>> = {};

type UseCachingFetch = (url: string) => {
  isLoading: boolean;
  data: unknown;
  error: Error | null;
};

/**
 * 1. Implement a caching fetch hook. The hook should return an object with the following properties:
 * - isLoading: a boolean that is true when the fetch is in progress and false otherwise
 * - data: the data returned from the fetch, or null if the fetch has not completed
 * - error: an error object if the fetch fails, or null if the fetch is successful
 *
 * This hook is called three times on the client:
 *  - 1 in App.tsx
 *  - 2 in Person.tsx
 *  - 3 in Name.tsx
 *
 * Acceptance Criteria:
 * 1. The application at /appWithoutSSRData should properly render, with JavaScript enabled, you should see a list of people.
 * 2. You should only see 1 network request in the browser's network tab when visiting the /appWithoutSSRData route.
 * 3. You have not changed any code outside of this file to achieve this.
 * 4. This file passes a type-check.
 *
 */
export const useCachingFetch: UseCachingFetch = (url) => {
  const [data, setData] = useState<unknown | null>(cache[url] ?? null);
  const [isLoading, setIsLoading] = useState(!(url in cache));
  const [error, setError] = useState<Error | null>(null);

  const requestData = async () => {
    // fetch data, if ok update the cache object. no React logic on purpose
    const data = await fetch(url);
    if (data.ok) {
      cache[url] = await data.json();
    } else {
      throw Error(String(data.status));
    }
  };

  useEffect(() => {
    // access data already in cache if available
    // check for key within the cache, as to include valid falsy values
    if (url in cache) {
      setData(cache[url]);
      setIsLoading(false);
      setError(null);
      return;
    }

    // if a request is pending, let that one finish
    // if there is no request cached for this URL, start the request,
    // cache the promise, and update the cache when the value is resolved
    const promise = promiseCache[url] || requestData();
    promiseCache[url] = promise;
    promise
      .then(() => {
        setData(cache[url]);
        setIsLoading(false);
        setError(null);
        delete promiseCache[url];
      })
      .catch((error) => {
        // requestData throws an error if fetch fails
        setIsLoading(false);
        setError(error);
        delete promiseCache[url];
      });
  }, [url]);

  return {
    data,
    isLoading,
    error,
  };
};

/**
 * 2. Implement a preloading caching fetch function. The function should fetch the data.
 *
 * This function will be called once on the server before any rendering occurs.
 *
 * Any subsequent call to useCachingFetch should result in the returned data being available immediately.
 * Meaning that the page should be completely serverside rendered on /appWithSSRData
 *
 * Acceptance Criteria:
 * 1. The application at /appWithSSRData should properly render, with JavaScript disabled, you should see a list of people.
 * 2. You have not changed any code outside of this file to achieve this.
 * 3. This file passes a type-check.
 *
 */
export const preloadCachingFetch = async (url: string): Promise<void> => {
  // if the data is already in the cache, serve it
  if (url in cache) {
    return;
  }
  // otherwise, fetch the data, and add it to the cache
  const response = await fetch(url);
  if (response.ok) {
    cache[url] = await response.json();
  } else {
    throw Error(String(response.status));
  }
};

/**
 * 3.1 Implement a serializeCache function that serializes the cache to a string.
 * 3.2 Implement an initializeCache function that initializes the cache from a serialized cache string.
 *
 * Together, these two functions will help the framework transfer your cache to the browser.
 *
 * The framework will call `serializeCache` on the server to serialize the cache to a string and inject it into the dom.
 * The framework will then call `initializeCache` on the browser with the serialized cache string to initialize the cache.
 *
 * Acceptance Criteria:
 * 1. The application at /appWithSSRData should properly render, with JavaScript enabled, you should see a list of people.
 * 2. You should not see any network calls to the people API when visiting the /appWithSSRData route.
 * 3. You have not changed any code outside of this file to achieve this.
 * 4. This file passes a type-check.
 *
 */
// TODO: use fast-json-stable-stringify or other libraries or a function
// to guarantee that object keys are in a stable and predictable order.
export const serializeCache = (): string => JSON.stringify(cache);

export const initializeCache = (serializedCache: string): void => {
  try {
    const jsObj = JSON.parse(serializedCache);
    for (const [key, value] of Object.entries(jsObj)) {
      cache[key] = value;
    }
  } catch (e) {
    console.log("Could not initialize cache.");
  }
};

export const wipeCache = (): void => {
  for (const url in cache) {
    delete cache[url];
  }
  for (const url in promiseCache) {
    delete promiseCache[url];
  }
};
