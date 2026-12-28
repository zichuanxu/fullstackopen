import axios from 'axios'

const baseUrl = '/api/blogs'

const withToken = (token) => ({ headers: { Authorization: `Bearer ${token}` } })

const getAll = async () => (await axios.get(baseUrl)).data

const create = async (blog, token) => (await axios.post(baseUrl, blog, withToken(token))).data

const update = async (id, blog, token) =>
  (await axios.put(`${baseUrl}/${id}`, blog, withToken(token))).data

const remove = (id, token) => axios.delete(`${baseUrl}/${id}`, withToken(token))

export default { getAll, create, update, remove }
