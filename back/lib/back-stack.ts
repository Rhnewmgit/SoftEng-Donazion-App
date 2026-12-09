import * as cdk from "aws-cdk-lib"
import { Construct } from "constructs"
import * as apigw from "aws-cdk-lib/aws-apigateway"
import * as lambda from "aws-cdk-lib/aws-lambda"
import * as lambdaNodejs from "aws-cdk-lib/aws-lambda-nodejs"
import * as path from "node:path"
import * as ec2 from "aws-cdk-lib/aws-ec2"
import { Duration } from "aws-cdk-lib"
import 'dotenv/config'

export class BackStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props)

    const vpc = ec2.Vpc.fromVpcAttributes(this, "VPC", {
      vpcId: "vpc-0698ea47fe9c877da", // Replace with your VPC ID
      availabilityZones: ["us-east-2a", "us-east-2b", "us-east-2c"], // Replace with your AZs
      privateSubnetIds: ["subnet-0ba603369184f70bb", "subnet-0505c8cfb53cbaab9", "subnet-02cf19ae6705fed49"], // Replace with your private subnet IDs
    })

    const securityGroup = ec2.SecurityGroup.fromSecurityGroupId(this, "SG", "sg-0394d20b69ad97bde", {
      // Find your security group
      mutable: false,
    })

    // NOTE: You First have to add RDS_USER and RDS_PASSWORD to
    // your environment variables Same with RDS_DATABASE and RDS_HOST

    // Contains all environment variables for RDS and the JWT secret
    const environment = {
      RDS_USER: process.env.RDS_USER!,
      RDS_PASSWORD: process.env.RDS_PASSWORD!,
      RDS_DATABASE: process.env.RDS_DATABASE!,
      RDS_HOST: process.env.RDS_HOST!,
      JWT_SECRET: process.env.JWT_SECRET!,
    }

    // generic default handler for any API function that doesn't get its own Lambda method
    const default_fn = new lambdaNodejs.NodejsFunction(this, "LambdaDefaultFunction", {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: "default.handler",
      code: lambda.Code.fromAsset(path.join(__dirname, "default")),
      vpc: vpc, // Reference the VPC defined above
      securityGroups: [securityGroup], // Associate the security group
      timeout: Duration.seconds(5), // Example timeout, adjust as needed
    })

    const api_endpoint = new apigw.LambdaRestApi(this, `donazionappapi`, {
      handler: default_fn,
      restApiName: `DonazionAppAPI`,
      proxy: false,
      defaultCorsPreflightOptions: {
        // Optional BUT very helpful: Add CORS configuration
        allowOrigins: apigw.Cors.ALL_ORIGINS,
        allowMethods: apigw.Cors.ALL_METHODS,
      },
    })

    // Create /api resource in root
    const apiResource = api_endpoint.root.addResource("api")

    // /api/ 
    const donorResource = apiResource.addResource("donor")
    const donationcenterResource = apiResource.addResource("donationcenter")
    const organizationResource = apiResource.addResource("organization")

    // /api/donor/ 
    const donorDonateResource = donorResource.addResource("donate")
    const donorListCenterResource = donorResource.addResource("listcenter")
    const donorWishlistResource = donorResource.addResource("wishlist")
    const donorMapResource = donorResource.addResource("map")

    // /api/donationcenter/ 
    const donationcenterRegisterResource = donationcenterResource.addResource("register")
    const donationcenterLoginResource = donationcenterResource.addResource("login")
    const donationcenterDeleteResource = donationcenterResource.addResource("delete")
    const donationcenterDashboardResource = donationcenterResource.addResource("dashboard")
    const donationcenterInventoryResource = donationcenterResource.addResource("inventory")
    const donationcenterWishlistResource = donationcenterResource.addResource("wishlist")
    // /api/donationcenter/wishlist/  
    const donationcenterWishlistAddResource = donationcenterWishlistResource.addResource("add")
    const donationcenterWishlistRemoveResource = donationcenterWishlistResource.addResource("remove")
    const donationcenterWishlistGetResource = donationcenterWishlistResource.addResource("get")

    // /api/organization/ 
    const organizationLoginResource = organizationResource.addResource("login")
    const organizationPasswordresetResource = organizationResource.addResource("passwordreset")
    const organizationListcenterResource = organizationResource.addResource("listcenter")
    const organizationDashboardResource = organizationResource.addResource("dashboard")
    const organizationCategoryResource = organizationResource.addResource("category")
    const organizationCategoryItemResource = organizationResource.addResource("categoryitem")
    // /api/organization/category/
    const organizationCategoryAddResource = organizationCategoryResource.addResource("add")
    const organizationCategoryRemoveResource = organizationCategoryResource.addResource("remove")
    const organizationCategoryListResource = organizationCategoryResource.addResource("list")
    // /api/organization/categoryitem/
    const organizationCategoryItemAddResource = organizationCategoryItemResource.addResource("add")
    const organizationCategoryItemRemoveResource = organizationCategoryItemResource.addResource("remove")
    const organizationCategoryItemEditResource = organizationCategoryItemResource.addResource("edit")
    const organizationCategoryItemGetResource = organizationCategoryItemResource.addResource("get")

    // https://github.com/aws/aws-cdk/blob/main/packages/aws-cdk-lib/aws-apigateway/README.md
    const integration_parameters = {
      proxy: true,
      responseTransferMode: apigw.ResponseTransferMode.BUFFERED,
      passthroughBehavior: apigw.PassthroughBehavior.WHEN_NO_MATCH,

      integrationResponses: [
        {
          // Successful response from the Lambda function, no filter defined
          statusCode: "200",
          responseTemplates: {
            "application/json": "$input.json('$')", // should just pass JSON through untouched
          },
          responseParameters: {
            "method.response.header.Content-Type": "'application/json'",
            "method.response.header.Access-Control-Allow-Origin": "'*'",
            "method.response.header.Access-Control-Allow-Credentials": "'true'",
          },
        },
        {
          // For errors, we check if the error message is not empty, get the error data
          selectionPattern: "(\n|.)+",
          statusCode: "400",
          responseTemplates: {
            "application/json": JSON.stringify({ state: "error", message: "$util.escapeJavaScript($input.path('$.errorMessage'))" }),
          },
          responseParameters: {
            "method.response.header.Content-Type": "'application/json'",
            "method.response.header.Access-Control-Allow-Origin": "'*'",
            "method.response.header.Access-Control-Allow-Credentials": "'true'",
          },
        },
      ],
    }

    const response_parameters = {
      methodResponses: [
        {
          // Successful response from the integration
          statusCode: "200",
          // Define what parameters are allowed or not
          responseParameters: {
            "method.response.header.Content-Type": true,
            "method.response.header.Access-Control-Allow-Origin": true,
            "method.response.header.Access-Control-Allow-Credentials": true,
          },
        },
        {
          // Same thing for the error responses
          statusCode: "400",
          responseParameters: {
            "method.response.header.Content-Type": true,
            "method.response.header.Access-Control-Allow-Origin": true,
            "method.response.header.Access-Control-Allow-Credentials": true,
          },
        },
      ],
    }

    function lambdaNodeProps(codeDir: string) {
      return {
        runtime: lambda.Runtime.NODEJS_22_X,
        handler: "index.handler",
        code: lambda.Code.fromAsset(path.join(__dirname, codeDir)),
        vpc: vpc, // Reference the VPC defined above
        environment: environment,
        securityGroups: [securityGroup], // Associate the security group
        timeout: Duration.seconds(5), // Example timeout, adjust as needed
      }
    }

    function addMethodLambda(resource: cdk.aws_apigateway.Resource, httpMethod:string, nodeLambdaFn: cdk.aws_lambda_nodejs.NodejsFunction) {
      resource.addMethod(httpMethod, new apigw.LambdaIntegration(nodeLambdaFn, integration_parameters), response_parameters)
    }

    // /api/organization/
    const organizationPasswordReset_fn = new lambdaNodejs.NodejsFunction(this, "OrganizationResetPassword", lambdaNodeProps("organizationPasswordReset"))
    addMethodLambda(organizationPasswordresetResource, "POST", organizationPasswordReset_fn)

    const organizationLogin_fn = new lambdaNodejs.NodejsFunction(this, "OrganizationLogin", lambdaNodeProps("organizationLogin"))
    addMethodLambda(organizationLoginResource, "POST", organizationLogin_fn)

    const organizationDashboard_fn = new lambdaNodejs.NodejsFunction(this, "OrganizationDashboard", lambdaNodeProps("organizationDashboard"))
    addMethodLambda(organizationDashboardResource, "POST", organizationDashboard_fn)

    const organizationListcenter_fn = new lambdaNodejs.NodejsFunction(this, "OrganizationListcenter", lambdaNodeProps("organizationListCenter"))
    addMethodLambda(organizationListcenterResource, "POST", organizationListcenter_fn)

    // /api/organization/category/
    const addCategory_fn = new lambdaNodejs.NodejsFunction(this, "OrganizationAddCategory", lambdaNodeProps("organizationCategoryAdd"))
    addMethodLambda(organizationCategoryAddResource, "POST", addCategory_fn)

    const removeCategory_fn = new lambdaNodejs.NodejsFunction(this, "OrganizationRemoveCategory", lambdaNodeProps("organizationRemoveCategory"))
    addMethodLambda(organizationCategoryRemoveResource, "POST", removeCategory_fn)

    const organizationCategoryList_fn = new lambdaNodejs.NodejsFunction(this, "OrganizationCategoryList", lambdaNodeProps("organizationCategoryList"))
    addMethodLambda(organizationCategoryListResource, "POST", organizationCategoryList_fn)

    // /api/organization/categoryitem/
    const organizationCategoryItemAdd_fn = new lambdaNodejs.NodejsFunction(this, "OrganizationCategoryItemAdd", lambdaNodeProps("organizationCategoryItemAdd"))
    addMethodLambda(organizationCategoryItemAddResource, "POST", organizationCategoryItemAdd_fn)

    const organizationCategoryItemRemove_fn = new lambdaNodejs.NodejsFunction(this, "OrganizationCategoryItemRemove", lambdaNodeProps("organizationCategoryItemRemove"))
    addMethodLambda(organizationCategoryItemRemoveResource, "POST", organizationCategoryItemRemove_fn)

    const organizationCategoryItemEdit_fn = new lambdaNodejs.NodejsFunction(this, "OrganizationCategoryItemEdit", lambdaNodeProps("organizationCategoryItemEdit"))
    addMethodLambda(organizationCategoryItemEditResource, "POST", organizationCategoryItemEdit_fn)

    const organizationCategoryItemGet_fn = new lambdaNodejs.NodejsFunction(this, "OrganizationCategoryItemGet", lambdaNodeProps("organizationCategoryItemGet"))
    addMethodLambda(organizationCategoryItemGetResource, "POST", organizationCategoryItemGet_fn)


    // /api/donationcenter/
    const donationcenterLogin_fn = new lambdaNodejs.NodejsFunction(this, "DonationCenterLogin", lambdaNodeProps("donationCenterLogin"))
    addMethodLambda(donationcenterLoginResource, "POST", donationcenterLogin_fn)

    const donationcenterRegister_fn = new lambdaNodejs.NodejsFunction(this, "DonationCenterRegister", lambdaNodeProps("donationCenterRegister"))
    addMethodLambda(donationcenterRegisterResource, "POST", donationcenterRegister_fn)

    const donationcenterDelete_fn = new lambdaNodejs.NodejsFunction(this, "DonationCenterDelete", lambdaNodeProps("donationCenterDelete"))
    addMethodLambda(donationcenterDeleteResource, "POST", donationcenterDelete_fn)

    const donationcenterDashboard_fn = new lambdaNodejs.NodejsFunction(this, "DonationCenterDashboard", lambdaNodeProps("donationCenterDashboard"))
    addMethodLambda(donationcenterDashboardResource, "POST", donationcenterDashboard_fn)
    
    const donationcenterInventory_fn = new lambdaNodejs.NodejsFunction(this, "DonationCenterInventory", lambdaNodeProps("donationCenterInventory"))
    addMethodLambda(donationcenterInventoryResource, "POST", donationcenterInventory_fn)

    // /api/donationcenter/wishlist/  
    const donationcenterWishlistAdd_fn = new lambdaNodejs.NodejsFunction(this, "DonationCenterWishlistAdd", lambdaNodeProps("donationCenterWishlistAdd"))
    addMethodLambda(donationcenterWishlistAddResource, "POST", donationcenterWishlistAdd_fn)

    const donationcenterWishlistRemove_fn = new lambdaNodejs.NodejsFunction(this, "DonationCenterWishlistRemove", lambdaNodeProps("donationCenterWishlistRemove"))
    addMethodLambda(donationcenterWishlistRemoveResource, "POST", donationcenterWishlistRemove_fn)

    const donationcenterWishlistGet_fn = new lambdaNodejs.NodejsFunction(this, "DonationCenterWishlistGet", lambdaNodeProps("donationCenterWishlistGet"))
    addMethodLambda(donationcenterWishlistGetResource, "POST", donationcenterWishlistGet_fn)

    // /api/donor
    const donorListcenter_fn = new lambdaNodejs.NodejsFunction(this, "DonorListCenter", lambdaNodeProps("donorListCenter"))
    addMethodLambda(donorListCenterResource, "POST", donorListcenter_fn)

    const donorDonate_fn = new lambdaNodejs.NodejsFunction(this, "DonorDonate", lambdaNodeProps("donorDonate"))
    addMethodLambda(donorDonateResource, "POST", donorDonate_fn)

    const donorWishlist_fn = new lambdaNodejs.NodejsFunction(this, "DonorWishlist", lambdaNodeProps("donorWishlist"))
    addMethodLambda(donorWishlistResource, "POST", donorWishlist_fn)
    
    const donorMap_fn = new lambdaNodejs.NodejsFunction(this, "DonorMap", lambdaNodeProps("donorMap"))
    addMethodLambda(donorMapResource, "POST", donorMap_fn)
  }
}