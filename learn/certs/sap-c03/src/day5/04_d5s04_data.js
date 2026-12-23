Object.assign(QUIZ, {
  d5s04: [
    {q:'An insurer must leave its mainframe before a hardware lease ends. Its experienced COBOL developers will stay and maintain the application for years, and the business wants the least change to business logic. Which approach fits best?',
     o:['Reimagine the application as microservices built from extracted business rules','Use AWS Transform for mainframe to refactor all COBOL to Java before the lease ends','Replatform: recompile the COBOL on a vendor-direct mainframe-compatible runtime on Amazon EC2','Start a new project on the AWS Mainframe Modernization Managed Runtime Environment'],
     a:2,
     w:['Reimagine changes the most and takes the longest; it fits an agility goal, not a hard exit date with least change to logic.',
        'Refactoring to Java strands the COBOL team that will maintain the app and needs a large equivalence test effort before the date.',
        'Right: the code and the skills stay, the logic is untouched, and testing focuses on the runtime, which is the fastest low-risk exit.',
        'The Managed Runtime Environment experience closed to new customers on 7 Nov 2025, so a new project cannot start there.'],
     k:['4.1.6']},
    {q:'A team plans to move a Db2 for z/OS database to Aurora PostgreSQL with AWS DMS and keep the target in sync with ongoing changes for two weeks of parallel running. What happens?',
     o:['DMS replicates the changes with CDC after the full load completes','DMS performs the full load, but CDC from Db2 for z/OS is not supported, so ongoing changes need another method or a final load in a freeze window','DMS cannot read Db2 for z/OS at all; data must be exported to S3 first','DMS supports CDC only if the task uses parallel load'],
     a:1,
     w:['That is how DMS works for many sources, but the Db2 for z/OS source supports full load tasks only.',
        'Right: the DMS Db2 for z/OS source is full load only with no CDC (and no parallel load), so the plan needs a partner change-capture product or a short freeze for a final load.',
        'DMS does support Db2 for z/OS as a source through the IBM ODBC driver; it is limited to full load.',
        'Parallel load is also not supported for this source, and it would not add CDC anyway.'],
     k:['4.1.6']},
    {q:'A mainframe application has no current documentation, and the original developers have left. Before choosing a modernization path, the company wants to understand what the code does, its business rules and how it splits into business domains. What should it use?',
     o:['AWS Transform for mainframe analysis, documentation, business rule extraction and decomposition','AWS Mainframe Modernization self-managed experience with Rocket','Porting Assistant for .NET','AWS Migration Hub Refactor Spaces'],
     a:0,
     w:['Right: AWS Transform for mainframe analyzes COBOL, PL/I, JCL, CICS, Db2 and VSAM, generates documentation, extracts business rules and proposes domains and waves for people to approve.',
        'The self-managed experience was a runtime and tooling bundle and closed to new customers on 30 Jul 2026; it is not an analysis answer for a new project.',
        'Porting Assistant was a .NET tool and closed to new customers on 7 Nov 2025.',
        'Refactor Spaces routed traffic for strangler fig refactoring, does not analyze code, and closed to new customers on 7 Nov 2025.'],
     k:['4.1.6']},
    {q:'A company runs ASP.NET Web Forms applications on .NET Framework with SQL Server on Amazon EC2. It wants to remove Windows and SQL Server licence costs with as much automation as possible. Which TWO steps fit? (Choose TWO.)',
     o:['Use AWS Transform for .NET to port the apps to cross-platform .NET on Linux, converting Web Forms to Blazor','After porting, use AWS Transform full-stack Windows modernization to convert the SQL Server schema and stored procedures to Aurora PostgreSQL and update the data access code','Use App2Container to containerize the Windows apps as they are','Rewrite the applications in Java on Lambda','Move SQL Server to RDS for SQL Server with licence included'],
     a:[0, 1],
     w:['Correct: AWS Transform for .NET ports .NET Framework to cross-platform .NET, so the apps run on Linux, and converts Web Forms UIs to Blazor.',
        'Correct: full-stack Windows modernization converts SQL Server to Aurora PostgreSQL, migrates data with DMS and changes the dependent .NET code; it needs .NET 6 or later, which is why porting comes first.',
        'App2Container closed to new customers on 7 Nov 2025, and containerizing Windows apps keeps the Windows licence.',
        'A manual rewrite in another language is the least automated option and discards working .NET code.',
        'RDS for SQL Server licence included still pays for SQL Server licences; it removes operations work, not licence cost.'],
     k:['4.1.6']}
  ]
});
EXAM.push(
  {s:'d5s04', k:['4.1.6'], q:'A bank runs its card management system on an IBM z/OS mainframe: COBOL programs, CICS online transactions, nightly JCL batch and VSAM and Db2 data. Most COBOL developers retire within two years, and the bank cannot hire replacements. The bank wants maintainable Java code on AWS, must prove that the new system produces the same results as the mainframe before cutover, and wants to start with an assessment because the code is poorly documented. Which solution will meet these requirements with the least manual effort?',
   o:['Start a new project on the AWS Mainframe Modernization Managed Runtime Environment and replatform the COBOL as is','Use AWS Transform for mainframe to analyze and document the code, decompose it into domains, refactor the COBOL to Java, and use its automated testing workflow to rerun mainframe test scenarios against the AWS version','Hire contractors to rewrite the system in Java from interviews with business users, then compare a sample of outputs by hand','Recompile the COBOL on a vendor-direct runtime on Amazon EC2 and train new staff in COBOL'],
   a:1,
   w:['The Managed Runtime Environment experience closed to new customers on 7 Nov 2025, and replatforming keeps the COBOL the bank can no longer maintain.',
      'Right: AWS Transform covers the assessment and documentation, refactors COBOL to Java to remove the skills risk, and generates test plans, data collection JCL and automation scripts to prove functional equivalence.',
      'A manual rewrite from interviews risks losing business rules hidden in the code and is the most manual effort; sampling by hand does not prove equivalence.',
      'Replatform keeps the COBOL dependency the bank is trying to remove, and training new COBOL staff conflicts with the hiring constraint.']
  },
  {s:'d5s04', k:['4.1.6'], q:'A logistics company is modernizing a mainframe incrementally, one business domain per quarter. The shipment-tracking domain is being rebuilt as new services on AWS, while billing stays on the mainframe for another year. Billing writes fixed-width EBCDIC records to a message queue whenever a shipment is invoiced, and the new services must receive these as JSON events. Nightly JCL job streams for shipment tracking, with ordered steps and retries, must also move to AWS with the least operational overhead. Which solution will meet these requirements?',
   o:['Have the mainframe team change billing to emit JSON, and run the job streams as cron scripts on an EC2 instance','Add an anti-corruption layer that consumes the billing records, converts them to JSON events for the new services, and rebuild the job streams as Step Functions workflows started by EventBridge Scheduler','Let the new services read the billing VSAM files directly over the network, and run the job streams in Lambda functions chained by direct invocation','Replicate the billing Db2 tables to Aurora with DMS CDC, and run the job streams on AWS Batch'],
   a:1,
   w:['Changing the mainframe program is the costly change the incremental plan avoids, and a cron EC2 instance is a server to patch and a single point of failure.',
      'Right: the translation layer keeps the legacy format out of the new services while billing stays put, and Step Functions gives ordered steps, retries and visibility with no servers, triggered on schedule by EventBridge Scheduler.',
      'Reading VSAM files directly couples the new services to the mainframe data layout, and chaining Lambda functions by direct invocation loses central retries and state.',
      'DMS does not support CDC from Db2 for z/OS, and the requirement is event delivery from the queue, not table replication.']
  }
);
FLASH.push(
  {f:'AWS Mainframe Modernization status', b:'Managed Runtime Environment experience closed to new customers 7 Nov 2025; Self-Managed experience (Rocket, Precisely, NTT DATA, mLogica, Stromasys) closed 30 Jul 2026. Use vendor-direct runtimes or AWS Transform.'},
  {f:'AWS Transform for mainframe: what it does', b:'Analysis, documentation, business rule extraction, decomposition into domains, wave planning, COBOL to Java refactor, Reimagine (Dec 2025) and automated testing (Dec 2025). Covers z/OS (COBOL, PL/I, JCL, CICS, BMS, Db2, VSAM) and Fujitsu GS21.'},
  {f:'DMS with Db2 for z/OS as the source', b:'Full load only: no CDC and no parallel load. Needs an IBM ODBC Connect licence on the source.'},
  {f:'Full-stack Windows modernization (AWS Transform, Dec 2025)', b:'SQL Server (2008 R2 to 2022, on RDS or EC2) to Aurora PostgreSQL with stored procedure conversion, DMS data migration, .NET code updates, deploy to EC2 Linux or ECS. Requires .NET 6 or later code.'}
);
SOURCES.push(
  {s:'d5s04', t:'Modernization of mainframe applications - AWS Transform User Guide', u:'https://docs.aws.amazon.com/transform/latest/userguide/transform-app-mainframe.html'},
  {s:'d5s04', t:'AWS Mainframe Modernization availability change', u:'https://docs.aws.amazon.com/m2/latest/userguide/mainframe-modernization-availability-change.html'},
  {s:'d5s04', t:'AWS Transform for mainframe introduces Reimagine and automated testing - AWS News Blog', u:'https://aws.amazon.com/blogs/aws/aws-transform-for-mainframe-introduces-reimagine-capabilities-and-automated-testing-functionality/'},
  {s:'d5s04', t:'Using IBM Db2 for z/OS as a source for AWS DMS', u:'https://docs.aws.amazon.com/dms/latest/userguide/CHAP_Source.DB2zOS.html'},
  {s:'d5s04', t:'AWS Transform announces full-stack Windows modernization - AWS News Blog', u:'https://aws.amazon.com/blogs/aws/aws-transform-announces-full-stack-windows-modernization-capabilities/'},
  {s:'d5s04', t:'.NET modernization tools availability change', u:'https://docs.aws.amazon.com/portingassistant/latest/userguide/dotnet-modernization-tools-availability-change.html'},
  {s:'d5s04', t:'AWS Transform pricing', u:'https://aws.amazon.com/transform/pricing/'}
);
