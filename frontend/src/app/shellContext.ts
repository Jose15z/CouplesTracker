import { createContext, useContext } from 'react'

/** Lets pages adapt to the shell (e.g. skip a widget the side panel already shows). */
export const ShellContext = createContext<{ panelVisible: boolean }>({ panelVisible: false })

export const useShell = () => useContext(ShellContext)
