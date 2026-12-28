require('dotenv').config({ quiet: true })
const mongoose = require('mongoose')
const Person = require('./models/person')

const [password, name, number] = process.argv.slice(2)

if (!password) {
  console.log('usage: node mongo.js <password> [<name> <number>]')
  process.exit(1)
}

// the password in MONGODB_URI, if there is one, is replaced with the one given on the command line
const url = process.env.MONGODB_URI.replace(
  /(:\/\/[^:/@]+):[^@]*@/,
  (match, user) => `${user}:${encodeURIComponent(password)}@`
)

const main = async () => {
  await mongoose.connect(url, { family: 4 })

  if (name) {
    await new Person({ name, number }).save()
    console.log(`added ${name} number ${number} to phonebook`)
  } else {
    const persons = await Person.find({})
    console.log('phonebook:')
    persons.forEach((person) => console.log(`${person.name} ${person.number}`))
  }
}

main()
  .catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
  .finally(() => mongoose.connection.close())
