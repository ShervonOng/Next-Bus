# Collated Prompts

## Prompt 1

```text
1. Build me a singapore based application that tracks real time bus arrivals times and include search bar to input bus stop code for quick access to arrival data and favorites functionality. 

2. Build just the front end for now, i will establish an api connection later.
```

## Prompt 2

```text
1. Add a serverless connection that pulls data from LTA's data mall using the following end points:

# Next buses at a stop (v3, the current version; refreshes every 20 seconds):
https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival?BusStopCode=04121
# To ask about one service only, add &ServiceNo=7

# Every request needs the header:  AccountKey: <LTA_ACCOUNT_KEY>

2. Store this in /api at project root level (not the src file)

3. include a /health.ts and /busarrival.ts within the same subfolder

4. Do not hardcode any key, i will input them manually.
```

## Prompt 3

```text
collate all the prompts above and store them in a file named PROMPTS.md
```

## Prompt 4

```text
Fix the error below:

10:17:50.575 Running build in Washington, D.C., USA (East) – iad1
10:17:50.576 Build machine configuration: 2 cores, 8 GB
10:17:50.711 Cloning github.com/ShervonOng/Next-Bus (Branch: main, Commit: afaa0c1)
10:17:50.712 Previous build caches not available.
10:17:51.022 Cloning completed: 310.000ms
10:17:52.181 Running "vercel build"
10:17:52.193 Vercel CLI 66.6.0
10:17:53.060 Installing dependencies...
10:17:53.882 npm warn Unknown env config "cache-dir". This will stop working in the next major version of npm. See `npm help npmrc` for supported config options.
10:18:06.325 npm error code ERESOLVE
10:18:06.326 npm error ERESOLVE could not resolve
10:18:06.326 npm error
10:18:06.327 npm error Found: esbuild@0.25.12
10:18:06.327 npm error node_modules/esbuild
10:18:06.327 npm error   dev esbuild@"^0.25.0" from the root project
10:18:06.327 npm error
10:18:06.327 npm error Could not resolve dependency:
10:18:06.328 npm error peerOptional esbuild@"^0.27.0 || ^0.28.0" from vite@8.4.0
10:18:06.328 npm error node_modules/vite
10:18:06.328 npm error   vite@"^8.3.0" from the root project
10:18:06.328 npm error   peer vite@"^5.2.0 || ^6 || ^7 || ^8" from @tailwindcss/vite@4.3.5
10:18:06.329 npm error   node_modules/@tailwindcss/vite
10:18:06.329 npm error     @tailwindcss/vite@"^4.3.3" from the root project
10:18:06.329 npm error   1 more (@vitejs/plugin-react)
10:18:06.329 npm error
10:18:06.329 npm error Conflicting peer dependency: esbuild@0.28.2
10:18:06.330 npm error node_modules/tsx/node_modules/esbuild
10:18:06.330 npm error   peerOptional esbuild@"^0.27.0 || ^0.28.0" from vite@8.4.0
10:18:06.330 npm error   node_modules/vite
10:18:06.330 npm error     vite@"^8.3.0" from the root project
10:18:06.330 npm error     peer vite@"^5.2.0 || ^6 || ^7 || ^8" from @tailwindcss/vite@4.3.5
10:18:06.330 npm error     node_modules/@tailwindcss/vite
10:18:06.330 npm error       @tailwindcss/vite@"^4.3.3" from the root project
10:18:06.330 npm error     1 more (@vitejs/plugin-react)
10:18:06.330 npm error
10:18:06.330 npm error Fix the upstream dependency conflict, or retry this command with --force or --legacy-peer-deps to accept an incorrect (and potentially broken) dependency resolution.
10:18:06.330 npm error
10:18:06.330 npm error
10:18:06.331 npm error For a full report see:
10:18:06.331 npm error /vercel/.npm/_logs/2026-11-27T02_17_53_348Z-eresolve-report.txt
10:18:06.331 npm error A complete log of this run can be found in: /vercel/.npm/_logs/2026-11-27T02_17_53_348Z-debug-0.log
10:18:06.376 Error: [BUILD_UTILS_SPAWN_1] Command "npm install" exited with 1
```

## Prompt 5

```text
Collate all prompts and store them in PROMPTS.md file
```
