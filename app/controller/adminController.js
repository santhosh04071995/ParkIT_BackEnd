import ownerModel from "../model/ownerModel.js";
let adminController ={}
adminController.parking=async(request,response)=> {
    try {
         let pendingList = await ownerModel.find().populate("owner")
        console.log('kilo', pendingList)
         return response.status(200).json(pendingList)

    } catch (error) {
     console.log('error in fetching pendlinglist',error)   
    }
}

adminController.accept = async (request,response)=> {
    try {
        let id = request.params.id
        let {verificationStatus} = request.body
        console.log('hello id', id)
        console.log('hello body', verificationStatus)
         let result = await ownerModel.findOneAndUpdate({_id:id},{status:verificationStatus},{ new: true })
        
         return response.status(200).json(result)
    } catch (error) {
        
    }
}



export default adminController