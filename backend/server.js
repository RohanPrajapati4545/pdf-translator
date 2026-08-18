const dotenv = require("dotenv")
dotenv.config()
const express = require("express")

const app = express()
require("./config/db")

const PdfRoute = require("./routes/PdfRoute")   // <-- NEW: added PDF translator route
const AuthRoute = require("./routes/AuthRoute")
const AdminRoute = require("./routes/AdminRoute")

const cors = require("cors")
const corsOption = {
    origin: [
        'http://localhost:3000'
    ],
    methods: 'GET, POST, PUT, DELETE',
    credentials: true
}

app.use(express.json())
app.use(cors(corsOption))          // <-- MOVED UP: cors must be before static routes

app.use("/uploads", express.static("uploads"))
app.use("/output", express.static("output"))   // <-- serve translated PDFs for download

app.use("/api/pdf", PdfRoute)   // <-- NEW: mounted PDF translator routes
app.use("/api/user", AuthRoute)
app.use("/api/admin", AdminRoute)

app.listen(5000, () => {
    console.log("server liten on port 5000")
})