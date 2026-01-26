import ownerModel from "../model/ownerModel.js"
import ownerValidation from "../validator/ownerValidation.js"
// ownerController.addParking
import authModel from "../model/authModel.js"
import { sendEmail } from "../utils/sendEmail.js"
import { tryCatch } from "bullmq"
import axios from "axios"

let ownerController = {}




ownerController.addParking = async (request, response) => {
    console.log('hello', request.body)
    let populate=''
    let {totalSpots} = request.body
    // console.log('my number', totalSpots)
    for (let i = 1; i <= totalSpots; i++) {
        try {
            console.log('kk', request.files)
            let imageUrl = request.files.map((element, index) => element.path)
            console.log('after', imageUrl)

            delete request.body.totalSpots;
            let body = request.body

            let { error, value } = ownerValidation.validate(body, { abortEarly: true })
            if (error) {
                console.log(error)
                return response.status(400).json({ mesage: 'error in feilds' })
            }
            //adding user with token
            value.owner = request.userID
            value.image = imageUrl
            value.ratings = Math.round(Math.random() * 10)
            // console.log('k', value)

            let onwerRequest = await ownerModel.create(value)
             populate = await onwerRequest.populate('owner')
            console.log('populate', populate)

            await sendEmail({
                to: "shettysanthosh31@gmail.com",
                subject: "New Parking Added",
                text: `Hello Admin
            A new parking space has been successfully added to the system.

            Here are the details:

            • Parking Name: ${populate.address}
            • Location: ${populate.pincode}
            • Added By:${populate.owner.name} 
            • Date & Time: ${populate.createdAt}

            Please review the parking space and approve it if everything is in order.
            
            http://localhost:5173/datatable

            You can manage this parking space from the admin dashboard.

            Thank you,
            PatkIT Team`,
            });
            // return response.status(201).json(populate)
        }
        catch (error) {
            console.log(error)
        }
    }
    return response.status(201).json(populate)

}


ownerController.parking = async (request, response) => {
    try {
        console.log('hi', request.userID)
        // let parkingID =  request.params.id  
        let parking = await ownerModel.find({ user: request.userID }).populate('user', 'name')
        return response.status(200).json(parking)
    } catch (error) {
        console.log('error in fetch owner parking api', error)
    }
}

export default ownerController