import dotenv from 'dotenv'
dotenv.config();  

import myexpress from 'express'
import cors from 'cors'
import db from './config/db.js'
import authController from './app/controller/authController.js'
import authenticateVerification from './app/middleware/authenticateVerification.js'
import ownerController from './app/controller/ownerController.js'
import authorization from './app/middleware/authorization.js'
import adminController from './app/controller/adminController.js'
import userController from './app/controller/userController.js'
import upload from './config/multerConfig.js'
import axios from 'axios';
let myapp = myexpress()


myapp.use(cors()) 
myapp.use(myexpress.json())


db();

//public routers
myapp.post('/register',authController.register)
myapp.post('/login',authController.login)

//account
myapp.get('/account',authenticateVerification,authController.account)
    
//only owner can add parking
// myapp.post("/owner",authenticateVerification, authorization(['owner']), upload.single("image"),ownerController.addParking);

myapp.post("/owner",authenticateVerification, authorization(['owner']), upload.array("image",5),ownerController.addParking);

//only adnmin can access all pending-parking-request  
myapp.get('/parkings',authenticateVerification,authorization(['admin']),adminController.parking)

//login owner's  can see it's own parking-request 
myapp.get('/parking',authenticateVerification ,ownerController.parking)

//only admin can change parking-status to 'accept'
myapp.post('/accept/:id',authenticateVerification,authorization(['admin']),adminController.accept)

//List all the accepted parking spots after login 
myapp.get('/list',authenticateVerification,authorization('user'),userController.list)

//user block the parking spots
myapp.post('/book/:id',authenticateVerification,authorization('user'),userController.book)

myapp.post('/search',authenticateVerification,authorization('user'),userController.search)

 myapp.post('/chat',userController.chat)

// fetching bookingslot on particular spotID
myapp.get('/bookingslot/:id',authenticateVerification,authorization('user'),userController.bookingslot)

myapp.get('/bookinghistory/:id',authenticateVerification,authorization('user'),userController.history)


myapp.get('/location/:lat/:long',userController.location)



myapp.listen(process.env.PORT,()=> {
    console.log('server ispost stated')
})