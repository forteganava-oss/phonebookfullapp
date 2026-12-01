const express = require('express')
const app = express()
const morgan = require('morgan')
require('dotenv').config()
const Person = require('./models/person')


app.use(express.static('dist'))
app.use(express.json())


morgan.token('body', (req) => req.method === 'POST' ? JSON.stringify(req.body) : "")
app.use(morgan(`${morgan.tiny} :body`))


let persons = [
    {
        "id": "1",
        "name": "Arto Hellas",
        "number": "040-123456"
    },
    {
        "id": "2",
        "name": "Ada Lovelace",
        "number": "39-44-5323523"
    },
    {
        "id": "3",
        "name": "Dan Abramov",
        "number": "12-43-234345"
    },
    {
        "id": "4",
        "name": "Mary Poppendieck",
        "number": "39-23-6423122"
    }
]



app.get('/api/persons', (req, resp) => {
    Person.find({}).then(persons => {
        resp.json(persons)
    })

})

app.get('/info', (req, resp, next) => {
    const receivedTime = new Date()

    Person.countDocuments({})
        .then(count => {
            resp.send(`
        <div>
          <h3>Phonebook has info for ${count} people</h3>
          <h3>${receivedTime.toString()}</h3>
        </div>
      `)
        })
        .catch(error => next(error))
})

app.get('/api/persons/:id', (req, resp, next) => {

    Person.findById(req.params.id)
        .then(person => {
            if (person) {
                resp.json(person)
            } else {
                resp.status(404).end()
            }
        })
        .catch((error) => next(error))
})

app.delete('/api/persons/:id', (req, resp, next) => {
    const id = req.params.id

    Person.findByIdAndDelete(id)
        .then(() => {
            resp.status(204).end()
        })
        .catch(error => next(error))
})

const generateId = () => {
    const maxId = persons.length > 0 ? Math.max(...persons.map(num => Number(num.id))) : 0
    const newId = Math.floor(Math.random() * 1000000) + maxId + 1
    return newId


}

app.post('/api/persons/', (req, resp, next) => {
    const body = req.body
    if (!body.name || !body.number) {
        return resp.status(400).json({
            error: 'name or number is missing'
        })
    }

    const person = new Person({
        name: body.name,
        number: body.number,
    })

    person.save()
        .then(personSaved => {
        resp.json(personSaved)
        })
        .catch(error => next(error))

})

app.put('/api/persons/:id', (req, resp, next) => {
   const {name, number} = req.body
   Person.findById(req.params.id)
    .then(person => {
        if(!person) {
            return resp.status(404).end()
        }
        person.name = name
        person.number = number
        person.save().then((updatedPerson) => {
            resp.json(updatedPerson)
        })
   })
   .catch(error => next(error))
})

const errorHandler = (error,req,resp,next) => {
    console.error(error.message)
    if (error.name === 'CastError'){
        return resp.status(400).send({error: 'malformatted id'})
    }
    else if (error.name === 'ValidationError'){
        return resp.status(400).json({error: error.message})
    }
    next(error)
} 

app.use(errorHandler)
const PORT = process.env.PORT
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})
