I like to create feature which will help our site admin and moderator in sales and invetory management

1. For admin:

admin will update inventory: 

so we created inventory model where product name their price quantity and who updated it will be saved

/action folder created a new file name

inventoryActions.js - where admin can update product quanity, fetch all products

on frontend /admin-controls/inventory/page.tsx here they will see the ui of total products and quantity and price 

now the /server: which is our backend

/controller/inventoryController.js this is our api functianolity and you have to write it.

/routers/inventoryRouter.js is our route you also have to write it.

2. For moderator

moderator will update inventory:

so we created sales model where buyer deatils, productid from inentory,quantity,price,checkout by which moderator will be stored in differnt document on our collection

/action folder created a new file name

salesActions.js - where moderator can checkout product, fetch all products

on frontend /moderator-controls/sales-ledger/page.tsx here they will see the ui of checkout by selecting the particular product they can search by name then select->then quantity, price, buyer deatils

and a new document stored on our collection

now the /server: which is our backend

/controller/salesController.js this is our api functianolity and you have to write it.

/routers/inventoryRouter.js is our route you also have to write it.
