
# Group: Elections have consequences - be informed and vote

## Donazion Application

By Antonio Marzoratti, Richard Newman, Maxwell Nim, Mario Romano
<br>

Repo: https://github.com/Rhnewmgit/SoftEng-Donazion-App
Website at: http://donazion-cs3733-2026-elections.s3-website.us-east-2.amazonaws.com/

Donazion connects donors with donation centers. There are three sides to the site:

- **Organization:** the admin. Logs in, sees the dashboard, manages categories and the items in them (with a low and high value for each), lists all donation centers, and can change its password.
- **Donation Center:** registers with an address and map location, then manages its wishlist and checks its inventory (total number of items and total value).
- **Donor:** no login needed. Browses donation centers, finds them on a map by zip code, searches for centers that want a certain item, and packs a box of items to donate to a center.

### How it works

The front end is a Next.js site exported as static pages and hosted on S3. Every button that saves or loads data calls our API on AWS API Gateway, which runs a Node.js Lambda function for that use case. The Lambdas read and write a MySQL database on RDS. Logins return a token that the site sends back with each request, so only the organization can do admin actions and each donation center can only change its own data. The backend is deployed with AWS CDK (see `back/`).

### Status

All use cases should be working, except uploading category items from a CSV file. Items are added to a category one at a time instead, then saved with the "Upload Items" button.
