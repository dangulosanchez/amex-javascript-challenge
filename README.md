# American Express JavaScript Take Home Challenge

The project contains a framework, a caching fetch library, and a web application.
The framework is complete. It contains:

- a server
- a client runtime
- an MSW mock server, to allow you to run this project without a network connection.

## Usage

```bash
npm i
npm start
```

## Documentation

Having started with a very basic project, I had to do the following to bootstrap it:

- Created a .gitignore so that node_modules, dist, any potential .env is not in git
- Established Prettier in the project so that code formatting is standardized
- Established nodemon for easier development (automatic building after dev changes)

## Cache

Two JavaScript objects serve as the base for the cache. They are both key,value pairs keyed by url.

- _cache_ maps each URL to its resolved fetched JSON result. After the initial fetch, this data is immediately accessible in this object.
- _promiseCache_ maps each URL to the promise being used for its fetch. This allows multiple components using the same cache to utilize the same network request.
- Implemented _useCachingFetch_
  - React hook that returns data, isLoading, and error.
  - Checks the url key in the cache object, if the data is there, it retrieves it, if not, it sets a promise for the url (shared by all who access this cache), and when resolved, updates the cache object, and triggers state changes.
- Implemented _preloadCachingFetch_
  - If a URL has not been fetched it, fetches the data, parses it, and adds to the cache
- Implemented _serializeCache_
  - Turns a cache into a JSON string to serve as a stable serialized key
  - In the future, I may use a library which ensures object key alphabetical order
- Implemented _initializeCache_
  - From a serialized cache, I turned it into a JS object by parsing the JSON, then iterated through its key,value pairs to cache them into our cache.
  - I opted to log a failure instead of throwing it and halt execution
- Implemented _wipeCache_
  - Erases all cached values and promises

## Future Development

With more time, I would implement the following list of improvements:

- Unit testing for our cache functions, specifically to try edge cases, simultaneous requests, and retries, and two components making the same request.
- Unit tests specifically for load testing, hundreds of requests at once.
- Configure CORS to only allow expected origins

## Known Issues

- Pending implementation of a cleanup func for the useEffect in _useCachingFetch_
  - This would make it so updates received after url changes update the cache, but do not update the state, as we are already looking at another URL
  - I'm running out of time so I won't leave it half done, but the idea would be to use a flag within the useEffect which determines if we update the state or just the cache, and then setting that flag to false when the URL changes or the component unmounts.
