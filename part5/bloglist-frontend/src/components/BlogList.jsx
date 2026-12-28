import { Link as MuiLink, List, ListItem, Typography } from '@mui/material'
import { Link } from 'react-router-dom'

const BlogList = ({ blogs }) => (
  <div>
    <Typography variant="h5" component="h2" sx={{ mt: 2 }}>
      blogs
    </Typography>
    <List>
      {blogs
        .toSorted((a, b) => b.likes - a.likes)
        .map((blog) => (
          <ListItem key={blog.id} divider>
            <MuiLink component={Link} to={`/blogs/${blog.id}`}>
              {blog.title} by {blog.author}
            </MuiLink>
          </ListItem>
        ))}
    </List>
  </div>
)

export default BlogList
