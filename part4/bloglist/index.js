const app = require('./app')
const config = require('./utils/config')
const logger = require('./utils/logger')

app.listen(config.PORT, (error) => {
  if (error) throw error // for example when the port is already in use
  logger.info(`Server running on port ${config.PORT}`)
})
