
import dotenv from 'dotenv'
dotenv.config();  
import ownerQueue from "../queues/ownerQueue.js";
import ownerModel from "../model/ownerModel.js"
import { isAfter, differenceInMilliseconds, differenceInHours, differenceInMinutes, add, isBefore, parse, format, subHours, isEqual } from "date-fns"
import axios from "axios";
import bookingModel from "../model/bookingModel.js";
import authModel from "../model/authModel.js";
import { response } from "express";

let userController = {}

userController.chat = async (request, response) => {
  console.log('kia', request.body.message)
  console.log('api',process.env.OPENREACT_API_KEY)
  let API= process.env.OPENREACT_API_KEY
  try {
    const apiresponse = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model: 'gpt-4.1-mini',
        max_tokens: 1000,
        messages: [
          { role: 'user', content: request.body.message } 
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${API}`,
          'Content-Type': 'application/json'
        }
      }
    );
    console.log('final', apiresponse.data.choices[0].message.content)
    // return response.status(404).json({ message: 'Not yet accepted by admin' })
    return response.status(200).json({message:apiresponse.data.choices[0].message.content}); 
  } catch (error) {
    console.log('it iserror', error)
    return response.status(500).json('Server error, Please try after some time!!! ')
  }
}






// userController.chat = async (request, response) => {
//   try {
//     let value = request.body.message
//     let val = `You are my ParkIT AI Assistant,don't say that you are parkIT assistant for every request, 
//         say when ever user ask unrelaetd question',question is ${value}`
//     console.log('val', val)
//     let result = await axios.post('https://apifreellm.com/api/chat', { message: value })
//     console.log(result.data.response)
//     return response.status(200).json(result.data.response)

//   } catch (error) {
//     console.log('it iserror', error)
//     return response.status(500).json('Server error, Please try after some time!!! ')
//   }
// }

userController.list = async (request, response) => {
  let accepted = await ownerModel.find({ status: 'accept' })
  if (!accepted) {
    return response.status(404).json({ message: 'Not yet accepted by admin' })
  }
  return response.status(200).json(accepted)
}

userController.search = async (request, response) => {

  //Haversine formula
  function getDistanceInKm(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth radius in KM
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) *
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    console.log('kilo', R * c)
    return R * c; // Distance in KM
  }


  console.log('request body', request.body)
  try {
    // { pincode: request.body.details.pincode }
    let result = await ownerModel.find()
    console.log('test first', result)
    let new_result = result.map(element => {
      return {
        ...element.toObject(), KiloMeter: getDistanceInKm(
          request.body.details.latitude,
          request.body.details.longitude,
          element.latitude,
          element.longitude
        ).toFixed(2),
        currentLocation: [request.body.details.latitude, request.body.details.longitude],
        position: [element.latitude, element.longitude],
        TimeScale: differenceInHours(request.body.endTime, request.body.startTime),
        discount: Math.round(element.amount - element.amount * 15 / 100)
      }
    });

    return response.status(200).json(new_result)

  } catch (error) {
    console.log(error)
    response.status(500).json({ message: 'error in request' })
  }
}


userController.book = async (request, response) => {
  let id = request.params.id
  let body = request.body
  console.log('body', body)

  let currentTime = new Date();
  let startTime = new Date(body.startTime)
  let endTime = new Date(body.endTime)

  console.log(currentTime)
  console.log(startTime)
  console.log(endTime)

  // console.log(isAfter(startTime, currentTime))

  let validTime = isAfter(startTime, currentTime)

  if (!validTime) {
    return response.status(400).json({ message: 'please give valid date' })
  }
  let bookingAdded;
  let result = await bookingModel.find({ spotId: id })
    // console.log('result', result)

    // if booking model is empty
    if (result.length == 0) {
      let bookingobj = {}
      bookingobj.booking_starttime = body.startTime
      bookingobj.booking_endtime = body.endTime
      bookingobj.status = 'active'

      
      let ownerinfo = await ownerModel.findOne({ _id: id }).populate('owner')
      
      //  console.log('A',ownerinfo)

      bookingobj.spotId = ownerinfo._id
      bookingobj.ownerId = ownerinfo.owner._id

      let userinfo = await authModel.findOne({ _id: request.userID })
      // console.log('B',userinfo)  
      bookingobj.userId = userinfo._id

      // console.log('kkkk', bookingobj)

      bookingAdded = await bookingModel.create(bookingobj)
      // changing status in ownermodel 
      
      console.log('freshbookingAdded', bookingAdded)
      // return response.status(201).json(freshbookingAdded)
    }
  

    else{
          let availability = result.every(element => {
        console.log('RST', element.booking_starttime)
        console.log('before 2h of RST', subHours(element.booking_starttime, 2))

        let minus2hr = subHours(element.booking_starttime, 2)
        console.log('minus2hr', minus2hr)
        // let conditionOne = (isBefore(body.startTime, minus2hr)) || (isEqual(body.startTime, minus2hr))
        let conditionOne = (isBefore(body.startTime, element.booking_starttime)) || (isEqual(body.startTime, element.booking_starttime))
        let conditionTwo = (isBefore(body.endTime, element.booking_starttime) || (isEqual(body.endTime, element.booking_starttime)))
        let conditionThree = (isAfter(body.startTime, element.booking_endtime) || isEqual(body.startTime, element.booking_endtime))

        console.log((conditionOne && conditionTwo) || conditionThree)
            
        return ((conditionOne && conditionTwo) || conditionThree)



      })

      if (!availability) {
        console.log('hyundai')
        return response.status(409).json({ message: 'spot is already booked!!!' })
      }

      let bookingobj = {}
      bookingobj.booking_starttime = body.startTime
      bookingobj.booking_endtime = body.endTime
      bookingobj.status = 'active'

      let ownerinfo = await ownerModel.findOne({ _id: id }).populate('owner')
      //  console.log('A',ownerinfo)
      bookingobj.spotId = ownerinfo._id
      bookingobj.ownerId = ownerinfo.owner._id

      let userinfo = await authModel.findOne({ _id: request.userID })
      // console.log('B',userinfo)  
      bookingobj.userId = userinfo._id

      // console.log('kkkk', bookingobj)

      bookingAdded = await bookingModel.create(bookingobj)
      console.log('bookingAdded', bookingAdded)
    }


  
  let booktime = differenceInMilliseconds(startTime, currentTime)
  console.log('booktime', booktime)

  // if starttime differenec is <15000 milisecod immediatly book
  if (booktime <= 15000) {
    
    // changing ownerModel status 
    let ownerstatuschange = await ownerModel.findOneAndUpdate({ _id: id },{status:'Reserverd'},{ new: true })
       console.log('ownerstatuschange', ownerstatuschange)

    let book = await bookingModel.findOneAndUpdate({ _id: bookingAdded._id }, { status: 'Reserved' }, { new: true })
    // console.log('updateing when time is < 15000', book)
    if (!book) {
      return response.status(404).json({ message: 'record is not found' })
    }
    console.log("parking spot is booked")
  }
  else {
    // console.log('updateing when time is > 15000', book)
    console.log('test1', bookingAdded._id)
    console.log('test2', id)
    await ownerQueue.add("advanceBook",
      {  booking_id:bookingAdded._id,
        owner_id:id 
     },
      { delay: booktime,
        removeOnComplete: true,
    removeOnFail: true
      } // milliseconds
    );
    // console.log('lion', parkingspotId)
    console.log(`parking spot is reserved for you at  ${body.startTime} `)
  }



  //update owner model-> isAvailable :false

  let delay = ((endTime - startTime) + booktime)
  // let delay = 20000 
  console.log('timegap', delay)
  if (delay > 0) {
    await ownerQueue.add(
      "makeAvailable",
      {  booking_id:bookingAdded._id,
        owner_id:id 
     },
      { delay,
        removeOnComplete: true,
    removeOnFail: true,
       } // milliseconds
    );
    console.log(`⏳ Scheduled slot ${id} to be available after ${delay / 1000}s`);
  }

  let j = await bookingModel.find({spotId:id})
  // return response.status(201).json('booked successfully')
return response.status(201).json(j)

}

userController.bookingslot= async (request,response)=> {
  let id = request.params.id
  // console.log('hello', id)
  try {
    let result = await bookingModel.find({spotId :id})
    if(!result){
      return response.status(404).json({ message: 'No booking yet!!!' })
    }
    return response.status(200).json(result)
  } catch (error) {
    return response.status(400).json({message: 'error in bookingslot api' })
  }
}


userController.history = async (request,response)=> {
  let id = request.params.id
  console.log('history', id)
  try {
    let result = await bookingModel.find({userId :id}).populate('spotId')
    if(!result){
      return response.status(404).json({ message: 'No booking yet!!!' })
    }
    console.log('tata', result)
    return response.status(200).json(result)
  } catch (error) {
    return response.status(400).json({message: 'error in bookingslot api' })
  }
}

userController.location = async (request,response)=> {
  let lat = request.params.lat
  let long = request.params.long
  let API_KEY = process.env.MAPSCO_API_KEY
  // console.log('history', lat)
  // console.log('history', long)
  // console.log('myapi', API_KEY )
  try {
    let result = await axios.get(`https://geocode.maps.co/reverse?lat=${lat}&lon=${long}&api_key=${API_KEY}`)  
     console.log('result', result.data)
     return response.status(200).json(result.data)
    
  } catch (error) {
    console.log('error', error)
    return response.status(500).json({ message: "Location API failed" })
  }
}

// userController.location = async (req, res) => {
//   const { lat, long } = req.params
//   const API_KEY = process.env.MAPSCO_API_KEY
//   console.log('lat',lat)
//   console.log('long',long)
//   console.log('API_KEY',API_KEY)
//   if (!API_KEY) {
//     return res.status(500).json({ message: "API key missing" })
//   }
//     console.log('jack')
//   try {
//     const result = await axios.get(
//       "https://geocode.maps.co/reverse",
//       {
//         params: {
//           lat,
//           lon: long,
//           api_key: API_KEY
//         }
//       }
//     )
//     // console.log('second')
//     console.log('kilo', result)
//     return res.status(200).json(result.data)
//   } catch (error) {
//     console.error("API ERROR:", error.response?.data || error.message)
//     return res.status(500).json({ message: "Location API failed" })
//   }
// }


export default userController