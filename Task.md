Now I like to work on add to cart 

so on the frotnend I crreated model name model/cart.ts

I added new page add-to-cart/page.tsx where our Ui will be shown

I added components/CartComponent.tsx which will be imported on /product page with every product /product/[slug] 

on the server i added server/models/cartModel.js

which will store each user add to cart product as a single document on the collectionon

on the server/controller/cartController.js I created - which is the main funciontality logic of our cart

on the server/route/cartRouter.js is the api route of our route
