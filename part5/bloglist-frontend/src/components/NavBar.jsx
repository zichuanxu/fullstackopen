import { AppBar, Button, Toolbar, Typography } from '@mui/material'
import { Link } from 'react-router-dom'

const NavBar = ({ user, onLogout }) => (
  <AppBar position="static">
    <Toolbar>
      <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
        Blog App
      </Typography>
      <Button color="inherit" component={Link} to="/">
        blogs
      </Button>
      {user ? (
        <>
          <Button color="inherit" component={Link} to="/create">
            new blog
          </Button>
          <Typography variant="body2" sx={{ mx: 1 }}>
            {user.name || user.username} logged in
          </Typography>
          <Button color="inherit" onClick={onLogout}>
            logout
          </Button>
        </>
      ) : (
        <Button color="inherit" component={Link} to="/login">
          login
        </Button>
      )}
    </Toolbar>
  </AppBar>
)

export default NavBar
