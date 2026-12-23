Object.assign(QUIZ, {
  d1s00: [
    {q:'How many of the 75 SAP-C03 questions count toward your score?',
     o:['All 75','65','60','50'],
     a:1,
     w:['Not all of them: 10 questions are unscored trial items that AWS is evaluating for future exams.',
        'Right: 65 scored plus 10 unscored questions that look exactly like the others and are not marked.',
        '60 is not the number in the exam guide; the split is 65 scored and 10 unscored.',
        '50 is too low; the exam guide states 65 scored questions.']},
    {q:'On a multiple-response question that asks you to choose TWO, you pick one right option and one wrong option. What do you score?',
     o:['Half of the question','The full question, because one pick was right','Nothing for that question','A negative mark for the wrong pick'],
     a:2,
     w:['There is no partial credit: the exam guide says you must select all the correct responses to receive credit.',
        'One right pick is not enough; every correct response must be selected and no wrong one.',
        'Right: multiple response is all-or-nothing. Two right picks are needed for credit.',
        'There is no penalty for wrong answers or guessing; you simply do not get the point.']},
    {q:'What is the minimum passing score on the SAP-C03 scaled score?',
     o:['700','720','750','800'],
     a:2,
     w:['700 is not used for the Professional exam.',
        'Some third-party prep sites say 720, but the official SAP-C03 exam guide says 750.',
        'Right: the scaled score runs from 100 to 1,000 and the minimum passing score is 750.',
        '800 is higher than the published passing score of 750.']},
    {q:'Which TWO statements about SAP-C03 scoring are true?',
     o:['There is no penalty for guessing, so you should answer every question','You must reach a passing score in each of the five domains','The exam uses a compensatory model: only the overall score has to pass','Unscored questions are marked so you can skip them','Unanswered questions are ignored when the score is calculated'],
     a:[0, 2],
     w:['True: unanswered questions count as wrong and there is no penalty for a wrong guess, so never leave a question blank.',
        'False: there is no per-domain minimum; the exam guide describes a compensatory scoring model.',
        'True: you need to pass only the overall exam; a strong domain can make up for a weaker one.',
        'False: the 10 unscored questions are not identified on the exam.',
        'False: unanswered questions are scored as incorrect, they are not ignored.']},
    {q:'A question says a solution must "prevent any account administrator from disabling the audit trail". Which kind of control is the stem pointing to?',
     o:['A detective control that reports the change within minutes','A preventive control that no one in the account can override','A manual review process run by the security team every day','A dashboard that shows which accounts have the trail enabled'],
     a:1,
     w:['Detecting and reporting happens after the trail is already off; the stem says "prevent".',
        'Right: "prevent" plus "including administrators" points to a preventive control the account cannot override, such as a service control policy (taught in section 2 today).',
        'A manual daily review is slow, adds operational overhead and still does not prevent anything.',
        'A dashboard gives visibility but does not stop an administrator from disabling the trail.']}
  ]
});
FLASH.push(
  {f:'SAP-C03: questions, time, pace', b:'75 questions (65 scored, 10 unscored) in 180 minutes = 2.4 minutes per question.'},
  {f:'SAP-C03 passing score', b:'750 on a scaled score of 100-1,000. Compensatory: no per-domain minimum. (Some prep sites wrongly say 720.)'},
  {f:'SAP-C03 domain weights', b:'D1 Architecture 25%, D2 Security and governance 25%, D3 Cost 15%, D4 Resilience and migration 15%, D5 Operations and automation 20%.'},
  {f:'Multiple-response scoring', b:'All-or-nothing: pick every correct option (2 or more of 5 or more) to get the point. No penalty for guessing.'}
);
SOURCES.push(
  {s:'d1s00', t:'AWS Certified Solutions Architect - Professional (SAP-C03) exam guide', u:'https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03.html'},
  {s:'d1s00', t:'Comparison of SAP-C02 and SAP-C03', u:'https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/sap-03-comparison.html'},
  {s:'d1s00', t:'In-scope and out-of-scope services and features', u:'https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/sap-03-in-scope-services.html'},
  {s:'d1s00', t:'Certification updates, September 2026 (dates, 180 minutes, 75 questions, 300 USD)', u:'https://aws.amazon.com/blogs/training-and-certification/september-2026-new-offerings/'},
  {s:'d1s00', t:'AWS Certification FAQ (retakes, validity)', u:'https://aws.amazon.com/certification/faqs/'}
);
