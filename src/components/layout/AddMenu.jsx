import { useNavigate } from 'react-router-dom'
import Menu from '../ui/Menu.jsx'
import { addActions } from './addActions.js'

/*
 * AddMenu — global "+ Add" dropdown (plan 5.4). Items navigate to the
 * page that owns each entity until Step 6 wires creation modals.
 */
export default function AddMenu() {
  const navigate = useNavigate()
  const items = addActions.map((a) => ({
    label: a.label,
    onSelect: () => navigate(a.to),
  }))

  return (
    <Menu
      label="+ Add"
      items={items}
      trigger={
        <button type="button" className="btn primary app-header-add">
          + Add
        </button>
      }
    />
  )
}
