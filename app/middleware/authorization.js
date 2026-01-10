let authorization = (roles)=> {
    return (request,response,next)=> {
        if(roles.includes(request.userRole)){
            console.log('verifird')
            next()
        }
        else{
            return response.status(400).json({message:`you are not authorized`})
        }
    }
}
export default authorization