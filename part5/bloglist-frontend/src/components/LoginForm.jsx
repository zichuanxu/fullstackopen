import { Box, Button, TextField, Typography } from '@mui/material'
import { useState } from 'react'

const LoginForm = ({ onLogin }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    onLogin({ username, password })
  }

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ maxWidth: 400 }}>
      <Typography variant="h5" component="h2" sx={{ my: 2 }}>
        Log in to application
      </Typography>
      <TextField
        label="username"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        autoComplete="username"
        margin="dense"
        fullWidth
      />
      <TextField
        label="password"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        autoComplete="current-password"
        margin="dense"
        fullWidth
      />
      <Button type="submit" variant="contained" sx={{ mt: 1 }}>
        login
      </Button>
    </Box>
  )
}

export default LoginForm
