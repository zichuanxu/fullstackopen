import { Box, Button, TextField, Typography } from '@mui/material'
import { useState } from 'react'

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    createBlog({ title, author, url })
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ maxWidth: 600 }}>
      <Typography variant="h5" component="h2" sx={{ my: 2 }}>
        create new
      </Typography>
      <TextField
        label="title"
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        margin="dense"
        fullWidth
        required
      />
      <TextField
        label="author"
        value={author}
        onChange={(event) => setAuthor(event.target.value)}
        margin="dense"
        fullWidth
        required
      />
      <TextField
        label="url"
        type="url"
        value={url}
        onChange={(event) => setUrl(event.target.value)}
        margin="dense"
        fullWidth
        required
      />
      <Button type="submit" variant="contained" sx={{ mt: 1 }}>
        create
      </Button>
    </Box>
  )
}

export default BlogForm
