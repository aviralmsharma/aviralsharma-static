Object.assign(QUIZ, {
  d3s14: [
    {q:'An application reads product prices with cache-aside in front of Aurora. An admin tool updates prices in Aurora only. After an update, customers see the old price for up to an hour. What is the most direct fix?',
     o:['Switch the cache from Valkey to Memcached, which refreshes keys automatically','Have the admin tool delete (invalidate) the price key in the cache after it writes to Aurora, and keep a shorter TTL as a safety net','Add an Aurora read replica so that cache misses are cheaper','Enable DAX in front of Aurora, because DAX is write-through'],
     a:1,
     w:['No ElastiCache engine watches the database; Memcached and Valkey both keep a key until it expires or is deleted.',
        'Correct: cache-aside only reloads on a miss, so a write must remove the stale key (or update it). The TTL then bounds staleness for any write path that forgets to invalidate.',
        'A replica makes misses cheaper but does nothing for keys that are still cached with the old value.',
        'DAX works only in front of DynamoDB, not Aurora.'],
     k:['1.5.6']},
    {q:'A team adds DAX in front of a DynamoDB table. The account balance screen uses GetItem with ConsistentRead set to true. Latency for that screen does not improve. Why?',
     o:['DAX caches only Query and Scan results, not GetItem','DAX passes strongly consistent reads through to DynamoDB and does not cache the results','The DAX item cache TTL defaults to zero, so nothing is cached until the TTL is set','DAX needs at least three nodes before it serves any read from cache'],
     a:1,
     w:['DAX has an item cache for GetItem and BatchGetItem and a separate query cache for Query and Scan.',
        'Correct: DAX serves eventually consistent reads from cache; strongly consistent reads (and TransactGetItems) go straight to DynamoDB and are not cached, so they gain nothing.',
        'The item cache TTL defaults to 5 minutes. A TTL of zero means items refresh only on eviction or write-through, not "never cache".',
        'Three nodes across AZs is the recommendation for availability; a single node already caches.'],
     k:['1.5.6']},
    {q:'A news site caches each article page for 60 minutes with the same TTL. At the top of every hour the database CPU spikes as many popular keys expire together and thousands of requests miss at once. Which TWO changes reduce these spikes? (Choose TWO.)',
     o:['Add random jitter to each TTL so that keys expire at different times','Use request coalescing so that only one request reloads a missing key while the others wait for it','Switch from cache-aside to write-behind so the database is written later','Lower the TTL to 1 minute so each expiry affects fewer requests','Move the cache to a single larger node so that keys are not spread over shards'],
     a:[0, 1],
     w:['Correct: identical TTLs make many keys expire in the same window; a small random addition spreads the reloads out.',
        'Correct: coalescing turns many simultaneous misses for one key into one database query, which is the direct cure for a thundering herd.',
        'Write-behind changes how writes reach the database; these spikes are read misses.',
        'A shorter TTL means more frequent expiries and more misses overall, and keys still expire together.',
        'Node size and sharding do not change when keys expire or how many requests miss at once.'],
     k:['1.5.6']},
    {q:'A global retailer runs a session store and product cache on ElastiCache for Valkey in us-east-1. It opens a site in eu-west-1 and wants low-latency cache reads there, plus a copy that can take over if us-east-1 fails, without building replication. What should it use?',
     o:['ElastiCache Global Datastore with a secondary cluster in eu-west-1','A second, independent ElastiCache Serverless cache in eu-west-1 filled by cache-aside','DAX with a replica node in eu-west-1','ElastiCache for Memcached with nodes in both Regions'],
     a:0,
     w:['Correct: Global Datastore (Valkey or Redis OSS) replicates a primary cluster to up to two secondary clusters in other Regions for local reads and DR, with a promotion path.',
        'A separate cache would work for cached product data but holds no copy of us-east-1 sessions, so it cannot take over.',
        'DAX caches DynamoDB only and its cluster lives in one Region.',
        'Memcached has no replication at all, inside or across Regions.'],
     k:['1.5.6']}
  ]
});
EXAM.push(
  {s:'d3s14', k:['1.5.6'], q:'A media company serves a product catalog from a DynamoDB table. Read traffic is 20 times higher than write traffic and is concentrated on a few thousand popular items, which causes throttling and single-digit millisecond latency that the mobile app team wants reduced to microseconds. Catalog pages tolerate data that is a few minutes old. The checkout service must always read the current stock level. The company wants the fewest code changes. Which solution will meet these requirements?',
   o:['Put an ElastiCache for Valkey cluster in front of the table and change every service to use cache-aside, including checkout','Deploy a DAX cluster with three nodes across Availability Zones, point the catalog service at DAX with eventually consistent reads, and keep checkout on strongly consistent reads','Add a global secondary index for popular items and route catalog reads to the index','Enable DynamoDB Streams and a Lambda function that writes changed items to an S3 bucket behind CloudFront, and read stock levels from CloudFront'],
   a:1,
   w:['ElastiCache could absorb the reads, but every service needs new cache code, and a cache-aside copy of stock levels breaks the checkout requirement for current data.',
      'Correct: DAX is API-compatible (swap the client), serves eventually consistent reads in microseconds from its item cache, and absorbs hot items. Strongly consistent checkout reads pass through to DynamoDB, so they stay current. Three nodes in several AZs give availability.',
      'A GSI copies the hot items into another set of partitions with the same latency class and eventually consistent reads; it does not reach microseconds.',
      'This builds a pipeline, gives minutes-old data to checkout, and changes how every client reads.'],
   e:'Microseconds plus DynamoDB plus no code change: DAX, remembering that strong reads bypass it.'},
  {s:'d3s14', k:['1.5.6'], q:'A SaaS company exposes a REST API on Amazon API Gateway backed by Lambda functions that query Aurora PostgreSQL. A GET /plans endpoint returns the same price list to every customer and changes a few times a day; a GET /me endpoint returns per-user data. During marketing campaigns the database is overloaded by /plans calls and by repeated per-user queries. The company wants to cut database load quickly while keeping per-user data correct within 30 seconds and avoiding new self-managed servers. Which combination of actions will meet these requirements? (Choose TWO.)',
   o:['Enable API Gateway stage caching for GET /plans with a TTL of a few minutes and keep caching disabled for GET /me','Enable API Gateway caching for every method with the maximum TTL so that /me is cached per stage','Add ElastiCache Serverless for Valkey and have the /me Lambda function use cache-aside keyed by user ID with a 30-second TTL, deleting the key when the user updates their data','Run Memcached on EC2 instances in an Auto Scaling group as a shared cache for both endpoints','Replace Aurora with DynamoDB and enable DAX for both endpoints'],
   a:[0, 2],
   w:['Correct: one cached response serves every caller of /plans for the TTL, so the Lambda function and Aurora see a fraction of the calls; /me is left uncached at this layer because it is per user.',
      'Caching /me at the stage with the maximum TTL of 3,600 seconds would serve data far older than 30 seconds (and could mix users if the cache key omits the identity).',
      'Correct: ElastiCache Serverless needs no capacity planning or servers; cache-aside by user ID with a 30-second TTL and invalidation on update keeps per-user data within the limit while removing repeated queries.',
      'Self-managed Memcached on EC2 breaks the "no new self-managed servers" requirement and has no replication.',
      'A database migration is not a quick fix and is unnecessary for read caching.'],
   e:'Shared responses at the edge or API layer; per-user data in a side cache with a TTL that matches the staleness limit.'}
);
FLASH.push(
  {f:'Cache-aside vs write-through', b:'Cache-aside: fill on a read miss; only read data is cached; stale until invalidated or expired. Write-through: update the cache on every write; fresh for those writes, slower writes, unread data cached. Add TTLs to both.'},
  {f:'DAX consistency rules', b:'Serves eventually consistent reads from its item cache (TTL default 5 min) and query cache; strongly consistent and TransactGetItems reads pass through uncached; writes are write-through; writes that bypass DAX leave it stale.'},
  {f:'ElastiCache Global Datastore', b:'Valkey or Redis OSS: one primary cluster plus up to 2 secondary clusters in other Regions for local reads and DR.'},
  {f:'API Gateway REST API cache TTL', b:'Default 300 seconds, maximum 3,600 seconds, 0 disables; only GET methods cached by default; responses up to 1 MB.'},
  {f:'Thundering herd fixes', b:'Request coalescing (one refill per key), prewarming new nodes, random jitter on TTLs, and negative caching with its own TTL.'}
);
SOURCES.push(
  {s:'d3s14', t:'Caching strategies (lazy loading, write-through, TTL) - ElastiCache User Guide', u:'https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/Strategies.html'},
  {s:'d3s14', t:'Caching best practices - AWS', u:'https://aws.amazon.com/caching/best-practices/'},
  {s:'d3s14', t:'Caching challenges and strategies - Amazon Builders\' Library', u:'https://aws.amazon.com/builders-library/caching-challenges-and-strategies/'},
  {s:'d3s14', t:'DAX and DynamoDB consistency models', u:'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.consistency.html'},
  {s:'d3s14', t:'DAX: how it works (item cache, query cache, TTL)', u:'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DAX.concepts.html'},
  {s:'d3s14', t:'How ElastiCache works (Serverless and node-based)', u:'https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.corecomponents.html'},
  {s:'d3s14', t:'Comparing node-based Valkey, Memcached and Redis OSS clusters', u:'https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/SelectEngine.html'},
  {s:'d3s14', t:'Cache settings for REST APIs in API Gateway', u:'https://docs.aws.amazon.com/apigateway/latest/developerguide/api-gateway-caching.html'}
);
