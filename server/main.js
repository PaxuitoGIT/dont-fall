import {createGame} from './http.js'
const port=Number(process.env.PORT||3173)
createGame().http.listen(port,process.env.HOST||'127.0.0.1',()=>console.log("Don't Fall! http://localhost:"+port))
