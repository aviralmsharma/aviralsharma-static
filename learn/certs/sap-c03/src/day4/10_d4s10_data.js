Object.assign(QUIZ, {
  d4s10: [
    {q:'A SageMaker AI real-time endpoint shows rising end-to-end latency. ModelLatency is flat, while OverheadLatency has doubled. What does this tell the team?',
     o:['The model container is slower, so the team should profile the inference code','The extra time is spent outside the model code, in SageMaker AI request handling around it, so the team should look at the platform side and payloads rather than the model','The client network is slow, because OverheadLatency measures time on the internet','The endpoint is throttling, because OverheadLatency counts queued requests that were rejected'],
     a:1,
     w:['ModelLatency covers the time the model container takes to respond; it is flat, so the model code is not the cause.',
        'Right: total latency is network plus overhead plus model. OverheadLatency is the time SageMaker AI adds outside the container, so its rise points away from the model. Both metrics are in microseconds.',
        'Client network time is not part of either metric; OverheadLatency is measured inside SageMaker AI.',
        'Rejected requests appear as 4XX or 5XX errors, not as overhead latency of successful calls.'],
     k:['5.3.5']},
    {q:'A company runs RAG on self-managed OpenSearch with a model on SageMaker AI, without a Bedrock knowledge base. It wants judge-based scores for faithfulness, citation precision and correctness. What is the simplest AWS approach?',
     o:['Move the documents into a Bedrock knowledge base first, because RAG evaluation works only with knowledge bases','Run a Bedrock automatic (programmatic) evaluation with the toxicity metric','Run a Bedrock retrieve-and-generate RAG evaluation that brings its own inference responses: the retrieved passages and answers produced by the existing system','Use SageMaker Model Monitor model quality monitoring on the endpoint'],
     a:2,
     w:['Not required: Bedrock RAG evaluation accepts responses from any RAG system, so no migration is needed just to evaluate.',
        'Programmatic metrics such as toxicity do not measure faithfulness or citation quality of a RAG answer.',
        'Right: with bring-your-own inference responses, the Bedrock judge scores outputs generated elsewhere on retrieve-and-generate metrics such as faithfulness, citation precision and correctness.',
        'Model Monitor targets tabular data and prediction drift, not RAG answer quality, and it is closed to new customers (Legacy).'],
     k:['5.2.4']},
    {q:'Users of a streaming chat assistant on Bedrock say they wait too long before any text appears, and some requests fail during peaks. Which TWO CloudWatch metrics in AWS/Bedrock should the team alarm on first? (Choose TWO.)',
     o:['TimeToFirstToken','InvocationLatency','InvocationThrottles','Invocations','ModelLatency'],
     a:[0, 2],
     w:['Correct: TimeToFirstToken measures how long until the first token is returned on streaming APIs, which is the wait users feel.',
        'Incorrect: InvocationLatency runs to the last token, so it mixes wait time with answer length.',
        'Correct: failures during peaks point to throttling, and throttled calls are counted in InvocationThrottles only.',
        'Incorrect: throttled calls are not counted in Invocations, so it would even fall during the problem.',
        'Incorrect: ModelLatency is a SageMaker AI endpoint metric, not a Bedrock one.'],
     k:['5.3.5']},
    {q:'In December 2026 a new customer deploys a tabular fraud model on a SageMaker AI endpoint and needs alerts when the distribution of input features drifts from the training data. Which approach fits a new design?',
     o:['Enable SageMaker Model Monitor data quality monitoring with Clarify feature attribution drift','Use Bedrock model evaluation with LLM-as-a-judge on the endpoint outputs','Rely on the endpoint Invocation5XXErrors alarm, because drift raises model errors','Use the open-source monitoring path AWS recommends on SageMaker AI (MLflow with Evidently AI), publish drift metrics to CloudWatch and alarm on them'],
     a:3,
     w:['Model Monitor and Clarify are closed to new customers since 30 Jul 2026 (Legacy), so a new customer cannot start using them.',
        'An LLM judge scores generated text; it does not compare feature distributions of a tabular model with its training baseline.',
        'Drifted inputs usually still return valid predictions, so error metrics stay normal while accuracy decays.',
        'Right: AWS points new customers to MLflow plus Evidently on SageMaker AI, with dashboards and CloudWatch metrics and anomaly alarms for drift.'],
     k:['5.3.5']}
  ]
});
EXAM.push(
  {s:'d4s10', k:['5.2.4', '5.3.5'],
   q:'An insurance company runs a claims agent on Amazon Bedrock AgentCore Runtime. Product teams change prompts and tool descriptions every week. Leadership requires that no change reaches production if task completion or response quality is worse than the current version on a set of 300 reference conversations, and that quality in production is scored continuously with alerts when it drops. The company has no budget for human reviewers and wants the least operational overhead. Which solution will meet these requirements?',
   o:['Run a Bedrock human-based evaluation job with an internal work team for every change, and alarm on AgentCore Runtime latency in production.',
      'Add an AgentCore Evaluations on-demand evaluation of the candidate against the 300 reference conversations as a pipeline stage that blocks promotion on regression, and enable AgentCore online evaluation on production traces with alerts.',
      'Enable SageMaker Model Monitor model quality monitoring for the agent and compare its reports manually before each release.',
      'Create CloudWatch alarms on the AWS/Bedrock-AgentCore Latency, Throttles and error metrics and roll back any release that raises them.'],
   a:1,
   w:['Human evaluation needs reviewers the company cannot pay for and adds days to a weekly cycle; latency alarms do not score quality.',
      'Right: on-demand evaluation supports CI/CD regression testing with ground truth and built-in evaluators for task completion and quality; online evaluation samples and scores live traces, with alerts through AgentCore Observability.',
      'Model Monitor is for classic ML endpoints, is closed to new customers, and manual comparison is high overhead.',
      'Operational metrics catch slowness and failures but miss a change that makes answers worse, which is what leadership requires.']},
  {s:'d4s10', k:['5.2.4'],
   q:'A legal-tech startup must choose one of three foundation models on Amazon Bedrock for contract summarization and must also tune the retrieval of its Bedrock knowledge base. It has 2,000 sample contracts with reference summaries and a list of questions with the passages that should be retrieved. The team needs scores for correctness, completeness and harmfulness of each model with minimal human effort, and separate scores of how relevant and complete the retrieved passages are. Which combination of steps will meet these requirements? (Choose TWO.)',
   o:['Run a Bedrock model evaluation job using LLM-as-a-judge for each candidate model on the 2,000 contracts, with correctness, completeness and harmfulness metrics.',
      'Run a Bedrock human-based evaluation job with a work team of paralegals to rate all 6,000 summaries.',
      'Run a Bedrock RAG evaluation job of type retrieve only on the knowledge base with the question list as ground truth, measuring context relevance and context coverage.',
      'Enable SageMaker Model Monitor on the knowledge base to measure retrieval drift.',
      'Compare the models by their InvocationLatency and OutputTokenCount metrics in CloudWatch.'],
   a:[0, 2],
   w:['Correct: LLM-as-a-judge gives human-like quality scores such as correctness and completeness plus responsible-AI metrics such as harmfulness, at scale and without reviewers.',
      'Incorrect: rating 6,000 summaries by hand contradicts "minimal human effort"; human jobs suit small calibration samples.',
      'Correct: retrieve-only RAG evaluation scores the retrieved passages; context coverage uses the ground truth the team already has.',
      'Incorrect: Model Monitor targets SageMaker AI endpoints, does not evaluate knowledge base retrieval, and is closed to new customers.',
      'Incorrect: latency and token counts describe speed and cost, not the quality of a summary.']}
);
FLASH.push(
  {f:'Bedrock Evaluations job types', b:'Automatic (accuracy, robustness, toxicity), LLM-as-a-judge (quality and responsible-AI metrics, custom metrics), human (own work team, $0.21 per task); RAG retrieve only or retrieve and generate; bring your own inference responses.'},
  {f:'AgentCore Evaluations (GA 31 Mar 2026)', b:'On-demand (tests, CI/CD regression) and online (samples live traces); 13 built-in evaluators; ground truth (reference answers, assertions, tool sequences); custom LLM or Lambda evaluators; results in AgentCore Observability.'},
  {f:'TimeToFirstToken vs InvocationLatency', b:'TimeToFirstToken: wait to first token, streaming APIs only (2026). InvocationLatency: ms to the last token. Throttled calls count in InvocationThrottles, not Invocations.'},
  {f:'ModelLatency vs OverheadLatency (SageMaker AI)', b:'Both microseconds. ModelLatency = time in the model container; OverheadLatency = time SageMaker AI adds around it. Total = network + overhead + model.'},
  {f:'Model drift monitoring in 2026', b:'SageMaker Model Monitor and Clarify closed to new customers 30 Jul 2026 (Legacy). New designs: MLflow with Evidently AI on SageMaker AI, QuickSight, CloudWatch metrics and anomaly alarms.'}
);
SOURCES.push(
  {s:'d4s10', t:'Evaluate the performance of Amazon Bedrock resources', u:'https://docs.aws.amazon.com/bedrock/latest/userguide/evaluation.html'},
  {s:'d4s10', t:'Evaluate RAG sources using Amazon Bedrock evaluations', u:'https://docs.aws.amazon.com/bedrock/latest/userguide/evaluation-kb.html'},
  {s:'d4s10', t:'Amazon Bedrock AgentCore Evaluations is now generally available', u:'https://aws.amazon.com/about-aws/whats-new/2026/03/agentcore-evaluations-generally-available/'},
  {s:'d4s10', t:'Monitor Amazon Bedrock with CloudWatch metrics', u:'https://docs.aws.amazon.com/bedrock/latest/userguide/monitoring-cw.html'},
  {s:'d4s10', t:'AgentCore runtime observability metrics', u:'https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/observability-runtime-metrics.html'},
  {s:'d4s10', t:'SageMaker AI metrics in CloudWatch (ModelLatency, OverheadLatency)', u:'https://docs.aws.amazon.com/sagemaker/latest/dg/monitoring-cloudwatch.html'},
  {s:'d4s10', t:'SageMaker Model Monitor availability change', u:'https://docs.aws.amazon.com/sagemaker/latest/dg/model-monitor-availability-change.html'},
  {s:'d4s10', t:'SageMaker AI deployment guardrails (auto-rollback on alarms)', u:'https://docs.aws.amazon.com/sagemaker/latest/dg/deployment-guardrails.html'}
);
// added: Domain 5 extra exam question
EXAM.push(
  {s:"d4s10", k:["5.2.4", "5.3.5"],
   q:"A payments company runs a fraud-scoring model on an Amazon SageMaker AI real-time endpoint that handles 3,000 requests per second. Data scientists trained a new model version. Before the new version answers any customer request, the team must compare its latency and error rate with the current version on real production requests for one week, while customers keep receiving only the current version's predictions. After sign-off, traffic must move to the new version in steps, and the endpoint must return to the current version automatically if the latency or 5XX alarms fire. It is December 2026, and the team wants managed SageMaker AI features with the least custom code. Which solution will meet these requirements?",
   o:["Add the new version as a second production variant with a 10% weight for one week and compare the variant metrics in CloudWatch, then shift the weights step by step with a script that reverts them when an alarm fires.",
      "Run an Amazon Bedrock model evaluation job with LLM-as-a-judge on a sample of last month's requests, then update the endpoint with deployment guardrails using linear traffic shifting and auto-rollback on the latency and 5XX alarms.",
      "Run a SageMaker AI shadow test that copies a share of live requests to the new version as a shadow variant for one week, then update the endpoint with deployment guardrails using canary traffic shifting and auto-rollback on the alarms.",
      "Run a SageMaker AI shadow test that copies a share of live requests to the new version for one week, then shift all traffic at once and schedule SageMaker Model Monitor with a Lambda function that redeploys the old version on violations."],
   a:2,
   w:["Breaks the no-customer-impact and least-code requirements. With a 10% weight, customers receive the new version's predictions during the test week, and the revert script is custom code where deployment guardrails roll back on alarms natively.",
      "Breaks the real production requests requirement. A Bedrock evaluation job scores model output on a stored dataset; it does not send live traffic to a SageMaker AI fraud model or measure its latency and errors under production load.",
      "Correct. A shadow test copies production requests to the shadow variant and returns only the production variant's responses to callers. Deployment guardrails then shift traffic by canary (or linear) with a baking period and roll back automatically on CloudWatch alarms.",
      "Breaks the stepped rollout and managed rollback requirements, and relies on a Legacy service: Model Monitor is closed to new customers since 30 Jul 2026, so it is not valid for a new design, and the Lambda redeploy is custom code."]}
);
