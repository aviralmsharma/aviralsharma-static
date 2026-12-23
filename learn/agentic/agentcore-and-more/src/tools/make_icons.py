"""Builds src/shared/icons.js from the official AWS Architecture Icons package.

Source: https://aws.amazon.com/architecture/icons/ (package Icon-package_07312026, downloaded 2026-12-21).
Unzip it, then run:  python make_icons.py <unzipped package dir>
Each icon becomes an SVG <symbol> (ids prefixed per icon so clipPaths never collide).
"""
import pathlib, re, sys, json

ROOT = pathlib.Path(sys.argv[1])
SVC = ROOT / "Architecture-Service-Icons_07312026"
RES = ROOT / "Resource-Icons_07312026"
GRP = ROOT / "Architecture-Group-Icons_07312026"

PICK = {
    # key: (folder, file name)
    "bedrock": (SVC, "Arch_Amazon-Bedrock_48.svg"),
    "agentcore": (SVC, "Arch_Amazon-Bedrock-AgentCore_48.svg"),
    "nova": (SVC, "Arch_Amazon-Nova_48.svg"),
    "sagemaker": (SVC, "Arch_Amazon-SageMaker-AI_48.svg"),
    "quick": (SVC, "Arch_Amazon-Quick_48.svg"),
    "lambda": (SVC, "Arch_AWS-Lambda_48.svg"),
    "fargate": (SVC, "Arch_AWS-Fargate_48.svg"),
    "ecs": (SVC, "Arch_Amazon-Elastic-Container-Service_48.svg"),
    "eks": (SVC, "Arch_Amazon-Elastic-Kubernetes-Service_48.svg"),
    "ecr": (SVC, "Arch_Amazon-Elastic-Container-Registry_48.svg"),
    "cognito": (SVC, "Arch_Amazon-Cognito_48.svg"),
    "iam": (SVC, "Arch_AWS-Identity-and-Access-Management_48.svg"),
    "idc": (SVC, "Arch_AWS-IAM-Identity-Center_48.svg"),
    "kms": (SVC, "Arch_AWS-Key-Management-Service_48.svg"),
    "secrets": (SVC, "Arch_AWS-Secrets-Manager_48.svg"),
    "waf": (SVC, "Arch_AWS-WAF_48.svg"),
    "apigw": (SVC, "Arch_Amazon-API-Gateway_48.svg"),
    "cloudfront": (SVC, "Arch_Amazon-CloudFront_48.svg"),
    "elb": (SVC, "Arch_Elastic-Load-Balancing_48.svg"),
    "lattice": (SVC, "Arch_Amazon-VPC-Lattice_48.svg"),
    "privatelink": (SVC, "Arch_AWS-PrivateLink_48.svg"),
    "s3": (SVC, "Arch_Amazon-Simple-Storage-Service_48.svg"),
    "dynamodb": (SVC, "Arch_Amazon-DynamoDB_48.svg"),
    "aurora": (SVC, "Arch_Amazon-Aurora_48.svg"),
    "opensearch": (SVC, "Arch_Amazon-OpenSearch-Service_48.svg"),
    "cloudwatch": (SVC, "Arch_Amazon-CloudWatch_48.svg"),
    "cloudtrail": (SVC, "Arch_AWS-CloudTrail_48.svg"),
    "xray": (SVC, "Arch_AWS-X-Ray_48.svg"),
    "stepfn": (SVC, "Arch_AWS-Step-Functions_48.svg"),
    "eventbridge": (SVC, "Arch_Amazon-EventBridge_48.svg"),
    "sqs": (SVC, "Arch_Amazon-Simple-Queue-Service_48.svg"),
    "sns": (SVC, "Arch_Amazon-Simple-Notification-Service_48.svg"),
    "marketplace": (SVC, "Arch_AWS-Marketplace_Light_48.svg"),
    "costexplorer": (SVC, "Arch_AWS-Cost-Explorer_48.svg"),
    "amplify": (SVC, "Arch_AWS-Amplify_48.svg"),
    "connect": (SVC, "Arch_Amazon-Connect_48.svg"),
    "transcribe": (SVC, "Arch_Amazon-Transcribe_48.svg"),
    "organizations": (SVC, "Arch_AWS-Organizations_48.svg"),
    "user": (RES, "Res_User_48_Light.svg"),
    "users": (RES, "Res_Users_48_Light.svg"),
    "authuser": (RES, "Res_Authenticated-User_48_Light.svg"),
    "client": (RES, "Res_Client_48_Light.svg"),
    "mobile": (RES, "Res_Mobile-client_48_Light.svg"),
    "internet": (RES, "Res_Internet_48_Light.svg"),
    "chat": (RES, "Res_Chat_48_Light.svg"),
    "docs": (RES, "Res_Documents_48_Light.svg"),
    "database": (RES, "Res_Database_48_Light.svg"),
    "app": (RES, "Res_Generic-Application_48_Light.svg"),
    "email": (RES, "Res_Email_48_Light.svg"),
    "toolkit": (RES, "Res_Toolkit_48_Light.svg"),
    "lambdafn": (RES, "Res_AWS-Lambda_Lambda-Function_48.svg"),
    "g_cloud": (GRP, "AWS-Cloud-logo_32.svg"),
    "g_account": (GRP, "AWS-Account_32.svg"),
    "g_region": (GRP, "Region_32.svg"),
    "g_vpc": (GRP, "Virtual-private-cloud-VPC_32.svg"),
    "g_private": (GRP, "Private-subnet_32.svg"),
    "g_corp": (GRP, "Corporate-data-center_32.svg"),
}

def find(folder, name):
    hits = [p for p in folder.rglob(name) if "__MACOSX" not in str(p)]
    if not hits:
        raise SystemExit("missing icon: " + name)
    return hits[0]

out = {}
for key, (folder, name) in PICK.items():
    s = find(folder, name).read_text(encoding="utf-8")
    s = re.sub(r"<\?xml[^>]*\?>", "", s)
    s = re.sub(r"<!--.*?-->", "", s, flags=re.S)
    m = re.search(r"<svg([^>]*)>(.*)</svg>", s, flags=re.S)
    attrs, body = m.group(1), m.group(2)
    vb = re.search(r'viewBox="([^"]+)"', attrs)
    if vb:
        vb = vb.group(1)
    else:
        w = re.search(r'width="([\d.]+)', attrs).group(1)
        hgt = re.search(r'height="([\d.]+)', attrs).group(1)
        vb = "0 0 %s %s" % (w, hgt)
    ids = set(re.findall(r'id="([^"]+)"', body))
    for i in sorted(ids, key=len, reverse=True):
        body = body.replace('id="%s"' % i, 'id="ic-%s-%s"' % (key, i))
        body = body.replace("url(#%s)" % i, "url(#ic-%s-%s)" % (key, i))
        body = body.replace('href="#%s"' % i, 'href="#ic-%s-%s"' % (key, i))
    body = re.sub(r"\s+", " ", body).strip()
    out[key] = [vb, body]

dest = pathlib.Path(__file__).resolve().parents[1] / "shared" / "icons.js"
dest.parent.mkdir(parents=True, exist_ok=True)
js = ("/* Official AWS Architecture Icons (package 07312026), embedded as SVG symbols. "
      "Generated by src/tools/make_icons.py - do not hand-edit. */\n"
      "var ICONS = " + json.dumps(out, separators=(",", ":")) + ";\n")
dest.write_text(js, encoding="utf-8", newline="\n")
print("wrote", dest, len(js) // 1024, "KB,", len(out), "icons")
