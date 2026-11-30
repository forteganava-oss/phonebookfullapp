const express = require('express')
const app = express()
const morgan = require('morgan')

app.use(express.json())
app.use(express.static('dist'))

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



app.get('/api/persons', (req,resp) => {
    resp.json(persons)
})

app.get('/info', (req,resp) => {
   const receivedTime = new Date()
    resp.send(`
        
        <div>
            <h3>Phonebook has info for ${persons.length} people</h3>
            <h3>${receivedTime.toString()}</h3>
        </div>
    `)
})

app.get('/api/persons/:id', (req,resp) => {
    const id = req.params.id
    const person = persons.find(person => person.id === id)
    if (person) {
        resp.json(person)
    } else {
        
        resp.status(404).end()
    }
})

app.delete('/api/persons/:id', (req,resp) => {
    const id = req.params.id
    persons = persons.filter(person => person.id !== id)
    resp.status(204).end()
})

const generateId = () => {
    const maxId = persons.length > 0 ? Math.max(...persons.map(num => Number(num.id))) : 0
    const newId = Math.floor(Math.random()*1000000) + maxId + 1
    return newId


}

app.post('/api/persons/',(req,resp)=> {
    const body = req.body
    if (!body.name || !body.number){
        return resp.status(400).json({
            error: 'name or number is missing'
        })
    }

    if (persons.some(person => person.name === body.name)){
        return resp.status(400).json({
            error: 'name must be unique'
        })
    }

    const person = {
        name: body.name,
        number: body.number,
        id: generateId(),
    }

    persons = persons.concat(person)
    resp.json(person)

})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})
