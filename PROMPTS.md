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
