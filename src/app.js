
    const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const routes = require('./routes');
const { errorHandler } = require('./middlewares/errorHandler');

const app = express();
try{
const allowedOrigins = ['http://localhost:3000', 'http://localhost:5173', 'https://arcforyou.com', 'https://arcforyou.com/test/'];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
};

app.use(cors(corsOptions));
app.use(cors('*'));


app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/v1', routes);
app.get('/', (req, res) => {
    res.send('Hello from root!');
  });

app.use(errorHandler);
}catch(error){
console.log(error)
}
module.exports = app;