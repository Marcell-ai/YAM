import { RouterProvider } from 'react-router'
import { router } from './app/router'
import { RoleProvider, ThemeProvider, ToastProvider } from './app/providers'
import { StoreProvider } from './store/store'
import { LanguageProvider } from './app/i18n'

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <RoleProvider>
          <StoreProvider>
            <ToastProvider>
              <RouterProvider router={router} />
            </ToastProvider>
          </StoreProvider>
        </RoleProvider>
      </ThemeProvider>
    </LanguageProvider>
  )
}
