const PersonForm = ({ onSubmit, name, onNameChange, number, onNumberChange }) => (
  <form onSubmit={onSubmit}>
    <div>
      <label>
        name: <input value={name} onChange={onNameChange} required />
      </label>
    </div>
    <div>
      <label>
        number: <input value={number} onChange={onNumberChange} required />
      </label>
    </div>
    <div>
      <button type="submit">add</button>
    </div>
  </form>
)

export default PersonForm
