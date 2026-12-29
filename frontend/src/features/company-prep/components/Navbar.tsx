import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Menu, X } from 'lucide-react'
import { Button } from '../../../shared/components/ui/button'

const Navbar: React.FC = () => {
  const location = useLocation()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const navItems = [
    { path: '/company-prep', label: 'Home', icon: '/learning-resources/home.png' },
    { path: '/company-prep/practice', label: 'Practice', icon: '/learning-resources/practise.png' },
    { path: '/company-prep/coding-practice', label: 'Coding Practice', icon: '/learning-resources/code.png' },
    { path: '/company-prep/mock-test', label: 'Mock Test', icon: '/learning-resources/test.png' },
    { path: '/company-prep/compare', label: 'Compare', icon: '/learning-resources/compare.png' },
    
  ]

  return (
    <nav className="bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left Section - Logo and Back */}
          <div className="flex items-center">
            {/* Back Button */}
            <Link 
              to="/dashboard" 
              className="flex items-center gap-1.5 text-xs lg:text-sm font-medium text-graphite hover:text-ink transition-colors mr-4 lg:mr-6 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
            
            {/* Divider */}
            <div className="hidden md:block w-px h-8 bg-border mr-4 lg:mr-6"></div>
            
            {/* Logo and Title */}
            <Link to="/company-prep" className="flex items-center gap-2 lg:gap-3">
              <img 
                src="/company.png" 
                alt="Company Wise Prep"
                className="h-7 w-7 lg:h-8 lg:w-8 object-contain"
                onError={(e) => {
                  console.log('Image failed to load:', e.currentTarget.src);
                  e.currentTarget.style.display = 'none';
                }}
              />
              <span className="text-base lg:text-lg xl:text-xl font-semibold whitespace-nowrap">
                Company Wise Prep
              </span>
            </Link>
          </div>

          {/* Center/Right Section - Navigation */}
          <div className="hidden md:flex items-center gap-2 lg:gap-3 xl:gap-4">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path
              
              return (
                <Link key={item.path} to={item.path}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    className={`
                      flex items-center gap-1.5 lg:gap-2 rounded-full px-3 lg:px-4
                      ${isActive ? 'shadow-sm' : 'hover:bg-accent'}
                      transition-all duration-200
                    `}
                  >
                    <img 
                      src={item.icon} 
                      alt={item.label}
                      className="h-4 w-4 lg:h-5 lg:w-5 object-contain flex-shrink-0"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <span className="text-xs lg:text-sm font-medium">
                      {item.label}
                    </span>
                  </Button>
                </Link>
              )
            })}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="rounded-full"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden py-4 space-y-1 border-t border-border"
          >
            {navItems.map((item) => {
              const isActive = location.pathname === item.path
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    className="w-full justify-start gap-3 rounded-full"
                  >
                    <img 
                      src={item.icon} 
                      alt={item.label}
                      className="h-5 w-5 object-contain"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <span>{item.label}</span>
                  </Button>
                </Link>
              )
            })}
          </motion.div>
        )}
      </div>
    </nav>
  )
}

export default Navbar