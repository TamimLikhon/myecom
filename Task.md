Now I like to work on the superadmin controls

I updated /model/user.ts with superadmin and /server/models/userModel.js with superadmin field on user type

on /server/controllers/revenueController.js I created this will be our main functionlity logic for : 

//total sales in last 30 days

//total sales in last 7 days

//total sales in last 24 hours

//total inventory

//total revenue in last 30 days

//total revenue in last 7 days

//total revenue in last 24 hours

we'll calculcate it stargit form our db collection sales and for inventory we have inventory collection

on /server/routers/revenueRouter.js is our route

for frontend

I created new route 

I created /action/superadminAction.js for superadmin

/superadmin-controlls/page.tsx - this route will have all the feature in a interactive admin dashboard format

I added new file name /lib/checksuperAdmin.js to check is this superadmin or not
