import jsonwebtoken from 'jsonwebtoken'
let authenticateVerification = async (request,response,next)=> {
    let token= request.headers['authorization']
    if(!token){
        return response.status(401).json({message:'token is not present'})
    }
    let tokenverify = jsonwebtoken.verify(token,process.env.JWT_SECRET)
    console.log(tokenverify)
    request.userID = tokenverify.userID
    request.userRole = tokenverify.userRole
    // console.log('first')
    next()
    
}
export default authenticateVerification