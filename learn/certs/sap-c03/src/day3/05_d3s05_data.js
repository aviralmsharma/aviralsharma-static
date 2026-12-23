Object.assign(QUIZ, {
  d3s05: [
    {q:'An ECR lifecycle policy has two rules. Rule A has rulePriority 1, tagStatus any, imageCountMoreThan 50, action expire. Rule B has rulePriority 2, tagStatus tagged, tagPatternList prod*, sinceImagePulled 365 days, action transition to archive. What is wrong with this policy?',
     o:['Nothing; ECR evaluates the most specific rule first regardless of priority','A rule with tagStatus any must have the highest rulePriority value and be evaluated last, so rule A must get a higher number than rule B','Transition actions are allowed only for untagged images','sinceImagePulled can be combined only with the expire action'],
     a:1,
     w:['ECR does not reorder rules by specificity. It applies them strictly by rulePriority, lowest first.',
        'Correct: the any rule must come last. As written it would also catch prod images before rule B could archive them, which ECR prevents by requiring the any rule to have the highest priority number.',
        'Transition to archive works with tagged and untagged selections; the restriction is that the target storage class must be archive.',
        'sinceImagePulled works with expire and with transition; archiving images nobody pulls is exactly its main use.'],
     e:'Lifecycle rules run by rulePriority, lowest first, and the tagStatus any rule goes last.',
     k:['1.1.8']},
    {q:'A platform team sets up cross-account ECR replication from a build account to three workload accounts. Images are never replicated. CloudTrail shows ReplicateImage calls failing with access denied. Where must the missing permission be configured?',
     o:['In a repository policy on each source repository that allows the workload accounts to pull','In the service-linked role of the build account, by adding ecr:ReplicateImage','In a registry permissions policy in each destination account that allows the build account ecr:ReplicateImage and ecr:CreateRepository','In an SCP that allows ecr:ReplicateImage for the organization'],
     a:2,
     w:['Source repositories need no policy for replication. A pull policy is a different mechanism (cross-account pulls), not replication.',
        'The service-linked role is created and managed by ECR, and the denial comes from the destination, which has not granted access.',
        'Correct: cross-account replication needs configuration only on the destination: a registry permissions policy that lets the source account replicate (and create repositories, unless they already exist).',
        'SCPs can only limit permissions; they never grant them. Without the destination registry policy the call is still denied.'],
     k:['1.1.8']},
    {q:'A repository uses IMMUTABLE_WITH_EXCLUSION with the exclusion filter latest. The pipeline pushes app:2.3.0 and moves latest to it. Later a developer pushes a different build tagged both 2.3.0 and latest. What happens?',
     o:['Both tags move to the new build, because exclusions apply to every tag in the same push','The push of 2.3.0 is rejected with ImageTagAlreadyExistsException, while latest can be moved by a push that uses only excluded tags','Both tags are rejected, because immutability applies to all tags once any tag is immutable','ECR keeps both builds under tag 2.3.0 and returns the newest on pull'],
     a:1,
     w:['Exclusions apply per tag. 2.3.0 is not excluded, so it cannot be reused.',
        'Correct: 2.3.0 is immutable and already exists, so ECR rejects it; latest matches the exclusion filter and stays mutable.',
        'Since Jul 2025 exclusion filters exist precisely so some tags stay mutable inside an immutable repository.',
        'A tag points to exactly one image in a repository; ECR never stores two images under one tag.'],
     k:['1.1.8']},
    {q:'A security team wants to prove that only images built by the release pipeline run on its Amazon EKS clusters, and to catch vulnerabilities in Python and Java packages inside the images, including CVEs published after deployment. Which TWO measures meet these goals? (Choose TWO.)',
     o:['Turn on ECR enhanced scanning with continuous scanning for the release repositories','Turn on ECR basic scanning with scan on push for the release repositories','Configure ECR managed signing with an AWS Signer profile for the release repositories, and verify signatures in an admission controller such as Kyverno or Gatekeeper with Ratify','Enable tag immutability, which proves that the image was built by the pipeline','Add an ECR lifecycle policy that expires images older than 30 days'],
     a:[0, 2],
     w:['Correct: enhanced scanning (Amazon Inspector) covers OS and programming-language packages and keeps rescanning when new CVEs appear.',
        'Basic scanning checks OS packages only and scans once on push or manually, so it misses language-package CVEs and later CVEs.',
        'Correct: managed signing signs each push with AWS Signer, and an admission controller rejects pods whose images lack a trusted signature, proving provenance.',
        'Immutability stops a tag from being overwritten, but it says nothing about who built or pushed the image.',
        'Expiring old images reduces storage and exposure, but it neither proves provenance nor finds CVEs.'],
     k:['1.1.8']}
  ]
});
EXAM.push(
  {s:'d3s05', k:['1.1.8'],
   q:'A company builds container images in a central build account and deploys them to Amazon EKS clusters in production accounts in us-east-1 and eu-west-1. Every production cluster must pull images from a registry in its own account and Region. Repositories in the production accounts must have tag immutability and the same lifecycle policy as the build account. Images must keep arriving even if the build account is unavailable for a day, and images built before the setup must also be available. The team wants the least custom code. Which solution will meet these requirements?',
   o:['Configure ECR private replication rules in the build account to each production account and Region, add a registry permissions policy in each production account allowing replication and repository creation, define repository creation templates in the production accounts with immutability and the lifecycle policy, and run replication backfill for existing images','Grant each production account pull access to the build account repositories through repository policies, and set tag immutability and lifecycle policies only in the build account','Write a Lambda function triggered by ECR push events that copies each image to the production registries and applies tag immutability and lifecycle policies to each repository','Configure replication from the build account to one production account, and a second replication rule in that production account to the other Region'],
   a:0,
   w:['Correct: replication delivers images into each account and Region so pulls stay local and keep working if the build account is down; the destination registry policy authorizes it; creation templates apply immutability and lifecycle settings, which replication does not copy; backfill brings over older images.',
      'Pulling cross-account from the build account breaks the requirement to pull from each production account and Region, and fails when the build account is unavailable.',
      'This works but is custom code to build and maintain, while replication, creation templates and backfill are managed features.',
      'ECR replicates only once per push; an image replicated into the first production account is not replicated again by that account\'s rules, so the second Region never receives it.']},
  {s:'d3s05', k:['1.1.8'],
   q:'A company stores 4,000 images per month in Amazon ECR. Storage costs are rising. Untagged images left by multi-stage builds are useless after a week. Release images tagged rel-* must be kept for 3 years for audits but are almost never pulled after 6 months, and restoring one within an hour is acceptable. Development images tagged dev-* must be overwritten by every build, while release tags must never change. Which combination of steps will meet these requirements MOST cost-effectively? (Choose TWO.)',
   o:['Set the repositories to IMMUTABLE_WITH_EXCLUSION with an exclusion filter of dev-*','Set the repositories to MUTABLE so that both dev and release tags can be updated, and rely on code review to protect release tags','Create a lifecycle policy with a rule that expires untagged images 7 days after push, and a rule for rel-* that transitions images to the archive storage class 180 days after their last pull','Create an S3 Lifecycle configuration on the ECR bucket that moves rel-* layers to S3 Glacier Deep Archive','Create a lifecycle policy that expires rel-* images 180 days after push and export them to Amazon S3 with a scheduled AWS Batch job'],
   a:[0, 2],
   w:['Correct: immutability with an exclusion keeps rel-* tags fixed while dev-* tags can be overwritten by every build.',
      'Fully mutable repositories cannot guarantee that release tags never change; code review is not a control the registry enforces.',
      'Correct: expiring untagged images removes waste, and sinceImagePulled with a transition to archive keeps release images cheaply; restores take about 20 minutes, inside the one-hour tolerance.',
      'ECR storage is managed by the service and is not an S3 bucket you can configure; lifecycle policies are the only control.',
      'Exporting images with a batch job is custom work, and expired images would have to be rebuilt into ECR before anyone could pull them.']}
);
FLASH.push(
  {f:'ECR lifecycle rule parts', b:'rulePriority (lowest first; tagStatus any last). tagStatus tagged (tagPatternList or tagPrefixList), untagged, any. countType imageCountMoreThan, sinceImagePushed, sinceImagePulled, sinceImageTransitioned. Action expire or transition to archive. Applies within 24 h.'},
  {f:'ECR archive storage class', b:'Nov 2025: for rarely pulled images kept for compliance. 90-day minimum storage charge, restore about 20 minutes, set by lifecycle transition (for example by days since last pull).'},
  {f:'ECR cross-account replication permissions', b:'Only the destination needs a registry permissions policy: ecr:ReplicateImage, ecr:CreateRepository (and ecr:ReplicateImageDelete if delete replication is on). Only new pushes replicate; backfill for older images; one hop per push; settings via repository creation templates.'},
  {f:'ECR managed signing', b:'Nov 2025: signs on push through AWS Signer, up to 10 signing rules per registry with repository filters, signs with the pusher identity (needs signer:SignPayload), profile in the same Region (other account allowed). Verify with Notation or an admission controller.'},
  {f:'ECR basic vs enhanced scanning', b:'Basic: AWS native, OS packages, on push or manual (Clair removed Feb 2026). Enhanced: Amazon Inspector, OS and language packages, on push or continuous with a rescan duration (default 7 days for new accounts).'}
);
SOURCES.push(
  {s:'d3s05', t:'Lifecycle policy properties in Amazon ECR', u:'https://docs.aws.amazon.com/AmazonECR/latest/userguide/lifecycle_policy_parameters.html'},
  {s:'d3s05', t:'Preventing image tags from being overwritten in Amazon ECR', u:'https://docs.aws.amazon.com/AmazonECR/latest/userguide/image-tag-mutability.html'},
  {s:'d3s05', t:'Private image replication in Amazon ECR', u:'https://docs.aws.amazon.com/AmazonECR/latest/userguide/replication.html'},
  {s:'d3s05', t:'Sync an upstream registry with an Amazon ECR private registry (pull through cache)', u:'https://docs.aws.amazon.com/AmazonECR/latest/userguide/pull-through-cache.html'},
  {s:'d3s05', t:'Managed signing - Amazon ECR', u:'https://docs.aws.amazon.com/AmazonECR/latest/userguide/managed-signing.html'},
  {s:'d3s05', t:'Amazon ECR archive storage class for container images (What\'s New, Nov 2025)', u:'https://aws.amazon.com/about-aws/whats-new/2025/11/amazon-ecr-archive-storage-class-container-images/'},
  {s:'d3s05', t:'Announcing container image signing with AWS Signer and Amazon EKS - AWS Containers Blog', u:'https://aws.amazon.com/blogs/containers/announcing-container-image-signing-with-aws-signer-and-amazon-eks/'},
  {s:'d3s05', t:'Amazon ECR document history (scanning, replication, pull through cache changes)', u:'https://docs.aws.amazon.com/AmazonECR/latest/userguide/doc-history.html'}
);
