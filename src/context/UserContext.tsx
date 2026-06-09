import { createContext, useContext, useState } from 'react'

const STORAGE_KEY = 'ri_user_name'

interface UserContextType {
  userName: string
  setUserName: (name: string) => void
}

const UserContext = createContext<UserContextType>({
  userName: '',
  setUserName: () => {},
})

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [userName, setUserNameState] = useState<string>(
    () => localStorage.getItem(STORAGE_KEY) || ''
  )

  function setUserName(name: string) {
    const trimmed = name.trim()
    setUserNameState(trimmed)
    localStorage.setItem(STORAGE_KEY, trimmed)
  }

  return (
    <UserContext.Provider value={{ userName, setUserName }}>
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  return useContext(UserContext)
}
