Object.assign(QUIZ, {
  d3s10: [
    {q:'A company runs dozens of on-premises Java applications that exchange messages through Apache ActiveMQ using the JMS API. It wants to move the broker to AWS quickly, with no changes to application code and no single point of failure. What should it use?',
     o:['Amazon SQS FIFO queues with the AWS SDK for Java','Amazon MQ for ActiveMQ with an active/standby broker in two Availability Zones','Amazon MQ for RabbitMQ with a single-instance broker','Amazon SNS topics with SQS subscriptions'],
     a:1,
     w:['SQS uses its own API, so every producer and consumer would need new messaging code, which breaks the no-code-change requirement.',
        'Right: Amazon MQ for ActiveMQ speaks the same JMS and OpenWire interfaces, so apps change only the endpoint and credentials. Active/standby keeps a standby broker in a second AZ on shared storage.',
        'RabbitMQ does not implement the ActiveMQ client protocol these JMS apps use, and a single-instance broker is a single point of failure.',
        'SNS and SQS would also require rewriting the apps to the AWS SDK.'],
     k:['1.3.3']},
    {q:'A team exposes a legacy SOAP service to a new mobile app that sends and expects JSON. They try an HTTP API with a body mapping to build the XML envelope and cannot find the option. Why, and what should they do?',
     o:['HTTP APIs do not support request body transformation; use a REST API with a Lambda integration that builds the SOAP request and converts the XML reply to JSON','HTTP APIs support it only with a Lambda authorizer; add an authorizer','Body mapping is supported only for WebSocket APIs; switch to WebSocket','API Gateway cannot call SOAP services; use an EC2 proxy instead'],
     a:0,
     w:['Right: body transformation is a REST API feature, and HTTP APIs can map only headers, query strings and paths. Because the XML reply must be parsed, a Lambda translator behind the REST API is the practical choice.',
        'Authorizers control access; they do not add body transformation to HTTP APIs.',
        'WebSocket APIs are for persistent two-way connections, not a request-response SOAP facade.',
        'API Gateway can send any HTTP request body to a backend, including SOAP over HTTP; an EC2 proxy only adds servers to run.'],
     k:['1.3.3']},
    {q:'A mainframe writes fixed-width order records to an Amazon MQ queue. New services on an EventBridge bus need clean JSON events, and records of type TEST must be dropped. The team wants no polling code of its own. What fits best?',
     o:['A Lambda function on a 1-minute EventBridge Scheduler schedule that reads the queue and calls PutEvents','An EventBridge Pipe with Amazon MQ as source, a filter for TEST records, a Lambda enrichment that parses the fixed-width line, and the event bus as target','An AppFlow flow from Amazon MQ to EventBridge','Change the mainframe program to emit JSON'],
     a:1,
     w:['A scheduled reader is the polling code the team wants to avoid, adds up to a minute of delay and must handle batching and failures itself.',
        'Right: Pipes read from Amazon MQ for you, filter before you pay for processing, call the enrichment synchronously to transform each record, and deliver to the bus.',
        'AppFlow connects SaaS applications such as Salesforce or ServiceNow with AWS; Amazon MQ is not one of its sources.',
        'Changing the legacy program is the costly change an integration layer exists to avoid, and the stem gives no sign it is possible.'],
     k:['1.3.3']},
    {q:'Which TWO statements about Amazon MQ are correct? (Choose TWO.)',
     o:['It is the right choice when existing applications use standard broker protocols such as JMS, AMQP, MQTT or STOMP and should not be rewritten','A RabbitMQ cluster deployment runs 3 nodes across 3 Availability Zones behind a Network Load Balancer','It scales without limits like Amazon SQS, so no instance size is chosen','It can run any commercial message broker engine','Amazon MQ for ActiveMQ achieves high availability with a 3-node cluster behind an Application Load Balancer'],
     a:[0, 1],
     w:['Correct: protocol compatibility is the reason Amazon MQ exists; apps move by changing endpoints, not code. For new applications AWS recommends SQS and SNS.',
        'Correct: the RabbitMQ cluster deployment places 3 broker nodes in 3 AZs behind an NLB.',
        'A broker runs on an instance type you choose; SQS and SNS are the near-unlimited, pay-per-request services.',
        'Amazon MQ offers two engines only: Apache ActiveMQ and RabbitMQ.',
        'ActiveMQ uses active/standby with 2 brokers in 2 AZs on shared storage, not a 3-node cluster behind an ALB.'],
     k:['1.3.3']}
  ]
});
EXAM.push(
  {s:'d3s10', k:['1.3.3'], q:'A logistics company is moving an order platform to AWS. Twenty on-premises .NET and Java applications publish and consume messages through an Apache ActiveMQ 5.x broker using NMS, JMS and OpenWire. The company cannot change application code this year. A new serverless team wants to process the same order messages with Lambda functions, and the operations team requires the broker to survive the loss of an Availability Zone with the least operational overhead. Which solution will meet these requirements?',
   o:['Replace ActiveMQ with Amazon SQS standard queues and give the application teams the AWS SDK to update their clients','Deploy Amazon MQ for ActiveMQ as an active/standby broker across two Availability Zones, point the applications at the failover endpoints, and add a Lambda event source mapping on the order queue for the serverless team','Install ActiveMQ on two EC2 instances in an Auto Scaling group behind a Network Load Balancer, and have Lambda poll the broker every minute','Deploy Amazon MQ for RabbitMQ as a 3-node cluster and configure the applications to use AMQP 0-9-1'],
   a:1,
   w:['SQS requires rewriting all twenty applications to a different API, which the company cannot do this year.',
      'Right: Amazon MQ for ActiveMQ keeps NMS, JMS and OpenWire compatible, so only endpoints change. Active/standby across two AZs on shared storage survives an AZ loss, AWS manages patching and failover, and a Lambda event source mapping lets the new team consume without touching producers.',
      'A self-managed broker on EC2 means patching, storage replication and failover design, which is more operational overhead, and scheduled polling adds delay and code.',
      'Moving the clients from OpenWire, JMS and NMS to RabbitMQ AMQP 0-9-1 is a code change.']
  },
  {s:'d3s10', k:['1.3.3'], q:'A bank has a core system on premises that exposes account operations only as a SOAP/XML web service over a Direct Connect link. A new mobile banking app must call a JSON REST API. The bank wants per-client API keys and throttling, request validation before traffic reaches the core system, and no changes to the core system. Later, the bank plans to move individual operations off the core system one at a time without changing the mobile app. Which combination of steps will meet these requirements? (Choose TWO.)',
   o:['Create an API Gateway REST API with API keys, usage plans and request validation as the single entry point for the app','Integrate each REST method with a Lambda function in a VPC that builds the SOAP envelope, calls the core system over Direct Connect and converts the XML reply to JSON','Create an API Gateway HTTP API and use body mapping to convert JSON to SOAP XML','Have the mobile app call the SOAP service directly through a public endpoint on the core system','Deploy Amazon MQ for RabbitMQ in front of the core system to convert JSON to SOAP'],
   a:[0, 1],
   w:['Correct: REST APIs provide API keys, usage plans for per-client throttling and request validation, and a stable facade lets the bank later route single operations to new services without changing the app.',
      'Correct: the Lambda translator is the anti-corruption layer. It speaks SOAP to the unchanged core system over the private link and gives the app JSON, and parsing XML replies needs code rather than a mapping template.',
      'HTTP APIs cannot transform request bodies and do not offer API keys or usage plans.',
      'This exposes the core system to the internet and forces XML into the mobile app, breaking the JSON requirement and the facade goal.',
      'A message broker does not translate JSON into SOAP calls, and the core system exposes a synchronous web service, not a queue.']
  }
);
FLASH.push(
  {f:'Amazon MQ: engines and HA deployments', b:'ActiveMQ: active/standby, 2 brokers in 2 AZs on shared storage. RabbitMQ: cluster of 3 nodes in 3 AZs behind an NLB. Choose it to move broker apps without code changes.'},
  {f:'Amazon MQ ActiveMQ 5.18 status (Dec 2026)', b:'Support for ActiveMQ 5.18 ends 15 Mar 2027; 5.19 is available. RabbitMQ 4.2 (Nov 2025) adds native AMQP 1.0.'},
  {f:'API Gateway body transformation: REST vs HTTP API', b:'REST APIs: VTL mapping templates transform request and response bodies. HTTP APIs: parameter mapping only (headers, query strings, paths), no body transformation.'},
  {f:'EventBridge Pipes enrichment options', b:'Lambda, Step Functions Express (synchronous only), API Gateway, API destination. Called synchronously; response up to 6 MB; an empty response drops the event.'}
);
SOURCES.push(
  {s:'d3s10', t:'Amazon MQ broker architecture', u:'https://docs.aws.amazon.com/amazon-mq/latest/developer-guide/amazon-mq-broker-architecture.html'},
  {s:'d3s10', t:'Amazon MQ release notes (ActiveMQ 5.18 end of support)', u:'https://docs.aws.amazon.com/amazon-mq/latest/developer-guide/amazon-mq-release-notes.html'},
  {s:'d3s10', t:'Amazon MQ vs Amazon SQS - AWS comparison', u:'https://aws.amazon.com/compare/mq-and-sqs/'},
  {s:'d3s10', t:'Mapping template transformations for REST APIs', u:'https://docs.aws.amazon.com/apigateway/latest/developerguide/models-mappings.html'},
  {s:'d3s10', t:'Choose between REST APIs and HTTP APIs', u:'https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-vs-rest.html'},
  {s:'d3s10', t:'Event enrichment in Amazon EventBridge Pipes', u:'https://docs.aws.amazon.com/eventbridge/latest/userguide/pipes-enrichment.html'},
  {s:'d3s10', t:'Anti-corruption layer pattern - AWS Prescriptive Guidance', u:'https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/acl.html'},
  {s:'d3s10', t:'Amazon AppFlow flows', u:'https://docs.aws.amazon.com/appflow/latest/userguide/flows.html'}
);
