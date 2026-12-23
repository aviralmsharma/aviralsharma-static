Object.assign(QUIZ, {
  d3s09: [
    {q:'A web tier behind an ALB keeps user sessions in instance memory and uses ALB stickiness. Every evening the Auto Scaling group scales in and some users are logged out. What is the best fix?',
     o:['Increase the stickiness cookie duration so users stay on their instance longer','Store the sessions in ElastiCache or in DynamoDB with a TTL, and remove the dependency on stickiness','Turn off scale-in so instances are never removed','Move the sessions to the EBS volume of each instance'],
     a:1,
     w:['A longer cookie keeps users pinned to the instance even longer, but scale-in still terminates that instance and its sessions.',
        'Right: with the session in a shared store, any instance can serve any request, so scale-in, failures and deployments no longer log users out, and load spreads evenly.',
        'This removes the symptom by giving up elasticity and cost savings, and a failed instance still loses its sessions.',
        'An EBS volume belongs to one instance in one AZ, so the session is still tied to that instance and lost with it.'],
     k:['1.1.2']},
    {q:'A chat backend relies only on the $disconnect route to delete connection IDs from DynamoDB. Over weeks the table fills with IDs of clients that are long gone, and fan-out slows down. Why, and what fixes it?',
     o:['$disconnect runs only when the client closes the socket; add a Lambda authorizer to $disconnect','$disconnect is best effort, so add a TTL to each item and delete an ID whenever @connections returns GoneException','API Gateway keeps connections forever, so call DELETE on @connections every hour for all IDs','DynamoDB Streams delete the items, so enable a stream on the table'],
     a:1,
     w:['$disconnect runs for client and server closes, and authorization is only possible on $connect; an authorizer would not help cleanup.',
        'Right: API Gateway documents $disconnect as best effort. A TTL slightly longer than the 2-hour connection limit removes leftovers, and GoneException on a post shows that the connection is already closed.',
        'Connections are closed by API Gateway after 2 hours or 10 idle minutes; deleting every connection hourly would cut off active users.',
        'A stream only reports changes to items; it does not delete anything by itself.'],
     k:['1.1.12']},
    {q:'A dashboard must push stock prices to thousands of browsers. Each update is about 300 KB of JSON. The team plans an API Gateway WebSocket API. What is the problem?',
     o:['WebSocket APIs cannot send messages from the server to the client','The message payload limit is 128 KB, so the server should push a small notice or link and let clients fetch the large data from S3 or CloudFront','The integration timeout is 2 hours, too short for a dashboard','WebSocket APIs are limited to 500 connected clients per Region'],
     a:1,
     w:['Server push is the main purpose of a WebSocket API, through the @connections callback API.',
        'Right: a WebSocket message can be at most 128 KB (sent in 32 KB frames). Send a small update or a pointer and serve the bulk data through S3 or a CDN; it also cuts the per-32 KB message charges.',
        'The integration timeout is 29 seconds; 2 hours is the maximum connection duration, and neither decides this case.',
        'The 500 per second quota is the rate of new connections per account and Region, not a cap on connected clients.'],
     k:['1.1.12']},
    {q:'Which TWO statements about API Gateway WebSocket APIs are correct? (Choose TWO.)',
     o:['Authorization can be configured only on the $connect route','A connection is closed after 10 minutes without messages, and after 2 hours at most','Each custom route must be authorized again with a JWT on every message','A backend sends a message to a client with an unsigned HTTP POST to the connection URL','Messages that are not JSON go to the $disconnect route'],
     a:[0, 1],
     w:['Correct: the connection is stateful, so authentication and authorization happen once, while the connection is set up on $connect.',
        'Correct: the idle timeout is 10 minutes and the maximum connection duration is 2 hours, so clients need heartbeats and reconnect logic.',
        'There is no per-message authorization; credentials are checked only on $connect. Save the user identity with the connection ID instead.',
        '@connections requests use IAM authorization and must be signed with SigV4, typically through the API Gateway Management API client.',
        'Non-JSON messages, or messages with no matching route, go to $default. $disconnect runs after a connection closes.'],
     k:['1.1.12']}
  ]
});
EXAM.push(
  {s:'d3s09', k:['1.1.2'], q:'A travel company runs a booking web application on Amazon EC2 instances in an Auto Scaling group behind an Application Load Balancer. The application stores shopping carts and login sessions in local memory, and ALB stickiness is enabled. During peaks the group scales out, but the new instances stay underused while the original instances are overloaded. When the group scales in at night, customers lose their carts. The company wants sessions to survive instance loss, to stay readable in under a millisecond, and to avoid managing cache nodes. Which solution will meet these requirements?',
   o:['Increase the stickiness duration to 7 days and enable connection draining on the target group','Store sessions and carts in Amazon ElastiCache Serverless, read them by session ID on every request, and disable ALB stickiness','Store sessions on an Amazon EFS file system mounted on all instances and keep stickiness enabled','Store sessions in Amazon S3 objects named by session ID and cache them in instance memory'],
   a:1,
   w:['Longer stickiness makes the uneven load worse and still loses carts when an instance is terminated; draining only delays the loss.',
      'Right: a shared in-memory store gives sub-millisecond reads, and the serverless option removes node sizing and management. With state outside the instances, stickiness can be turned off, load spreads evenly, and scale-in no longer loses carts.',
      'EFS can share files, but it is not built for sub-millisecond key lookups on every request, and keeping stickiness keeps the uneven load.',
      'S3 does not give sub-millisecond reads, and copies cached in instance memory are again lost or stale when instances change.']
  },
  {s:'d3s09', k:['1.1.12'], q:'A sports media company wants to push live match events to up to 200,000 concurrent mobile and web clients. Clients subscribe to one or more matches. The team wants a serverless design with no servers that hold connections, and messages must reach only the clients subscribed to that match. Several clients keep connections open for a whole 3-hour match. Fan-out for a popular match must finish within seconds. Which solution will meet these requirements?',
   o:['An API Gateway REST API that clients poll every 2 seconds, backed by a Lambda function that reads the latest events from DynamoDB','An API Gateway WebSocket API; $connect stores the connection ID with the match ID in DynamoDB; a publisher sends each event to an SNS topic whose subscribed Lambda workers each post to a slice of the match connections through @connections; clients reconnect when the 2-hour limit closes the connection','An API Gateway WebSocket API with one Lambda function that keeps all connection IDs in a global variable and loops through them for every event','An Application Load Balancer with sticky sessions in front of EC2 instances that hold the WebSocket connections in memory'],
   a:1,
   w:['Polling is not push: it adds latency up to the poll interval and multiplies request costs for 200,000 clients.',
      'Right: API Gateway holds the connections, DynamoDB maps match to connection IDs, and parallel workers fan out within the 29-second integration limit. The 2-hour maximum connection duration is handled by client reconnects, which matters for 3-hour matches.',
      'A Lambda global variable exists only in one execution environment; other instances never see it and it is lost on recycle. One sequential loop is also too slow for a popular match.',
      'EC2 instances that hold connections are servers to manage, and sticky sessions tie clients to instances, which the company wants to avoid.']
  }
);
FLASH.push(
  {f:'API Gateway WebSocket: connection duration and idle timeout', b:'2 hours maximum per connection; 10 minutes idle timeout. Clients need heartbeats and reconnect logic; a reconnect gets a new connection ID.'},
  {f:'WebSocket message size and billing unit', b:'128 KB per message, sent in 32 KB frames. Billed per message (32 KB units) plus connection minutes.'},
  {f:'The three predefined WebSocket routes', b:'$connect (authorize here, store connection ID), $disconnect (best effort), $default (non-JSON or no route matched). Custom routes use a route selection expression such as $request.body.action.'},
  {f:'How a backend pushes to one WebSocket client', b:'SigV4-signed POST to https://{api-id}.execute-api.{region}.amazonaws.com/{stage}/@connections/{id}. GET = status, DELETE = disconnect. GoneException = client already gone.'}
);
SOURCES.push(
  {s:'d3s09', t:'Manage connected users: $connect and $disconnect routes', u:'https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-websocket-api-route-keys-connect-disconnect.html'},
  {s:'d3s09', t:'Create routes for WebSocket APIs in API Gateway', u:'https://docs.aws.amazon.com/apigateway/latest/developerguide/websocket-api-develop-routes.html'},
  {s:'d3s09', t:'Use @connections commands in your backend service', u:'https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-how-to-call-websocket-api-connections.html'},
  {s:'d3s09', t:'Amazon API Gateway quotas for WebSocket APIs', u:'https://docs.aws.amazon.com/apigateway/latest/developerguide/apigateway-execution-service-websocket-limits-table.html'},
  {s:'d3s09', t:'Amazon API Gateway pricing', u:'https://aws.amazon.com/api-gateway/pricing/'},
  {s:'d3s09', t:'Using time to live (TTL) in DynamoDB', u:'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/TTL.html'},
  {s:'d3s09', t:'Amazon ElastiCache for Valkey (What\'s New, Oct 2024)', u:'https://aws.amazon.com/about-aws/whats-new/2024/10/amazon-elasticache-valkey'}
);
