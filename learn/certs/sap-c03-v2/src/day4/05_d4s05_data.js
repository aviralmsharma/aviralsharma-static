Object.assign(QUIZ, {
  d4s05: [
    {q:'A team wants to move a PyTorch image model that needs a GPU from a real-time endpoint to Amazon SageMaker Serverless Inference, because traffic is idle most of the night. Requests are 2 MB images and must be answered in under 10 seconds. What happens?',
     o:['It works: Serverless Inference picks a GPU automatically when the container needs one','It does not work: Serverless Inference has no GPUs, so the model stays on a real-time endpoint (possibly with inference components and scale to zero) or moves to async if callers can wait','It works only if memory is set to the maximum of 6,144 MB','It does not work, because Serverless Inference payloads are limited to 1 MB'],
     a:1,
     w:['Serverless Inference does not offer GPUs at all; there is no automatic GPU selection.',
        'Correct: GPUs are in the serverless feature exclusions. A real-time endpoint with inference components can scale to zero (scale-out takes minutes); async can scale to zero if a delay is acceptable.',
        'Memory size (1,024 to 6,144 MB) sets CPU and RAM, not GPU access. Even the maximum gives no GPU.',
        'The serverless payload limit is 4 MB, so 2 MB images would fit. The GPU is the blocker.'],
     e:'Serverless: 4 MB, 60 s, max concurrency 200, no GPU.',
     k:['1.2.3']},
    {q:'An insurer must run a document model on scanned claim files of 200 to 600 MB. Each inference takes 10 to 25 minutes. Requests arrive in bursts during business hours and almost never at night. The claims app must be told when each result is ready. Which inference option fits?',
     o:['A real-time endpoint with a larger instance type and a longer client timeout','Serverless Inference with provisioned concurrency during business hours','Asynchronous Inference with input and output in S3, SNS success and error notifications, and scaling to zero instances at night','Batch transform started for each file as it arrives'],
     a:2,
     w:['Real-time payloads are limited to 25 MB and responses to 60 s (8 minutes when streaming), so files of hundreds of MB and 25-minute runs do not fit, whatever the instance.',
        'Serverless is limited to 4 MB and 60 s. Provisioned concurrency reduces cold starts but does not raise those limits.',
        'Correct: async accepts payloads up to 1 GB and processing up to 1 hour, writes results to S3, can notify through SNS and can scale to zero when idle.',
        'Batch transform is for offline datasets. Starting one job per file adds job start-up time to each claim and has no per-request notification model.'],
     k:['1.2.3']},
    {q:'A SaaS company trains one small XGBoost model per customer and has 4,000 customers. Each model is called a few times an hour, and all use the same framework container. Which hosting design is the most cost-effective?',
     o:['One real-time endpoint per customer model','A multi-model endpoint that loads models from S3 on demand into one shared fleet','A multi-container endpoint with one container per customer','Batch transform jobs every hour for each customer'],
     a:1,
     w:['4,000 endpoints means 4,000 sets of idle instances, which is the most expensive option for rarely used models.',
        'Correct: a multi-model endpoint serves many models of the same framework from one container and fleet, loading and caching them on demand. A rarely used model pays a load delay on its first call.',
        'Multi-container endpoints host at most 15 containers and are meant for different frameworks, not thousands of models.',
        'Callers need answers when they ask, not once an hour; batch transform is for offline datasets.'],
     k:['1.2.3']},
    {q:'A team is replacing the fraud model on a busy real-time endpoint. Which TWO approaches limit the risk of the change? (Choose TWO.)',
     o:['Run a shadow test that sends a copy of production requests to the new model and compares latency and errors, while only the current model answers callers','Use deployment guardrails with blue/green canary traffic shifting, a baking period and auto rollback on CloudWatch alarms','Use Inference Recommender to shift 10 percent of live traffic to the new model','Switch the endpoint to Serverless Inference during the change so it scales automatically','Delete the old endpoint first so that the new model gets all traffic immediately and errors show quickly'],
     a:[0, 1],
     w:['Correct: shadow tests use real traffic with no user impact, because shadow responses are never returned.',
        'Correct: canary (or linear) shifting exposes a small share of users first, and alarms trigger an automatic rollback.',
        'Inference Recommender load-tests instance types for sizing. It does not shift production traffic.',
        'A real-time endpoint cannot be converted to serverless, and serverless changes nothing about deployment risk.',
        'Deleting the old version removes the rollback target and exposes every user at once: the opposite of limiting risk.'],
     k:['1.2.3']}
  ]
});
EXAM.push(
  {s:'d4s05', k:['1.2.3'], q:'A logistics company runs three ML workloads on Amazon SageMaker AI. First, a route-time model on CPU is called by drivers\' apps with 50 KB payloads; it gets bursts of traffic at the start and end of shifts and is idle for long periods, and occasional cold starts are acceptable. Second, a GPU model reads 400 MB lidar captures, takes about 15 minutes per capture, and the uploading system must be notified when results are ready. Third, every Sunday the company scores 80 million shipment records stored in Amazon S3. The company wants to minimize cost and operational effort. Which combination of options will meet these requirements? (Choose TWO.)',
   o:['Host the route-time model on Serverless Inference, and score the weekly shipment records with a batch transform job.','Host the lidar model on Asynchronous Inference with input and output in S3, SNS notifications, and scaling to zero instances when the queue is empty.','Host the lidar model on Serverless Inference with maximum memory and provisioned concurrency.','Host all three models on one always-on real-time endpoint with a GPU instance type to keep operations simple.','Host the route-time model on a real-time GPU endpoint and score the weekly shipment records through the same endpoint.'],
   a:[0, 1],
   w:['Correct: a small CPU model with idle periods and acceptable cold starts fits serverless (pay per use, scales to zero), and a scheduled scoring run of a whole dataset fits batch transform, which leaves nothing running.',
      'Correct: async accepts up to 1 GB and up to 1 hour per request, supports GPU instances, writes results to S3, can notify through SNS and can scale to zero.',
      'Serverless has no GPUs and is limited to 4 MB payloads and 60 s, so the lidar model cannot run there.',
      'An always-on GPU endpoint wastes money during idle periods, and real-time limits (25 MB, 60 s) cannot handle the 400 MB, 15-minute lidar requests.',
      'A GPU endpoint for a small CPU model costs more for nothing, and pushing 80 million records through a real-time endpoint is slower and more work than batch transform.']},
  {s:'d4s05', k:['1.2.3'], q:'A healthcare company fine-tuned an open-weight Llama 3.3 model in its own environment and stored the weights in Hugging Face safetensors format in Amazon S3. Clinician-facing apps call the model only during clinic hours, with long quiet periods. The company already uses Amazon Bedrock Guardrails and Bedrock knowledge bases for other assistants and wants this model to use the same Bedrock APIs and controls. The team does not want to choose instance types, manage scaling or run containers. Which solution will meet these requirements?',
   o:['Deploy the model to a SageMaker AI real-time endpoint on GPU instances with auto scaling, and call ApplyGuardrail from the app before and after each request.','Import the model with Amazon Bedrock Custom Model Import and invoke it on demand through the Bedrock runtime API.','Deploy the model on SageMaker AI Serverless Inference with maximum memory and provisioned concurrency during clinic hours.','Run the model on an Amazon EKS cluster with GPU nodes and Karpenter, and route requests through an Application Load Balancer.'],
   a:1,
   w:['This works technically, but the team must choose GPU instances, configure scaling and run the endpoint, which breaks "no instance types, scaling or containers".',
      'Correct: Custom Model Import supports customized Llama architectures from safetensors in S3 and serves them on demand behind the Bedrock runtime API, so Bedrock features apply and there are no instances or containers to manage.',
      'Serverless Inference has no GPUs and a 4 MB payload limit, so a large language model of this size cannot be served there.',
      'EKS with GPU nodes means running clusters, nodes and containers, the opposite of the stated operational requirement.']}
);
FLASH.push(
  {f:'SageMaker AI real-time endpoint limits', b:'Payload up to 25 MB, response within 60 s (8 minutes for streaming). Older material says 6 MB. Scale to zero only with inference components.'},
  {f:'SageMaker AI Serverless Inference limits', b:'Memory 1,024 to 6,144 MB, max concurrency up to 200 per endpoint, payload 4 MB, 60 s, no GPUs, no VPC configuration, cold starts (provisioned concurrency helps).'},
  {f:'SageMaker AI Asynchronous Inference', b:'Input in S3 up to 1 GB, processing up to 1 hour (default 15 minutes), results in S3, optional SNS success and error notifications, can scale to zero.'},
  {f:'Shadow test vs deployment guardrails', b:'Shadow test: copy of traffic to a new variant, responses never returned (real-time only). Guardrails: blue/green all-at-once, canary or linear shifting with baking period and alarm rollback (real-time and async).'},
  {f:'Multi-model vs multi-container endpoint', b:'Multi-model: many models, same framework, one container, loaded from S3 on demand. Multi-container: up to 15 different containers on one endpoint, invoked directly.'}
);
SOURCES.push(
  {s:'d4s05', t:'Inference options in SageMaker AI - SageMaker AI Developer Guide', u:'https://docs.aws.amazon.com/sagemaker/latest/dg/deploy-model-options.html'},
  {s:'d4s05', t:'Deploy models with SageMaker Serverless Inference', u:'https://docs.aws.amazon.com/sagemaker/latest/dg/serverless-endpoints.html'},
  {s:'d4s05', t:'Asynchronous inference - SageMaker AI Developer Guide', u:'https://docs.aws.amazon.com/sagemaker/latest/dg/async-inference.html'},
  {s:'d4s05', t:'Scale an endpoint to zero instances (inference components)', u:'https://docs.aws.amazon.com/sagemaker/latest/dg/endpoint-auto-scaling-zero-instances.html'},
  {s:'d4s05', t:'Deployment guardrails - SageMaker AI Developer Guide', u:'https://docs.aws.amazon.com/sagemaker/latest/dg/deployment-guardrails.html'},
  {s:'d4s05', t:'Shadow tests - SageMaker AI Developer Guide', u:'https://docs.aws.amazon.com/sagemaker/latest/dg/shadow-tests.html'},
  {s:'d4s05', t:'Custom model import - Amazon Bedrock User Guide', u:'https://docs.aws.amazon.com/bedrock/latest/userguide/model-customization-import-model.html'},
  {s:'d4s05', t:'Model Monitor availability change - SageMaker AI Developer Guide', u:'https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor-availability-change.html'}
);
