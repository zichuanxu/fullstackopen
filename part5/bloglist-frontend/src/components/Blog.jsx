import { Button, Card, CardActions, CardContent, Link, Typography } from '@mui/material'

const Blog = ({ blog, user, onLike, onRemove }) => {
  if (!blog) {
    return <Typography sx={{ mt: 2 }}>Blog not found</Typography>
  }

  const isCreator = user && user.username === blog.user?.username

  return (
    <Card sx={{ mt: 2 }}>
      <CardContent>
        <Typography variant="h5" component="h2">
          {blog.title}
        </Typography>
        <Typography color="textSecondary" gutterBottom>
          by {blog.author}
        </Typography>
        <Link href={blog.url} target="_blank" rel="noreferrer">
          {blog.url}
        </Link>
        {blog.user && (
          <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
            Added by {blog.user.name || blog.user.username}
          </Typography>
        )}
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2 }}>
        <Typography>{blog.likes} likes</Typography>
        {user && (
          <Button variant="outlined" size="small" onClick={() => onLike(blog)}>
            like
          </Button>
        )}
        {isCreator && (
          <Button variant="outlined" size="small" color="error" onClick={() => onRemove(blog)}>
            remove
          </Button>
        )}
      </CardActions>
    </Card>
  )
}

export default Blog
