Object.assign(QUIZ, {
  d1s09: [
    {q:'A company uses Microsoft Entra ID for all employees and has 80 AWS accounts in AWS Organizations. Employees need single sign-on to the accounts, and new hires and leavers must be reflected in AWS automatically. Which TWO elements are needed with an IAM Identity Center organization instance? (Choose TWO.)',
     o:['SAML 2.0 federation between Entra ID and Identity Center for sign-in','SCIM automatic provisioning from Entra ID to Identity Center for users and groups','An AD Connector in the management account pointing at Entra ID','A SAML identity provider created in IAM in each of the 80 accounts','An Identity Center account instance in each account'],
     a:[0, 1],
     w:['Correct: SAML 2.0 is how Entra ID tells Identity Center that the user authenticated. It handles the sign-in.',
        'Correct: SCIM pushes users, groups and memberships, so joiners appear and leavers disappear without manual work. SAML alone does not provision anyone.',
        'AD Connector proxies to a self-managed Active Directory domain. Entra ID is a cloud IdP that connects as an external IdP over SAML and SCIM, not through AD Connector.',
        'Per-account IAM SAML federation is the older pattern. It works but means 80 providers and role sets to maintain, which Identity Center replaces.',
        'Account instances have no permission sets and cannot grant AWS account access. They serve single-account applications only.'],
     k:['2.1.1']},
    {q:'Okta authenticates a new contractor and sends a valid, signed SAML assertion to IAM Identity Center. The contractor was never added to the Okta app\'s provisioning scope, so no SCIM request was sent. What happens?',
     o:['Identity Center creates the user just in time from the SAML attributes','Sign-in fails, because the NameID does not match any provisioned Identity Center user','Sign-in succeeds, but the contractor sees no accounts until an administrator approves them','Sign-in succeeds with the default ReadOnly permission set in every account'],
     a:1,
     w:['Identity Center does not create users from an assertion. Users must exist already, created by SCIM or manually.',
        'Correct: the SAML NameID must exactly match a provisioned user name. Without a match, sign-in fails even though the IdP authenticated the person.',
        'There is no approval queue. Without a matching user, the sign-in itself fails.',
        'There is no default permission set. Access comes only from explicit assignments of permission sets to users or groups in accounts.'],
     k:['2.1.1']},
    {q:'A platform team creates an IAM role for GitHub Actions with the GitHub OIDC provider as principal and a condition only on token.actions.githubusercontent.com:aud equal to sts.amazonaws.com. What is the problem?',
     o:['There is no problem; aud identifies the company\'s GitHub organization','Without a sub condition, workflows from repositories the company does not control could assume the role, and IAM rejects such a trust policy','The role must use sts:AssumeRoleWithSAML instead of sts:AssumeRoleWithWebIdentity','GitHub Actions cannot use OIDC; the team must store an access key as a GitHub secret'],
     a:1,
     w:['aud is sts.amazonaws.com for every GitHub customer using this provider, so it identifies nobody. The repository is in the sub claim.',
        'Correct: the sub condition limits the role to specific repositories and branches. IAM checks that the sub key is present and not only a wildcard when the trust policy is created or updated.',
        'GitHub issues an OIDC token (a JWT), so the action is sts:AssumeRoleWithWebIdentity. AssumeRoleWithSAML is for SAML assertions.',
        'OIDC federation exists to avoid stored access keys; GitHub is one of the providers IAM documents for it.'],
     k:['2.1.1']},
    {q:'A business unit enabled an IAM Identity Center account instance in its own account and now wants to give its engineers console access to five other accounts in the organization. What should it do?',
     o:['Create permission sets in the account instance and assign them to the five accounts','Use the organization instance of Identity Center (with a delegated administrator) to assign permission sets in those accounts','Merge the account instance into the organization instance','Create an SCP that allows the account instance to manage the five accounts'],
     a:1,
     w:['Account instances have no permission sets, so they cannot grant access to any AWS account.',
        'Correct: AWS account access is a feature of the organization instance. A delegated administrator account can manage the assignments without using the management account.',
        'An account instance cannot be merged into an organization instance.',
        'SCPs never grant anything, and they cannot add features to an account instance. An SCP can block creating account instances.'],
     k:['2.1.1']}
  ]
});
EXAM.push(
  {s:'d1s09', k:['2.1.1'],
   q:'A manufacturing company has 150 AWS accounts in AWS Organizations. Its employees use a self-managed Microsoft Active Directory in the company data centre, which is connected to AWS over AWS Direct Connect. The company does not want to deploy or pay for a new identity provider, and it does not want copies of user passwords outside its own domain controllers. Employees must sign in to the AWS accounts with their existing AD credentials, and access must follow AD group membership. The solution must have the least operational overhead. Which solution will meet these requirements?',
   o:['Deploy AD FS on premises and create a SAML identity provider and a set of IAM roles in each of the 150 accounts, mapping AD groups to role ARNs','Enable an IAM Identity Center organization instance, create an AD Connector to the on-premises domain, select it as the identity source, and assign permission sets to the synchronized AD groups','Create an Amazon Cognito user pool federated with the on-premises AD and grant the pool\'s users roles in each account through an identity pool','Enable IAM Identity Center with the Identity Center directory and recreate all employees and groups there with a nightly script'],
   a:1,
   w:['This works but requires a SAML provider and roles in all 150 accounts plus an AD FS farm to run, which is far more operational overhead than Identity Center.',
      'Correct: AD Connector proxies authentication to the existing domain controllers (no passwords copied), Identity Center syncs users and groups from AD, and permission sets become roles in every assigned account.',
      'Cognito is built for customer identities in applications, not for workforce access to the AWS console across accounts.',
      'This creates a second set of identities with separate passwords, so employees would not use their AD credentials, and the nightly script is custom overhead.']},
  {s:'d1s09', k:['2.1.1'],
   q:'A company uses Okta for 6,000 employees and has connected Okta to an IAM Identity Center organization instance over SAML 2.0. Administrators currently create users in Identity Center by hand, and several leavers kept their access for weeks. The finance team also needs every analyst to start and stop only the Amazon EC2 analysis instances that are tagged with the analyst\'s own cost center. There are 140 cost centers, and the company does not want to create and maintain a permission set for each one. Which combination of steps will meet these requirements? (Choose TWO.)',
   o:['Enable automatic provisioning with SCIM from Okta to Identity Center so that users and group memberships are created and removed automatically','Configure attributes for access control to pass the cost center attribute as a session tag, and use aws:PrincipalTag/CostCenter in one Analyst permission set policy','Create one permission set per cost center and assign each to the matching Okta group','Enable an Identity Center account instance in each workload account so that leavers can be removed per account','Create IAM users for the analysts with tags for their cost centers and disable them when HR reports a leaver'],
   a:[0, 1],
   w:['Correct: SCIM provisioning replaces manual user creation and removes leavers and group changes automatically, which fixes the stale access.',
      'Correct: ABAC with attributes for access control lets one permission set compare the analyst\'s cost center session tag with resource tags, so 140 cost centers need no extra permission sets.',
      'This is the RBAC approach the company explicitly wants to avoid: 140 permission sets to create and maintain.',
      'Account instances cannot grant AWS account access and would split identity management across accounts.',
      'IAM users mean long-term credentials and manual leaver handling, the opposite of both requirements.']}
);
FLASH.push(
  {f:'SAML 2.0 vs OIDC vs SCIM', b:'SAML 2.0: signed XML assertion for sign-in. OIDC: signed JWT on top of OAuth 2.0, for apps and CI. SCIM 2.0: API that provisions users and groups. SAML/OIDC authenticate; SCIM provisions.'},
  {f:'Identity Center identity sources', b:'One per organization: Identity Center directory, Active Directory (AD Connector or AWS Managed Microsoft AD), or an external IdP over SAML 2.0 plus SCIM. Simple AD not supported.'},
  {f:'Permission set', b:'Template of policies; assigning it in an account creates an Identity Center-managed IAM role there. Session 1 h default, 12 h max. Portal session 8 h default.'},
  {f:'Organization instance vs account instance', b:'Org instance: one per org, all features, AWS account access. Account instance: one account and Region, applications only, no permission sets, cannot be merged later.'},
  {f:'GitHub Actions OIDC role', b:'Principal: oidc-provider/token.actions.githubusercontent.com; action sts:AssumeRoleWithWebIdentity; aud = sts.amazonaws.com; sub condition (repo and branch) required by IAM.'}
);
SOURCES.push(
  {s:'d1s09', t:'Manage your identity source - IAM Identity Center User Guide', u:'https://docs.aws.amazon.com/singlesignon/latest/userguide/manage-your-identity-source.html'},
  {s:'d1s09', t:'Microsoft AD directory as identity source - IAM Identity Center User Guide', u:'https://docs.aws.amazon.com/singlesignon/latest/userguide/manage-your-identity-source-ad.html'},
  {s:'d1s09', t:'Manage AWS accounts with permission sets - IAM Identity Center User Guide', u:'https://docs.aws.amazon.com/singlesignon/latest/userguide/permissionsetsconcept.html'},
  {s:'d1s09', t:'Account instances of IAM Identity Center', u:'https://docs.aws.amazon.com/singlesignon/latest/userguide/account-instances-identity-center.html'},
  {s:'d1s09', t:'Select your attributes for access control (ABAC) - IAM Identity Center User Guide', u:'https://docs.aws.amazon.com/singlesignon/latest/userguide/configure-abac-attributes.html'},
  {s:'d1s09', t:'IAM Identity Center multi-Region AWS account access (What\'s New, Feb 2026)', u:'https://aws.amazon.com/about-aws/whats-new/2026/02/aws-iam-identity-center-multi-region-aws-account-access-and-application-deployment'},
  {s:'d1s09', t:'Identity providers and federation into AWS - IAM User Guide', u:'https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers.html'},
  {s:'d1s09', t:'Create a role for OIDC federation (GitHub) - IAM User Guide', u:'https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_create_for-idp_oidc.html'}
);
