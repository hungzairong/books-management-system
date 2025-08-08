import React, { useEffect } from 'react'
import { BrowserRouter as Router } from 'react-router-dom'
import classes from './App.module.scss'
import Navbar from './components/Navigation/Navbar'
import AppRoutes from './router'
import RouteGuard from './router/RouteGuard'
import PageTransition from './components/UI/PageTransition'
import ProgressBar from './components/UI/ProgressBar'
import { useAuth } from './hooks/useAuth'

function App() {
  const {
    user,
    userPermissions,
    currentRole,
    loading,
    handleLogout,
    reinitializeAuth
  } = useAuth()
  
  console.log('App 組件狀態:', { user, userPermissions, currentRole, loading })
  
  // 監聽認證狀態變化
  useEffect(() => {
    console.log('App 認證狀態變化:', { user, userPermissions, currentRole })
  }, [user, userPermissions, currentRole])

  if (loading) {
    return (
      <div className={classes.loadingContainer}>
        <div className={classes.loadingSpinner}>載入中...</div>
      </div>
    )
  }

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div className={classes.app}>
        <ProgressBar />
        <Navbar 
          user={user}
          userPermissions={userPermissions} 
          currentRole={currentRole}
          onLogout={handleLogout}
        />
        <main className={classes.mainContent}>
          <RouteGuard userPermissions={userPermissions}>
            <PageTransition>
              <AppRoutes userPermissions={userPermissions} />
            </PageTransition>
          </RouteGuard>
        </main>
      </div>
    </Router>
  )
}

export default App
