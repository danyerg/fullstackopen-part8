require('dotenv').config()
const dns = require('dns')
dns.setServers(['8.8.8.8', '8.8.4.4'])
const mongoose = require('mongoose')

const Author = require('./models/author')
const Book = require('./models/book')
const User = require('./models/user')

const initialAuthors = [
  { name: 'Robert Martin', born: 1952 },
  { name: 'Martin Fowler', born: 1963 },
  { name: 'Fyodor Dostoevsky', born: 1821 },
]

const initialBooks = [
  { title: 'Clean Code', published: 2008, authorName: 'Robert Martin', genres: ['refactoring'] },
  { title: 'Agile software development', published: 2002, authorName: 'Robert Martin', genres: ['agile', 'patterns', 'design'] },
  { title: 'Refactoring, edition 2', published: 2018, authorName: 'Martin Fowler', genres: ['refactoring'] },
  { title: 'Refactoring to patterns', published: 2008, authorName: 'Joshua Kerievsky', genres: ['refactoring', 'patterns'] },
  { title: 'Crime and punishment', published: 1866, authorName: 'Fyodor Dostoevsky', genres: ['classic', 'crime'] },
]

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI)

  await Author.deleteMany({})
  await Book.deleteMany({})
  await User.deleteMany({})

  const authorMap = {}
  for (const a of initialAuthors) {
    const doc = await Author.create(a)
    authorMap[a.name] = doc
  }

  for (const b of initialBooks) {
    let author = authorMap[b.authorName]
    if (!author) {
      author = await Author.create({ name: b.authorName })
      authorMap[b.authorName] = author
    }
    await Book.create({
      title: b.title,
      published: b.published,
      author: author._id,
      genres: b.genres,
    })
  }

  await User.create({ username: 'testuser', favoriteGenre: 'refactoring' })

  console.log('seed ok')
  await mongoose.connection.close()
}

seed().catch((error) => {
  console.error('seed error:', error.message)
  process.exit(1)
})