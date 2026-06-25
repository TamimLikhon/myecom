inventoryModel.js

1.removed imageurl and invenotrystatus

- there's a varriant field which contain

  variants: [

  {

  name:String,

  price:Number,

  quantity:Number,

  imageUrl:String,

  storage:String,

  message:String,

  color:String,

  },

  ] every time admin add a product to inventory to add details he will update product through varriants(a product may have only 1 variant that will be stored in this field, a product like iphone may have multiple field that can be stored this field)

---

removed productModel from /server/models

---

1. product api by category
2. product api by type?category=&?subcategory= productController.js

---

uploadMiddlware - uploadController commented - i see no use

---

allproductcontroller currently fetching all the product with page limit but i want productof all category and product of all cateogry and subcategory eg mobilephone is the category subcategory iphone so all iphone fetch and with a fetch limit per page

---

dont we need to create extra controller for signout

---

updated cartModel with the ref of inventory selectedvarriant

removed field selectedcolor,storage,region

---
