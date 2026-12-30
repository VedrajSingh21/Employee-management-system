import App from './App.jsx'
import { AuthProvider } from './Context/AuthContext.jsx'
import { TaskProvider } from './Context/TaskContext.jsx'

export function Demo() {
  return <><div role="note" className="bg-[#7a1c24] text-white text-center p-2 text-xs">Synthetic demo only. Never enter real workplace data or account passwords.</div><AuthProvider><TaskProvider><App /></TaskProvider></AuthProvider></>
}
