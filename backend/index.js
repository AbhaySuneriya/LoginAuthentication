import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'

import  connectDB  from './db/connectDb.js'
import authRoutes from './routes/auth.route.js'

dotenv.config();

const app = express()
const port = 3000

app.use(cors({
    origin: "http://localhost:5173", credentials: true
}))

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes)

app.listen(port, () => {
    connectDB()
    console.log(`Example app listening on port ${port}!`)
})

