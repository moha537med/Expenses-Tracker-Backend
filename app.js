// preper express
const express = require("express");
const app = express();

const port = process.env.PORT || 3000;

app.use(express.json());

// link node with mongoose
require("./database/mongoose");

// users routers
const userRouter = require("./routers/users");
app.use(userRouter);

// expense routers
const expenseRouter = require("./routers/expenses");
app.use(expenseRouter);

app.listen(port , ()=> {
    console.log(`Server is running on port : ${port}`);
})


